import { useState, useEffect, useRef } from 'react';
import { 
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent, 
  IonButton, IonText, IonList, IonItem, IonLabel, IonCard, IonCardContent 
} from '@ionic/react';
import { MapContainer, TileLayer, Marker, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';

import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
import iconRetina from 'leaflet/dist/images/marker-icon-2x.png';

const DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconRetinaUrl: iconRetina,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

// Tus Hooks
import { useGeolocation } from '../Hooks/useGeolocation';
import { useAccelerometer } from '../Hooks/useAccelerometer';
import { useDevice } from '../Hooks/useDevice';
import { useFilesystem } from '../Hooks/useFilesystem';
import { useNetwork } from '../Hooks/useNetwork';
import { useHaptics } from '../Hooks/useHaptics';
import { useLocalNotifications } from '../Hooks/useLocalNotifications';
import { useCamera } from '../Hooks/useCamera';

// Servicios
import { getAddress } from '../Services/opencage';

// Componente para recentrar el mapa
const RecenterMap = ({ position }: { position: any }) => {
  const map = useMap();
  useEffect(() => {
    if (position) map.setView([position.latitude, position.longitude]);
  }, [position, map]);
  return null;
};

export default function MapChallenge() {
  const { position, startTracking, stopTracking } = useGeolocation();
  const { isMoving } = useAccelerometer({ threshold: 15 });
  const { battery } = useDevice();
  const { writeFile, readFile } = useFilesystem();
  const { isOnline } = useNetwork();
  const { vibrate, notify } = useHaptics();
  const { sendNotification, requestPermission } = useLocalNotifications();
  const { photo, takePhoto } = useCamera();

  const [path, setPath] = useState<any[]>([]);
  const [address, setAddress] = useState<string>('');
  const [history, setHistory] = useState<any[]>([]);
  const [isTracking, setIsTracking] = useState(false);
  const [watermarkPhoto, setWatermarkPhoto] = useState<string | null>(null);

  const lastMovementTime = useRef(Date.now());

  // --- B. Detectar movimiento para iniciar/detener ---
  useEffect(() => {
    if (isMoving) {
      lastMovementTime.current = Date.now();
      if (!isTracking && isOnline) {
        handleStartTracking();
      }
    } else if (isTracking && (Date.now() - lastMovementTime.current > 60000)) { // 1 min sin moverse
      handleStopTracking();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMoving, isTracking, isOnline]);

  // --- F. Detener tracking si la batería es baja ---
  useEffect(() => {
    if (battery && battery.batteryLevel !== undefined && battery.batteryLevel < 0.15 && isTracking) {
      handleStopTracking();
      sendNotification("Batería Baja", "El tracking se ha detenido para ahorrar energía.");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [battery, isTracking]);

  // --- G. Notificaciones Inteligentes (Mucho tiempo sin moverse) ---
  useEffect(() => {
    let inactivityTimer: ReturnType<typeof setTimeout>;

    if (!isMoving && isTracking) {
      inactivityTimer = setTimeout(() => {
        sendNotification("¿Todo bien?", "Llevas más de 5 minutos sin moverte. El tracking sigue activo.");
      }, 5 * 60 * 1000); // 5 minutos
    }

    return () => clearTimeout(inactivityTimer);
  }, [isMoving, isTracking, sendNotification]);

  // Guardar ruta en el mapa
  useEffect(() => {
    if (position && isTracking) {
      setPath((prev) => [...prev, [position.latitude, position.longitude]]);
    }
  }, [position, isTracking]);

  // Cargar historial al iniciar
  useEffect(() => {
    readFile('tracking_history.json').then(data => {
      if (Array.isArray(data)) setHistory(data);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Iniciar Tracking (Punto E: Vibrar)
  const handleStartTracking = async () => {
    if (!isOnline || isTracking) return;
    await requestPermission();
    await vibrate(200); // E. Vibrar al iniciar
    await startTracking();
    setIsTracking(true);
    notify("success");
  };

  const handleStopTracking = async () => {
    await stopTracking();
    setIsTracking(false);
  };

  // --- H. Obtener dirección con OpenCage ---
  const handleGetAddress = async () => {
    if (position) {
      const addr = await getAddress(position.latitude, position.longitude);
      setAddress(addr);
    }
  };

  // --- C. Guardar en JSON ---
  const handleSaveHistory = async () => {
    if (path.length === 0) return;
    const record = { id: Date.now(), date: new Date().toISOString(), points: path };
    const newHistory = [record, ...history];
    
    const success = await writeFile('tracking_history.json', newHistory);
    if (success) {
      setHistory(newHistory);
      notify("success");
      setPath([]); // Limpiar ruta actual
    }
  };

  // --- D. Tomar foto con marca de agua (Ubicación) ---
  const handleTakePhotoWithWatermark = async () => {
    await takePhoto();
    if (photo && position) {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0);
          // Fondo semitransparente para el texto
          ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
          ctx.fillRect(0, canvas.height - 60, canvas.width, 60);
          // Texto
          ctx.font = "20px Arial";
          ctx.fillStyle = "white";
          ctx.fillText(`Lat: ${position.latitude.toFixed(4)}, Lng: ${position.longitude.toFixed(4)}`, 20, canvas.height - 25);
          
          setWatermarkPhoto(canvas.toDataURL('image/jpeg'));
        }
      };
      img.src = photo;
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Challenge 08 - Maps & Sensors</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        
        {/* A. Advertencia de Red */}
        {!isOnline && <IonText color="danger"><p>⚠️ Sin conexión a internet. Funciones limitadas.</p></IonText>}

        <IonCard>
          <IonCardContent>
            <p><strong>Batería:</strong> {battery ? Math.round((battery.batteryLevel ?? 0) * 100) : 0}%</p>
            <p><strong>Movimiento:</strong> {isMoving ? 'Detectado 🏃' : 'Quieto 🧘'}</p>
            <p><strong>Estado Tracking:</strong> {isTracking ? 'ACTIVO 🔴' : 'DETENIDO ⏹️'}</p>
          </IonCardContent>
        </IonCard>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '15px' }}>
          <IonButton color={isTracking ? "danger" : "success"} onClick={isTracking ? handleStopTracking : handleStartTracking} disabled={!isOnline}>
            {isTracking ? "Detener Tracking" : "Iniciar Tracking"}
          </IonButton>
          
          <IonButton color="tertiary" onClick={handleGetAddress} disabled={!position}>
            Obtener Dirección (Punto H)
          </IonButton>

          <IonButton color="warning" onClick={handleTakePhotoWithWatermark} disabled={!position}>
            Foto con GPS (Punto D)
          </IonButton>

          <IonButton color="secondary" onClick={handleSaveHistory} disabled={path.length === 0}>
            Guardar Ruta JSON (Punto C)
          </IonButton>
        </div>

        {address && <p><strong>Dirección OpenCage:</strong> {address}</p>}

        {/* Mapa (Punto A) */}
        <div style={{ height: '300px', width: '100%', borderRadius: '12px', overflow: 'hidden', marginBottom: '20px' }}>
          {position ? (
            <MapContainer center={[position.latitude, position.longitude]} zoom={16} style={{ height: '100%', width: '100%' }}>
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <Marker position={[position.latitude, position.longitude]} />
              <Polyline positions={path} color="blue" weight={5} />
              <RecenterMap position={position} />
            </MapContainer>
          ) : (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', background: '#f0f0f0' }}>
              <p>Obteniendo señal GPS...</p>
            </div>
          )}
        </div>

        {/* D. Mostrar Foto con Marca de Agua */}
        {watermarkPhoto && (
          <div style={{ marginBottom: '20px' }}>
            <h3>Foto con Marca de Agua GPS:</h3>
            <img src={watermarkPhoto} alt="Watermark" style={{ width: '100%', borderRadius: '8px' }} />
          </div>
        )}

        {/* C. Historial de Rutas */}
        <h3>Historial de Rutas Guardadas</h3>
        <IonList>
          {history.map((item) => (
            <IonItem key={item.id}>
              <IonLabel>
                <h2>{new Date(item.date).toLocaleString()}</h2>
                <p>{item.points.length} puntos registrados</p>
              </IonLabel>
            </IonItem>
          ))}
          {history.length === 0 && <p>No hay rutas guardadas.</p>}
        </IonList>

      </IonContent>
    </IonPage>
  );
}