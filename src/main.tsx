import React from "react";
import ReactDOM from "react-dom/client";
import {
  IonApp, IonRouterOutlet, setupIonicReact,
} from "@ionic/react";
import { IonReactRouter } from "@ionic/react-router";
import { Route, Navigate } from "react-router-dom";
import MapChallenge from "./Pages/MapChallenge";
import ApiRequests from "./Pages/ApiRequests"

import { AuthProvider, useAuth } from "./Context/AuthContext";
import { Login } from "./Pages/Login";

import "leaflet/dist/leaflet.css";

import "@ionic/react/css/core.css";
import "@ionic/react/css/normalize.css";
import "@ionic/react/css/structure.css";
import "@ionic/react/css/typography.css";
import "@ionic/react/css/padding.css";
import "@ionic/react/css/float-elements.css";
import "@ionic/react/css/text-alignment.css";
import "@ionic/react/css/text-transformation.css";
import "@ionic/react/css/flex-utils.css";
import "@ionic/react/css/display.css";

setupIonicReact();

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div>Cargando...</div>;
  return user ? <>{children}</> : <Navigate to="/login" replace />;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div>Cargando...</div>;
  return user ? <Navigate to="/ApiRequests" replace /> : <>{children}</>;
}

function App() {
  return (
    <IonApp>
      <IonReactRouter>
        <AuthProvider>
          <IonRouterOutlet>
            <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
            <Route path="/ApiRequests" element={<PrivateRoute><ApiRequests /></PrivateRoute>} />
            <Route path="/" element={<Navigate to="/ApiRequests" replace />} />
            <Route path="*" element={<Navigate to="/ApiRequests" replace />} />
          </IonRouterOutlet>
        </AuthProvider>
      </IonReactRouter>
    </IonApp>
  );
}

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);