import React, { useState, useEffect } from 'react';
import { 
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent, 
  IonButton, IonList, IonItem, IonLabel, IonSpinner, IonText, IonCard 
} from '@ionic/react';
import { getPosts, createPost, updatePostTitle, deletePost, getUsers, getTodos } from '../Services/jsonPlaceholder';

export default function ApiRequests() {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [parallelData, setParallelData] = useState<any>(null);

  // 1. GET con AbortController (Slide 16)
  useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;

    const fetchPosts = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getPosts(signal);
        setPosts(data);
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          setError(err.message);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();

    // Cleanup: Cancela la petición si el usuario sale de la pantalla
    return () => controller.abort();
  }, []);

  // 2. POST (Slide 9)
  const handleCreate = async () => {
    try {
      setLoading(true);
      const newPost = await createPost("Nuevo Título", "Contenido de prueba", 1);
      // Lo agregamos a la lista local simulando la respuesta del servidor
      setPosts([newPost, ...posts]); 
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // 3. PATCH (Slide 11)
  const handlePatch = async (id: number) => {
    try {
      const updated = await updatePostTitle(id, "Título Modificado con PATCH");
      setPosts(posts.map(p => p.id === id ? updated : p));
    } catch (err: any) {
      setError(err.message);
    }
  };

  // 4. DELETE (Slide 12)
  const handleDelete = async (id: number) => {
    try {
      await deletePost(id);
      setPosts(posts.filter(p => p.id !== id));
    } catch (err: any) {
      setError(err.message);
    }
  };

  // 5. Promise.all (Slide 20)
  const handlePromiseAll = async () => {
    try {
      setLoading(true);
      // Se ejecutan las 3 al mismo tiempo. Si una falla, todas fallan.
      const [user, todos] = await Promise.all([getUsers(), getTodos()]);
      setParallelData({ user: user.name, totalTodos: todos.length });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonTitle>Clase 11: API Requests</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        
        {error && <IonText color="danger"><p>Error: {error}</p></IonText>}

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
          <IonButton color="success" onClick={handleCreate}>POST (Crear)</IonButton>
          <IonButton color="secondary" onClick={handlePromiseAll}>Promise.all</IonButton>
        </div>

        {/* Resultado de Promise.all */}
        {parallelData && (
          <IonCard style={{ padding: '10px' }}>
            <IonText color="dark">
              <p><strong>Datos Paralelos (Promise.all):</strong></p>
              <p>Usuario: {parallelData.user}</p>
              <p>Tareas: {parallelData.totalTodos}</p>
            </IonText>
          </IonCard>
        )}

        {loading && <IonSpinner name="crescent" />}

        <IonList>
          {posts.map(post => (
            <IonItem key={post.id}>
              <IonLabel className="ion-text-wrap">
                <h2>{post.title}</h2>
                <p>{post.body}</p>
              </IonLabel>
              <IonButton fill="clear" color="warning" onClick={() => handlePatch(post.id)}>
                PATCH
              </IonButton>
              <IonButton fill="clear" color="danger" onClick={() => handleDelete(post.id)}>
                DELETE
              </IonButton>
            </IonItem>
          ))}
        </IonList>

      </IonContent>
    </IonPage>
  );
}