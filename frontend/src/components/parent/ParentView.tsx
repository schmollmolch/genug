import React from "react";
import "@ionic/core/css/core.css";
import "@ionic/core/css/ionic.bundle.css";

import { IonButton } from "@ionic/react";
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

import { Progress } from "../common";

interface ParentProps {
  timers: Timer[];
  userName: string;
  pauseTimer: typeof pauseTimer;
  continueTimer: typeof continueTimer;
  expireTimer: typeof expireTimer;
  logout: typeof logout;
}

class ParentView extends React.Component<ParentProps> {
  constructor(props: ParentProps) {
    super(props);
    void registerPush();
  }

  render() {
    return (
      <div>
        {this.props.timers.map(timer => (
          <Countdown
            key={timer.id}
            timer={timer}
            pauseTimer={() => this.props.pauseTimer(timer)}
            continueTimer={() => this.props.continueTimer(timer)}
            expireTimer={() => this.props.expireTimer(timer)}
          />
        ))}
        {this.props.timers.length === 0 && <Progress title="Loading" />}
        <IonButton fill="outline" onClick={() => this.props.logout()}>
          <Trans>Logout</Trans>
        </IonButton>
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
