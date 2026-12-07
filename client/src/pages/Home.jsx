import { useEffect, useState } from 'react';
import axios from 'axios';

// Home page with a backend health check, confirms the client can
// reach the Express server through the Vite proxy.
export default function Home() {
  const [health, setHealth] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    axios
      .get('/api/health')
      .then((res) => setHealth(res.data))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <section>
      <h1>Welcome to THEcommerce</h1>
      <p>Site currently under construction. Please come back later! c: </p>


    </section>
  );
}
