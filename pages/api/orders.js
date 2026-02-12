// api/order
import { mongooseConnect } from "@/lib/mongoose";
import { Order } from "@/models/Order";
import { getServerSession } from "next-auth/next";
import { authOptions } from "./auth/[...nextauth]";
import { sendEmail } from "@/lib/mailer";

export default async function handler(req, res) {
  await mongooseConnect();

  const session = await getServerSession(req, res, authOptions);
  if (!session || !session.user?.email) {
    return res.status(401).json({ error: "Non authentifié" });
  }
  const userEmail = session.user.email;

  // ---------------- GET : Liste des commandes (Client) -----------------
if (req.method === "GET") {
  try {
    const orders = await Order.find({ email: userEmail }).sort({ createdAt: -1 });

    const ordersWithFormattedData = orders.map(order => {
      const orderObj = order.toObject();
      
      // حساب المجموع الكلي بناءً على التعديلات التي قام بها الموظف في line_items
      const calculatedTotal = orderObj.line_items.reduce((sum, item) => {
        // نستخدم السعر الموجود في item.price (الذي عدله الموظف)
        const price = item.price || 0;
        return sum + (price * item.quantity);
      }, 0);

      return {
        ...orderObj,
        orderNumber: `#${order._id.toString().slice(-8)}`,
        total: calculatedTotal // نرسل المجموع المحسوب الجديد
      };
    });

    return res.status(200).json(ordersWithFormattedData);
  } catch (err) {
    return res.status(500).json({ error: "Erreur lors de la récupération" });
  }
}

  // ---------------- POST : Création de commande -----------------
  if (req.method === "POST") {
    try {
      const { name, phone, streetAddress, country, line_items, total } = req.body;

      if (!line_items || line_items.length === 0) {
        return res.status(400).json({ error: "Le panier est vide" });
      }

      // 1. Création en base de données
      const newOrder = await Order.create({
        userId: session.user.id,
        name,
        email: userEmail,
        phone,
        streetAddress,
        country,
        line_items,
        total,
        status: "En attente",
      });

      const orderNumber = `#${newOrder._id.toString().slice(-8)}`;

      // 2. Email pour l'ADMIN
      try {
        await sendEmail({
          to: "societefbm484@gmail.com",
          subject: `🚨 NOUVELLE COMMANDE ${orderNumber}`,
          html: `
            <h2>Une nouvelle commande a été passée</h2>
            <p><strong>Client:</strong> ${name} (${userEmail})</p>
            <p><strong>Total:</strong> ${total} DT</p>
            <p>Vérifiez votre interface employé pour traiter la commande.</p>
          `,
        });
      } catch (e) { console.error("Email Admin fail:", e.message); }

      // 3. Email de confirmation pour le CLIENT
      try {
        await sendEmail({
          to: userEmail,
          subject: "🧾 Confirmation de votre commande - Société FBM",
          html: `
            <div style="font-family: sans-serif; padding: 20px; border: 1px solid #eee;">
              <h2>Merci pour votre commande !</h2>
              <p>Bonjour ${name}, nous avons bien reçu votre commande <strong>${orderNumber}</strong>.</p>
              <p><strong>Total:</strong> ${total} DT</p>
              <p>Nous vous préviendrons par email dès que votre colis sera prêt.</p>
              <br/>
              <p>L'équipe Société FBM</p>
            </div>
          `,
        });
      } catch (e) { console.error("Email Client fail:", e.message); }

      return res.status(201).json(newOrder);

    } catch (err) {
      console.error("Erreur POST:", err);
      return res.status(500).json({ error: "Erreur lors de la création" });
    }
  }

  // ---------------- PUT : Mise à jour (Annulation client) -----------------
  if (req.method === "PUT") {
    try {
      const { id, status } = req.body;
      const order = await Order.findOne({ _id: id, email: userEmail });
      
      if (!order) return res.status(404).json({ error: "Commande non trouvée" });

      // Le client ne peut que demander l'annulation, pas changer les prix ou produits
      if (status) order.status = status;
      await order.save();
      
      return res.status(200).json(order);
    } catch (err) {
      return res.status(500).json({ error: "Erreur mise à jour" });
    }
  }

  return res.status(405).json({ error: "Méthode non autorisée" });
}