import { useEffect, useState } from 'react';
import { IonPage, IonContent, IonIcon, IonSpinner, useIonViewWillEnter } from '@ionic/react';
import { add, locateOutline, logOutOutline } from 'ionicons/icons';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { supabase } from '../lib/supabase';
import { useLocationCtx} from '../Context/LocationContext';
import type { Pos } from '../Context/LocationContext';

const reportIcon = L.divIcon({
  className: '',
  html: '<div class="pin"></div>',
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});
const meIcon = L.divIcon({
  className: '',
  html: '<div class="pulse-marker"></div>',
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

function MapController({ pos }: { pos: Pos | null }) {
  const map = useMap();
  useEffect(() => {
    const t = setTimeout(() => map.invalidateSize(), 300); // evita mapa gris dentro de Ionic
    return () => clearTimeout(t);
  }, [map]);
  useEffect(() => {
    if (pos) map.flyTo([pos.lat, pos.lng], 17);
  }, [pos, map]);
  return null;
}

export default function MainMap() {
    const navigate = useNavigate();
    const { pos, loading: locating, error, locate } = useLocationCtx();
    const [reports, setReports] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);

  const loadReports = async () => {
    setLoading(true);
    setLoadError(null);
    const { data, error } = await supabase.from('reportes').select('*').order('created_at', { ascending: false });
    if (error) setLoadError('No pudimos cargar los reportes.');
    else setReports(data ?? []);
    setLoading(false);
  };

  useIonViewWillEnter(() => { loadReports(); });

  const logout = () => supabase.auth.signOut();

  const bannerMsg = error ?? loadError;

  return (
    <IonPage>
      <IonContent fullscreen scrollY={false}>
        <MapContainer center={[3.4516, -76.532]} zoom={15} zoomControl={false}
          style={{ height: '100%', width: '100%' }}>
            <TileLayer
              attribution="&copy; OpenStreetMap contributors"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
          <MapController pos={pos} />

          {pos && <Marker position={[pos.lat, pos.lng]} icon={meIcon} />}

          {reports.map((r) => (
            <Marker key={r.id} position={[r.latitud, r.longitud]} icon={reportIcon}>
              <Popup>
                <div className="popup">
                  <span className="badge">{r.categoria}</span>
                  <h3>{r.descripcion}</h3>
                  <p>🌡️ {r.temperatura_c}°C</p>
                  <small>{new Date(r.created_at).toLocaleString('es-CO')}</small>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        <div className="topbar">
          <span className="logo">CampusAlert</span>
          <button className="icon-btn" onClick={logout} aria-label="Salir">
            <IonIcon icon={logOutOutline} />
          </button>
        </div>

        {(loading || locating) && <div className="loader"><IonSpinner name="crescent" /></div>}

        {bannerMsg && (
          <div className="banner">
            <span>{bannerMsg}</span>
            <button onClick={error ? locate : loadReports}>Reintentar</button>
          </div>
        )}

        <div className="fabs">
          <button className="fab fab-light" onClick={locate} aria-label="Ubicarme">
            <IonIcon icon={locateOutline} />
          </button>
          <button className="fab fab-main" onClick={() => navigate('/create-report')} aria-label="Nuevo reporte">
            <IonIcon icon={add} />
          </button>
        </div>
      </IonContent>
    </IonPage>
  );
}