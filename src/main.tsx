import React from "react";
import ReactDOM from "react-dom/client";
import {
  IonApp, IonRouterOutlet, setupIonicReact,
} from "@ionic/react";
import { IonReactRouter } from "@ionic/react-router";
import { Route, Navigate } from "react-router-dom";

import CreateReport from "./Pages/CreateReport";
import MainMap from "./Pages/MainMap";
import { AuthProvider, useAuth } from "./Context/AuthContext";
import { LocationProvider } from "./Context/LocationContext"; // <-- IMPORTANTE
import { Login } from "./Pages/Login";

import 'leaflet/dist/leaflet.css';
import '@ionic/react/css/core.css';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';
import './theme/custom.css';

setupIonicReact();

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div>Cargando...</div>;
  return user ? <>{children}</> : <Navigate to="/login" replace />;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div>Cargando...</div>;
  return user ? <Navigate to="/maps" replace /> : <>{children}</>; // Corregido a /maps
}

function App() {
  return (
    <IonApp>
      <IonReactRouter>
        <AuthProvider>
          <LocationProvider>
            <IonRouterOutlet>
              <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
              <Route path="/create-report" element={<PrivateRoute><CreateReport /></PrivateRoute>} />
              <Route path="/maps" element={<PrivateRoute><MainMap /></PrivateRoute>} />
              <Route path="/" element={<Navigate to="/maps" replace />} />
              <Route path="*" element={<Navigate to="/maps" replace />} />
            </IonRouterOutlet>
          </LocationProvider>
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