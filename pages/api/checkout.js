import { mongooseConnect } from "@/lib/mongoose";
import { Product } from "@/models/Product";
import { Order } from "@/models/Order";
import { Category } from "@/models/Category";
import { sendEmail } from "@/lib/mailer";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  await mongooseConnect();

  try {
    const { name, email, phone, streetAddress, libraryName, wantsInvoice, taxId, cartProducts, userId, paymentMethod } = req.body;

    const productIds = cartProducts.map(p => p._id);
    const productsFromDb = await Product.find({ _id: { $in: productIds } });

    const line_items = await Promise.all(cartProducts.map(async (p) => {
      const product = productsFromDb.find(pr => pr._id.toString() === p._id.toString());
      if (!product) return null;
      
      let categoryName = "N/A";
      if (product.category) {
        const cat = await Category.findById(product.category);
        categoryName = cat ? cat.name : "N/A";
      }

      return {
        productId: product._id,
        productTitle: product.title,
        price: product.price,
        quantity: p.quantity,
        categoryName,
        color: p.color || "Standard"
      };
    }));

    let total = line_items.filter(Boolean).reduce((sum, item) => sum + (item.price * item.quantity), 0);
    if (wantsInvoice) total += 1;

    const order = await Order.create({
      userId, name, email, phone, streetAddress, libraryName, wantsInvoice, taxId,
      line_items: line_items.filter(Boolean),
      total,
      paymentMethod,
      status: "En attente",
      createdAt: new Date()
    });

    return res.status(201).json({ success: true, orderId: order._id });

  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
}