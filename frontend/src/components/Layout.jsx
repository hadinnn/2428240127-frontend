import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router';
import { api, TOKEN_KEY } from '../api.js';

const MENU = [
  { to: '/articles', label: 'Artikel' },
  { to: '/categories', label: 'Kategori' },
];

export default function Layout() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return undefined;
    let active = true;
    api('/auth/me')
      .then((profile) => { if (active) setUser(profile); })
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY);
        if (active) setUser(null);
      });
    return () => { active = false; };
  }, []);

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  };

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <Link to="/" className="brand">Blog Artikel</Link>
          <nav className="menu">
            {MENU.map((m) => (
              <NavLink key={m.to} to={m.to}>{m.label}</NavLink>
            ))}
          </nav>
          <div className="akun">
            {user ? (
              <>
                <span>{user.username}</span>
                <span className={`badge ${user.role === 'admin' ? 'role-admin' : ''}`}>{user.role}</span>
                <button className="btn tipis kecil" onClick={logout}>Keluar</button>
              </>
            ) : (
              <>
                <Link className="btn tipis kecil" to="/login">Masuk</Link>
                <Link className="btn utama kecil" to="/register">Daftar</Link>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="konten">
        <Outlet context={{ user, setUser }} />
      </main>
    </div>
  );
}