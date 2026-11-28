import { useState } from 'react';
import { 
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent, 
  IonSearchbar, IonGrid, IonRow, IonCol, IonSpinner, IonText 
} from '@ionic/react';
import { searchGifs } from '../Services/giphy';

export default function GifSearch() {
  const [query, setQuery] = useState('');
  const [gifs, setGifs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setGifs([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const results = await searchGifs(searchQuery);
      setGifs(results);
    } catch (err: any) {
      setError("No se pudieron cargar los GIFs. Revisa tu API Key.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonTitle>Buscador de GIFs</IonTitle>
        </IonToolbar>
      </IonHeader>
      
      <IonContent className="ion-padding">
        {/* Buscador */}
        <IonSearchbar 
          value={query} 
          onIonInput={(e) => setQuery(e.detail.value ?? '')} 
          onIonChange={(e) => handleSearch(e.detail.value ?? '')} // Busca al presionar "Enter" o cambiar
          debounce={500} // Espera 500ms después de escribir para no saturar la API
          placeholder="Busca GIFs (ej. smile, cat, dog)"
        />

        {/* Estados de carga y error */}
        {loading && (
          <div style={{ textAlign: 'center', marginTop: '20px' }}>
            <IonSpinner name="crescent" />
            <p>Buscando...</p>
          </div>
        )}
        
        {error && (
          <IonText color="danger">
            <p style={{ textAlign: 'center' }}>{error}</p>
          </IonText>
        )}

        {/* Galería de GIFs */}
        <IonGrid>
          <IonRow>
            {gifs.map((gif) => (
              <IonCol size="6" sizeMd="4" key={gif.id}>
                <img 
                  src={gif.images.fixed_height.url} 
                  alt={gif.title}
                  style={{ width: '100%', borderRadius: '8px', objectFit: 'cover' }} 
                />
              </IonCol>
            ))}
          </IonRow>
        </IonGrid>

        {!loading && gifs.length === 0 && !error && (
          <div style={{ textAlign: 'center', marginTop: '40px', color: 'gray' }}>
            <p>Escribe algo para empezar a buscar GIFs.</p>
          </div>
        )}
      </IonContent>
    </IonPage>
  );
}