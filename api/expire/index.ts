import { VercelRequest, VercelResponse } from "@vercel/node";
import { getMessaging } from "firebase-admin/messaging";
import { db } from "../firebase-admin";
import { Timer } from "../../types";

export default async function (req: VercelRequest, res: VercelResponse) {
  if (req.headers["x-cron-secret"] !== process.env.CRON_SECRET) {
    res.status(401).send("Unauthorized");
    return;
  }

  const now = Date.now();
  const snap = await db
    .collectionGroup("timers")
    .where("status", "==", "running")
    .get();

  const expired: { ownerUid: string; timer: Timer }[] = [];
  for (const docSnap of snap.docs) {
    const timer = { id: docSnap.id, ...(docSnap.data() as Omit<Timer, "id">) };
    if (timer.notified) continue;
    const endsAt =
      new Date(timer.started).getTime() +
      timer.remainingSecondsSinceLastStart * 1000;
    if (endsAt <= now) {
      const updated: Timer = {
        ...timer,
        status: "expired",
        remainingSecondsSinceLastStart: 0,
        notified: true
      };
      await docSnap.ref.set(updated, { merge: true });
      const ownerUid = docSnap.ref.parent.parent?.id;
      if (ownerUid) expired.push({ ownerUid, timer: updated });
    }
  }

  for (const { ownerUid, timer } of expired) {
    const userDevices = await db
      .collection("users")
      .doc(ownerUid)
      .collection("devices")
      .get();
    const timerDevices = await db
      .collection("users")
      .doc(ownerUid)
      .collection("timers")
      .doc(timer.id)
      .collection("devices")
      .get();
    const tokens = [
      ...userDevices.docs.map(d => d.id),
      ...timerDevices.docs.map(d => d.id)
    ];
    if (tokens.length > 0) {
      await getMessaging().sendEachForMulticast({
        tokens,
        notification: {
          title: "zeitum",
          body: `Zeit ist um: ${timer.name}. Bis bald!`
        },
        data: { timerId: timer.id }
      });
    }
  }

  res.status(200).json({ expired: expired.length });
}
