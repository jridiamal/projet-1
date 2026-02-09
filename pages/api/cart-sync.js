import { mongooseConnect } from "@/lib/mongoose";
import { User } from "@/models/User"; 
import { getServerSession } from "next-auth";
import { authOptions } from "./auth/[...nextauth]";

export default async function handler(req, res) {
  await mongooseConnect();
  const session = await getServerSession(req, res, authOptions);

  if (!session) {
    return res.status(401).json({ message: "Guest mode - No sync" });
  }

  const { email } = session.user;

  // GET: Njibou el cart mel User model (ki el user ya3mel refresh wala ybadel el jihaz)
  if (req.method === 'GET') {
    const user = await User.findOne({ email });
    return res.json(user?.cart || []);
  }

  // PUT: Nbadlou el cart fel Database kol ma el user yzid/yna9as 7aja
  if (req.method === 'PUT') {
    const { cartProducts } = req.body;
    await User.updateOne({ email }, { $set: { cart: cartProducts } });
    return res.json(true);
  }
}