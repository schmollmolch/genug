import { VercelRequest, VercelResponse } from "@vercel/node";
import { getAuth } from "firebase-admin/auth";
import { db } from "../firebase-admin";
import { Timer } from "../../types";

async function verifyUser(req: VercelRequest, res: VercelResponse) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    res.status(401).send("Unauthorized");
    return null;
  }
  try {
    const decoded = await getAuth().verifyIdToken(header.slice(7));
    return decoded.uid;
  } catch {
    res.status(401).send("Unauthorized");
    return null;
  }
}

export default async function (req: VercelRequest, res: VercelResponse) {
  const id = req.query.id;
  if (!id || Array.isArray(id)) {
    res.status(401).send("Unauthorized");
    return;
  }
  const uid = await verifyUser(req, res);
  if (!uid) return;
  if (uid !== id) {
    res.status(403).send("Forbidden");
    return;
  }

  const timersRef = db.collection("users").doc(uid).collection("timers");

  if (req.method === "GET") {
    const snap = await timersRef.get();
    const timers = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.status(200).json(timers);
    return;
  }

  if (req.method === "POST" || req.method === "PATCH") {
    const timer = req.body as Timer;
    if (!timer || !timer.id) {
      res.status(400).send("Bad Request");
      return;
    }
    await timersRef.doc(timer.id).set(timer, { merge: true });
    res.status(200).json(timer);
    return;
  }

  res.status(405).send("Method Not Allowed");
}
