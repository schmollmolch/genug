import { getToken, onMessage } from "firebase/messaging";
import { doc, setDoc } from "firebase/firestore";
import { auth, db, getMessagingIfSupported } from "../../firebase";
import Log from "../../common/Log";

export const registerPush = async () => {
  try {
    const messaging = await getMessagingIfSupported();
    if (!messaging) {
      Log.trace("web push not supported in this browser", "push");
      return;
    }
    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      Log.trace("push permission denied", "push");
      return;
    }
    const registration = await navigator.serviceWorker.ready;
    const token = await getToken(messaging, {
      vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY,
      serviceWorkerRegistration: registration
    });
    const user = auth.currentUser;
    if (user && token) {
      await setDoc(doc(db, "users", user.uid, "devices", token), {
        createdAt: new Date().toISOString()
      });
    }
    onMessage(messaging, payload => {
      Log.trace(`foreground push: ${payload.notification?.title ?? ""}`, "push");
    });
  } catch (err) {
    Log.error(`push registration failed: ${(err as Error).message}`, "push");
  }
};
