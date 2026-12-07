import { Link } from 'react-router';

export default function Header() {
  return (
    <header className="header">
      <Link to="/" className="logo">THEcommerce</Link>
      <nav className="nav">
        <Link to="/">Home</Link>
      </nav>
    </header>
  );
}
