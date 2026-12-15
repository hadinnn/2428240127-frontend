import { Link, NavLink, Outlet } from 'react-router';

const MENU = [
  { to: '/articles', label: 'Artikel' },
  { to: '/categories', label: 'Kategori' },
];

export default function Layout() {
  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <Link to="/" className="brand">Sistem Akademik</Link>
          <nav className="menu">
            {MENU.map((m) => (
              <NavLink key={m.to} to={m.to}>{m.label}</NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="konten">
        <Outlet />
      </main>
    </div>
  );
}