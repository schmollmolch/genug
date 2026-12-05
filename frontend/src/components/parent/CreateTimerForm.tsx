import React from "react";
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonInput,
  IonItem,
  IonList
} from "@ionic/react";
import { Trans } from "@lingui/react/macro";
import { connect } from "react-redux";

import { createTimer } from "../../store/timer/actions";

interface CreateTimerFormProps {
  createTimer: typeof createTimer;
}

const CreateTimerForm = (props: CreateTimerFormProps) => {
  const [name, setName] = React.useState("");
  const [durationMinutes, setDurationMinutes] = React.useState<number | null>(
    null
  );

  const submit = () => {
    const minutes = Number(durationMinutes);
    if (!name.trim() || !Number.isFinite(minutes) || minutes <= 0) return;
    props.createTimer(name.trim(), Math.round(minutes));
    setName("");
    setDurationMinutes(null);
  };

  return (
    <IonCard>
      <IonCardHeader>
        <IonCardTitle>
          <Trans id="New timer">New timer</Trans>
        </IonCardTitle>
      </IonCardHeader>
      <IonCardContent>
        <IonList>
          <IonItem>
            <IonInput
              labelPlacement="floating"
              value={name}
              onIonInput={e => setName(e.detail.value ?? "")}
            >
              <div slot="label">
                <Trans id="Name">Name</Trans>
              </div>
            </IonInput>
          </IonItem>
          <IonItem>
            <IonInput
              labelPlacement="floating"
              type="number"
              value={durationMinutes}
              onIonInput={e =>
                setDurationMinutes(
                  e.detail.value === "" ? null : Number(e.detail.value)
                )
              }
            >
              <div slot="label">
                <Trans id="Duration (minutes)">Duration (minutes)</Trans>
              </div>
            </IonInput>
          </IonItem>
        </IonList>
        <IonButton
          disabled={!name.trim() || !durationMinutes || durationMinutes <= 0}
          onClick={submit}
        >
          <Trans id="Create timer">Create timer</Trans>
        </IonButton>
      </IonCardContent>
    </IonCard>
  );
};

export default connect(null, { createTimer })(CreateTimerForm);
