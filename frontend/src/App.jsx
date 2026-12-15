import { Navigate, Route, Routes } from 'react-router';
import Layout from './components/Layout.jsx';
import Artikel from './pages/Artikel.jsx';
import KategoriPage from './pages/KategoriPage.jsx';
import AuthPage from './pages/AuthPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Navigate to="/articles" replace />} />
        <Route path="/articles" element={<Artikel />} />
        <Route path="/categories" element={<KategoriPage />} />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route path="*" element={<p className="kosong">Halaman tidak ditemukan.</p>} />
      </Route>
    </Routes>
  );
}