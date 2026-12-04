import { VercelRequest, VercelResponse } from "@vercel/node";
import { db } from "../firebase-admin";

export default async function (req: VercelRequest, res: VercelResponse) {
  try {
    await db.collection("_health").limit(1).get();
    res.status(200).json({ hello: "beautiful world", status: "fine" });
  } catch {
    res.status(503).json({ status: "trouble" });
  }
}
