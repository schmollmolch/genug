import React from "react";
import {
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent
} from "@ionic/react";
import { Timer } from "../../../../types";
import { CountdownRunningState } from "./CountdownRunningState";

interface Props {
  timer: Timer;
  pauseTimer: () => void;
  continueTimer: () => void;
  expireTimer: () => void;
}

export const format = (totalSeconds: number): string => {
  const s = Math.max(0, Math.floor(totalSeconds % 60));
  const m = Math.floor(totalSeconds / 60) % 60;
  const h = Math.floor(totalSeconds / 3600);

  return h + ":" + (m < 10 ? "0" + m : m) + ":" + (s < 10 ? "0" + s : s);
};

export const getCurrentSecondsLeft = (timer: Timer): number => {
  if (timer.status !== "running") return timer.remainingSecondsSinceLastStart;
  const endsAt =
    new Date(timer.started).getTime() + timer.remainingSecondsSinceLastStart * 1000;
  return Math.max(0, Math.round((endsAt - Date.now()) / 1000));
};

export const Countdown = (props: Props) => {
  const [state, setState] = React.useState({
    current_seconds_left: getCurrentSecondsLeft(props.timer)
  });

  React.useEffect(() => {
    if (props.timer.status !== "running") return;
    const interval = setInterval(() => {
      const left = getCurrentSecondsLeft(props.timer);
      setState({ current_seconds_left: left });
      if (left <= 0) props.expireTimer();
    }, 1000);
    return () => clearInterval(interval);
  }, [props.timer, props.expireTimer]);

  return (
    <IonCard>
      <IonCardHeader>
        <IonCardSubtitle>{props.timer.name}</IonCardSubtitle>
        <IonCardTitle>{format(state.current_seconds_left)}</IonCardTitle>
      </IonCardHeader>
      <IonCardContent>
        <CountdownRunningState
          state={props.timer.status}
          pause={props.pauseTimer}
          continue={props.continueTimer}
        ></CountdownRunningState>
      </IonCardContent>
    </IonCard>
  );
};
