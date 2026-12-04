import { VercelRequest, VercelResponse } from "@vercel/node";

export default function (req: VercelRequest, res: VercelResponse) {
  res.status(200).json({ hello: "beautiful world", status: "fine" });
}
