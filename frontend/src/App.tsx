import React from "react";
import "./App.css";
import "@ionic/react/css/core.css";
import "@ionic/react/css/normalize.css";
import "@ionic/react/css/structure.css";
import "@ionic/react/css/typography.css";
import logo from "./logo.svg";

import {
  IonApp,
  IonContent,
  IonFooter,
  IonHeader,
  IonToolbar,
  IonBackButton,
  IonButtons,
  IonTitle
} from "@ionic/react";

import { connect } from "react-redux";
import { AppState } from "./store";
import { ParentView } from "./components/parent";
import { Login } from "./components/login";

interface AppProps {
  loggedIn: boolean;
}

const App = (props: AppProps) => {
  return (
    <IonApp>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton />
          </IonButtons>
          <IonTitle>
            <img src={logo} className="zeitum-logo" alt="logo" />
            zeitum
          </IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent>{props.loggedIn ? <ParentView /> : <Login />}</IonContent>

      <IonFooter>
        <IonToolbar>
          <div className="commit-hash">
            <code>{import.meta.env.VITE_COMMIT_HASH}</code>
          </div>
        </IonToolbar>
      </IonFooter>
    </IonApp>
  );
};

const mapStateToProps = (state: AppState) => ({
  loggedIn: state.auth.isLoggedIn === true
});

export default connect(mapStateToProps)(App);
