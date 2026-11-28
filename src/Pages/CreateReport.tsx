import { useState } from 'react';
import { IonPage, IonContent, IonSpinner, IonToast } from '@ionic/react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../Context/AuthContext';
import { useLocationCtx } from '../Context/LocationContext';
import { useMotionCapture } from '../Hooks/useMotionCapture';

const CATEGORIES = ['Obstáculo', 'Infraestructura', 'Otro'];

export default function CreateReport() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { pos, weather, loading: locating, error: locError, locate } = useLocationCtx();
  const { isCapturing, current, lastValid, error: motionError, start } = useMotionCapture();

  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [toast, setToast] = useState('');

  const ready = !!(pos && weather && lastValid && category && description.trim() && user);

  const save = async () => {
    if (!ready) return;
    setSaving(true);
    setSaveError(null);
    const { error } = await supabase.from('reportes').insert({
      user_id: user!.id,
      categoria: category,
      descripcion: description.trim(),
      latitud: pos!.lat,
      longitud: pos!.lng,
      accel_x: lastValid!.x,
      accel_y: lastValid!.y,
      accel_z: lastValid!.z,
      temperatura_c: weather!.temperatura,
      humedad_pct: weather!.humedad,
      elevacion: weather!.elevacion,
    });
    setSaving(false);
    if (error) {
      setSaveError('No se pudo guardar el reporte.');
      return;
    }
    setToast('¡Reporte guardado!');
    setCategory('');
    setDescription('');
    setTimeout(() => navigate('/maps'), 1200); // el mapa recarga y dibuja el marcador nuevo
  };

  return (
    <IonPage>
      <IonContent fullscreen>
        <div className="create-wrap">
          <div className="create-head">
            <button className="icon-btn dark" onClick={() => navigate(-1)} aria-label="Volver">←</button>
            <h2>Nuevo reporte</h2>
          </div>

          {/* PASO 1 */}
          <section className="step">
            <div className="step-title"><i className={pos && weather ? 'done' : ''}>1</i> Ubicación y clima</div>
            {pos && weather ? (
              <div className="data">
                <p>📍 {pos.lat.toFixed(5)}, {pos.lng.toFixed(5)}</p>
                <p>🌡️ {weather.temperatura}°C &nbsp;·&nbsp; 💧 {weather.humedad}%</p>
                <p>⛰️ {weather.elevacion} m</p>
                <button className="link" onClick={locate} disabled={locating}>Actualizar ubicación</button>
              </div>
            ) : (
              <button className="btn btn-main" onClick={locate} disabled={locating}>
                {locating ? <IonSpinner name="dots" /> : 'Ubicarme'}
              </button>
            )}
            {locError && (
              <div className="inline-error">{locError} <button onClick={locate}>Reintentar</button></div>
            )}
          </section>

          {/* PASO 2 */}
          <section className={`step ${!weather ? 'locked' : ''}`}>
            <div className="step-title"><i className={lastValid ? 'done' : ''}>2</i> Medir movimiento</div>
            {isCapturing ? (
              <div className="accel">
                <div><b>X</b>{current.x.toFixed(2)}</div>
                <div><b>Y</b>{current.y.toFixed(2)}</div>
                <div><b>Z</b>{current.z.toFixed(2)}</div>
              </div>
            ) : (
              <button className="btn btn-soft" onClick={start} disabled={!weather}>
                {lastValid ? 'Volver a capturar' : 'Capturar movimiento (3 s)'}
              </button>
            )}
            {lastValid && !isCapturing && (
              <p className="ok">
                ✓ Muestra: X {lastValid.x.toFixed(2)} · Y {lastValid.y.toFixed(2)} · Z {lastValid.z.toFixed(2)}
              </p>
            )}
            {motionError && <div className="inline-error">{motionError} <button onClick={start}>Reintentar</button></div>}
          </section>

          {/* PASO 3 */}
          <section className={`step ${!lastValid ? 'locked' : ''}`}>
            <div className="step-title"><i className={category && description.trim() ? 'done' : ''}>3</i> Describir hallazgo</div>
            <div className="chips">
              {CATEGORIES.map((c) => (
                <button key={c} className={`chip ${category === c ? 'on' : ''}`} onClick={() => setCategory(c)}>
                  {c}
                </button>
              ))}
            </div>
            <textarea className="field" placeholder="Ej: luminaria dañada frente a la biblioteca"
              value={description} maxLength={240} onChange={(e) => setDescription(e.target.value)} />
          </section>

          {saveError && (
            <div className="inline-error">{saveError} <button onClick={save}>Reintentar</button></div>
          )}

          <button className="btn btn-save" onClick={save} disabled={!ready || saving}>
            {saving ? <IonSpinner name="dots" /> : 'Guardar reporte'}
          </button>
        </div>

        <IonToast isOpen={!!toast} message={toast} duration={1500} onDidDismiss={() => setToast('')} />
      </IonContent>
    </IonPage>
  );
}