import { useEffect, useState } from 'react';
import api from '../api/axios.js';
import useAuth from '../hooks/useAuth.js';

export default function Home() {
  const { user, loading } = useAuth();
  const [health, setHealth] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api
      .get('/health')
      .then((res) => setHealth(res.data))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <section>
      <h1>Welcome to THEcommerce</h1>
      <p>Placeholder home page. More to come as the project grows.</p>

      <h2>Session</h2>
      {loading ? (
        <p>Checking session…</p>
      ) : user ? (
        <p>Signed in as <strong>{user.name}</strong> ({user.email}).</p>
      ) : (
        <p>Not signed in.</p>
      )}

      <h2>Backend health check</h2>
      {error && <p className="error">Could not reach the API: {error}</p>}
      {!error && !health && <p>Checking backend…</p>}
      {health && (
        <p>
          Status: <strong>{health.status}</strong> · Uptime:{' '}
          <strong>{health.uptime.toFixed(1)}s</strong>
        </p>
      )}
    </section>
  );
}
