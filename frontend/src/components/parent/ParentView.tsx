import React from "react";

import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonModal,
  IonTitle,
  IonToolbar
} from "@ionic/react";
import { QRCodeSVG } from "qrcode.react";
import { Trans } from "@lingui/react/macro";
import { connect } from "react-redux";
import { Countdown } from "../countdown";
import { Timer } from "../../../../types";
import {
  pauseTimer,
  continueTimer,
  expireTimer
} from "../../store/timer/actions";
import { logout } from "../../store/auth/actions";
import { AppState } from "../../store";
import { registerPush } from "./push";
import CreateTimerForm from "./CreateTimerForm";

import { Progress } from "../common";

interface ParentProps {
  timers: Timer[];
  userName: string;
  pauseTimer: typeof pauseTimer;
  continueTimer: typeof continueTimer;
  expireTimer: typeof expireTimer;
  logout: typeof logout;
}

interface ParentState {
  handOverTimer: Timer | null;
  linkCopied: boolean;
}

class ParentView extends React.Component<ParentProps, ParentState> {
  constructor(props: ParentProps) {
    super(props);
    this.state = { handOverTimer: null, linkCopied: false };
    void registerPush(timerId => {
      const timer = this.props.timers.find(t => t.id === timerId);
      if (timer) this.props.expireTimer(timer);
    });
  }

  handOverLink(timer: Timer): string {
    return `https://zeitum.de/t/${timer.id}`;
  }

  copyLink(timer: Timer) {
    void navigator.clipboard.writeText(this.handOverLink(timer));
    this.setState({ linkCopied: true });
  }

  render() {
    const { handOverTimer } = this.state;
    return (
      <div>
        <CreateTimerForm />
        {this.props.timers.map(timer => (
          <div key={timer.id}>
            <Countdown
              timer={timer}
              pauseTimer={() => this.props.pauseTimer(timer)}
              continueTimer={() => this.props.continueTimer(timer)}
              expireTimer={() => this.props.expireTimer(timer)}
            />
            <IonButton
              fill="outline"
              size="small"
              onClick={() =>
                this.setState({ handOverTimer: timer, linkCopied: false })
              }
            >
              <Trans id="Hand over">Hand over</Trans>
            </IonButton>
          </div>
        ))}
        {this.props.timers.length === 0 && <Progress title="Loading" />}
        <IonButton fill="outline" onClick={() => this.props.logout()}>
          <Trans id="Logout">Logout</Trans>
        </IonButton>
        <IonModal
          isOpen={handOverTimer !== null}
          onDidDismiss={() =>
            this.setState({ handOverTimer: null, linkCopied: false })
          }
        >
          {handOverTimer && (
            <>
              <IonHeader>
                <IonToolbar>
                  <IonButtons slot="start">
                    <IonButton
                      onClick={() =>
                        this.setState({ handOverTimer: null, linkCopied: false })
                      }
                    >
                      <Trans id="Close">Close</Trans>
                    </IonButton>
                  </IonButtons>
                  <IonTitle>{handOverTimer.name}</IonTitle>
                </IonToolbar>
              </IonHeader>
              <IonContent className="ion-text-center ion-padding">
                <QRCodeSVG
                  value={this.handOverLink(handOverTimer)}
                  size={256}
                />
                <p>
                  <code>{this.handOverLink(handOverTimer)}</code>
                </p>
                <IonButton onClick={() => this.copyLink(handOverTimer)}>
                  {this.state.linkCopied ? (
                    <Trans id="Copied!">Copied!</Trans>
                  ) : (
                    <Trans id="Copy link">Copy link</Trans>
                  )}
                </IonButton>
              </IonContent>
            </>
          )}
        </IonModal>
      </div>
    );
  }
}

const mapStateToProps = (state: AppState) => ({
  timers: state.timers.timers,
  userName: state.timers.name
});

export default connect(
  mapStateToProps,
  { pauseTimer, continueTimer, expireTimer, logout }
)(ParentView);
