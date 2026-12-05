import React from "react";
import {
  IonButton,
  IonCard,
  IonCardTitle,
  IonCardContent,
  IonCardHeader
} from "@ionic/react";
import { Trans } from "@lingui/react/macro";
import { connect } from "react-redux";

import Log from "../../common/Log";
import { loginGoogle } from "../../store/auth/actions";
import { AppState } from "../../store";

interface LoginProps {
  loginInProgress: boolean;
  loginFailed: boolean;
  loginGoogle: typeof loginGoogle;
}

const Login = (props: LoginProps) => {
  const login = () => {
    Log.trace("login with Google", "Login");
    props.loginGoogle();
  };

  return (
    <IonCard>
      <IonCardHeader>
        <IonCardTitle>
          <Trans id="Hello Stranger">Hello Stranger</Trans>
        </IonCardTitle>
      </IonCardHeader>
      <IonCardContent>
        {props.loginFailed ? (
          <IonButton disabled={true} color={"danger"}>
            <Trans id="Login Failed">Login Failed</Trans>!
          </IonButton>
        ) : (
          <IonButton disabled={props.loginInProgress} onClick={login}>
            <Trans id="Login with Google">Login with Google</Trans>
          </IonButton>
        )}
      </IonCardContent>
    </IonCard>
  );
};

const mapStateToProps = (state: AppState) => ({
  loginInProgress: state.auth.isLoggedIn === "inprogress",
  loginFailed: state.auth.isLoggedIn === "failed"
});

export default connect(mapStateToProps, { loginGoogle })(Login);
