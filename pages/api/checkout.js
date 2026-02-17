import { mongooseConnect } from "@/lib/mongoose";
import { Product } from "@/models/Product";
import { Order } from "@/models/Order";
import clientPromise from "@/lib/mongodb";
import { sendEmail } from "@/lib/mailer";
import { Category } from "@/models/Category";

export default async function handler(req, res) {
  await mongooseConnect();

  if (req.method !== "POST") {
    return res.status(405).json({ 
      success: false, 
      error: "Method not allowed" 
    });
  }

  try {
    const { 
      name, 
      email, 
      phone, 
      streetAddress, 
      country, 
      cartProducts, 
      userId,
      paymentMethod = "Paiement à la livraison"
    } = req.body;

    // Validation des données
    if (!name || !email || !phone || !streetAddress) {
      return res.status(400).json({ 
        success: false, 
        error: "Informations client incomplètes" 
      });
    }

    if (!cartProducts || cartProducts.length === 0) {
      return res.status(400).json({ 
        success: false, 
        error: "Panier vide" 
      });
    }

    const productIds = cartProducts.map(p => p._id);
    const productsFromDb = await Product.find({ _id: { $in: productIds } });

    // --- EL FIX HNA: Promise.all m3a async (p) ---
    const line_items = await Promise.all(cartProducts.map(async (p) => {
      const product = productsFromDb.find(pr => pr._id.toString() === p._id.toString());
      if (!product) {
        console.error(`Produit non trouvé: ${p._id}`);
        return null;
      }

      // 1. Njibou el catégorie name
      let categoryName = "N/A";
      if (product.category) {
        const categoryData = await Category.findById(product.category);
        categoryName = categoryData ? categoryData.name : "N/A";
      }

      // 2. Logic mta3 el colorVariants
      let colorVariant = null;
      if (product?.properties?.colorVariants?.length > 0 && p.colorId) {
        colorVariant = product.properties.colorVariants.find(
          v => v._id.toString() === p.colorId
        ) || null;   
      }

      const quantity = Number(p.quantity || 1);
      const price = Number(product.price || 0);

      return {
        productId: product._id.toString(),
        productTitle: product.title,
        categoryName: categoryName, // <--- Tawa ma3adech famma erreur await
        reference: product.reference || "N/A",
        color: colorVariant?.color || p.color || "Standard",
        colorId: colorVariant ? colorVariant._id.toString() : null,
        quantity,
        price,
        image: colorVariant ? colorVariant.imageUrl : product.images?.[0] || "",
      };
    }));

    // Filter el null items
    const final_line_items = line_items.filter(Boolean);

    if (final_line_items.length === 0) {
      return res.status(400).json({ 
        success: false, 
        error: "Aucun produit disponible" 
      });
    }

    const total = final_line_items.reduce(
      (sum, item) => sum + (item.price * item.quantity), 
      0
    );

    // Create the Order
    const order = await Order.create({
      userId: userId || null,
      name,
      email,
      phone,
      streetAddress,
      country: country || "Tunisie",
      line_items: final_line_items,
      total,
      paid: false,
      status: "En attente",
      paymentMethod,
      createdAt: new Date(),
    });

    // --- Emails Notification ---
    try {
      await sendEmail({
        to: "societefbm484@gmail.com",
        subject: "🛒 Nouvelle commande client",
        html: `
          <h2>Nouvelle commande de ${name}</h2>
          <p><strong>Total:</strong> ${total} DT</p>
          <p><strong>Détails:</strong></p>
          <ul>
            ${final_line_items.map(i => 
              `<li>${i.quantity}x ${i.productTitle} (${i.categoryName}) - ${i.price} DT</li>`
            ).join("")}
          </ul>
        `,
      });
    } catch (e) { console.error("Email Admin Error:", e); }

    // (Notification lel employees approved...)
    try {
      const client = await clientPromise;
      const db = client.db("company_db");
      const employeesCol = db.collection("employees");
      const approvedEmployees = await employeesCol.find({ status: "approved" }).toArray();

      for (const emp of approvedEmployees) {
        await sendEmail({
          to: emp.email,
          subject: `📦 Nouvelle commande - ${name}`,
          html: `<p>Une nouvelle commande de <b>${total} DT</b> est en attente.</p><a href="${process.env.NEXTAUTH_URL}/orders">Voir Orders</a>`,
        });
      }
    } catch (e) { console.error("Email Employees Error:", e); }

    return res.status(201).json({ 
      success: true, 
      message: "Commande créée avec succès",
      orderId: order._id.toString(),
      total: total
    });

  } catch (err) {
    console.error("CHECKOUT ERROR:", err);
    return res.status(500).json({ 
      success: false, 
      error: "Erreur serveur lors du checkout."
    });
  }
}