import { Link } from 'react-router';
import useAuth from '../hooks/useAuth.js';

export default function Header() {
  const { user, loading, logout } = useAuth();

  return (
    <header className="header">
      <Link to="/" className="logo">THEcommerce</Link>
      <nav className="nav">
        <Link to="/">Home</Link>
        {loading ? (
          <span>…</span>
        ) : user ? (
          <>
            <span>Hi, {user.name}</span>
            <button type="button" onClick={logout}>Log out</button>
          </>
        ) : (
          <>
            <Link to="/login">Log in</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </nav>
    </header>
  );
}
