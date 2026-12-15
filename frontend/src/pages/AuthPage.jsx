import { useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router';
import { api, TOKEN_KEY } from '../api.js';
import ErrorBox from '../components/ErrorBox.jsx';

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const navigate = useNavigate();
  const { setUser } = useOutletContext();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (isRegister) {
        await api('/auth/register', { method: 'POST', body: { username, password } });
      }
      const { token } = await api('/auth/login', { method: 'POST', body: { username, password } });
      localStorage.setItem(TOKEN_KEY, token);
      const profile = await api('/auth/me');
      setUser(profile);
      navigate('/articles');
    } catch (requestError) {
      localStorage.removeItem(TOKEN_KEY);
      setError(requestError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-wrap">
      <form className="auth kartu" onSubmit={submit}>
        <h1>{isRegister ? 'Buat akun' : 'Masuk'}</h1>
        <p className="redup">{isRegister ? 'Daftar untuk mulai mengelola artikel.' : 'Masuk untuk mengelola artikel.'}</p>
        <ErrorBox error={error} />
        <label className="field">
          <span>Username</span>
          <input autoComplete="username" required minLength={3} value={username} onChange={(e) => setUsername(e.target.value)} />
        </label>
        <label className="field">
          <span>Password</span>
          <input
            type="password"
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            required
            minLength={isRegister ? 8 : undefined}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <button className="btn utama lebar" disabled={loading}>
          {loading ? 'Memproses…' : isRegister ? 'Daftar' : 'Masuk'}
        </button>
        <p className="auth-tautan">
          {isRegister ? 'Sudah punya akun? ' : 'Belum punya akun? '}
          <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Masuk' : 'Daftar'}</Link>
        </p>
      </form>
    </section>
  );
}
