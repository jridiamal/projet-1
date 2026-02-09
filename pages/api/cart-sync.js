import { mongooseConnect } from "@/lib/mongoose";
import { User } from "@/models/User"; 
import { getServerSession } from "next-auth";
import { authOptions } from "./auth/[...nextauth]";

export default async function handler(req, res) {
  await mongooseConnect();
  const session = await getServerSession(req, res, authOptions);

  // Ken mouch m'connecti, el API ma ta3mel chay
  if (!session) {
    return res.status(401).json({ message: "Guest mode" });
  }

  const { email } = session.user;

  // GET: Njibou el cart mel Database   
  if (req.method === 'GET') {
    const user = await User.findOne({ email });
    return res.json(user?.cart || []);
  }

  // PUT: Nsayvou el cart el jdid fel Database
  if (req.method === 'PUT') {
    const { cartProducts } = req.body;
    await User.updateOne({ email }, { $set: { cart: cartProducts } });
    return res.json(true);
  }
}