import { VercelRequest, VercelResponse } from "@vercel/node";

import { Timer } from "../../types";

export default function (req: VercelRequest, res: VercelResponse) {
  const id = req.query.id;
  if (!id) {
    res.status(401).send("Unauthorized");
  } else {
    const timer: Timer = {
      id: crypto.randomUUID(),
      remainingSecondsSinceLastStart: 3576,
      started: new Date().toISOString(),
      status: "paused",
      name: "John plays Splatoon"
    };
    res.status(200).json(timer);
  }
}
