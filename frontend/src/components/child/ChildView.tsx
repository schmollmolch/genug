import React from "react";
import { useParams } from "react-router-dom";
import {
  IonBadge,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonSpinner
} from "@ionic/react";
import { Trans } from "@lingui/react/macro";
import {
  collectionGroup,
  documentId,
  onSnapshot,
  query,
  where
} from "firebase/firestore";
import { db } from "../../firebase";
import { Timer } from "../../../../types";
import { format, getCurrentSecondsLeft } from "../countdown";
import { registerChildPush } from "../parent/push";

export const ChildView = () => {
  const { timerId } = useParams<{ timerId: string }>();
  const [timer, setTimer] = React.useState<Timer | null | undefined>(
    undefined
  );
  const [secondsLeft, setSecondsLeft] = React.useState(0);

  React.useEffect(() => {
    if (!timerId) return;
    const q = query(
      collectionGroup(db, "timers"),
      where(documentId(), "==", timerId)
    );
    const unsubscribe = onSnapshot(q, snap => {
      if (snap.empty) {
        setTimer(null);
        return;
      }
      const docSnap = snap.docs[0];
      setTimer({ id: docSnap.id, ...(docSnap.data() as Omit<Timer, "id">) });
      void registerChildPush(docSnap.ref);
    });
    return () => unsubscribe();
  }, [timerId]);

  React.useEffect(() => {
    if (!timer) return;
    const tick = () => setSecondsLeft(getCurrentSecondsLeft(timer));
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [timer]);

  if (timer === undefined) {
    return <IonSpinner name="crescent" />;
  }
  if (timer === null) {
    return (
      <IonCard>
        <IonCardHeader>
          <IonCardTitle>
            <Trans id="Timer not found">Timer not found</Trans>
          </IonCardTitle>
        </IonCardHeader>
      </IonCard>
    );
  }

  return (
    <IonCard>
      <IonCardHeader>
        <IonCardSubtitle>{timer.name}</IonCardSubtitle>
        <IonCardTitle>{format(secondsLeft)}</IonCardTitle>
      </IonCardHeader>
      <IonCardContent>
        {timer.status === "expired" && (
          <IonBadge color="danger">
            <Trans id="Timer expired!">Timer expired!</Trans>
          </IonBadge>
        )}
      </IonCardContent>
    </IonCard>
  );
};

export default ChildView;
