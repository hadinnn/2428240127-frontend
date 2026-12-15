import { useApi } from '../useApi.js';
import ErrorBox from '../components/ErrorBox.jsx';

export default function KategoriPage() {
  const { data, error, loading } = useApi('/categories');
  const baris = data ?? [];

  return (
    <section>
      <div className="judul-halaman"><h1>Kategori</h1></div>
      <ErrorBox error={error} />
      <div className="kartu tabel-wrap">
        <table>
          <thead>
            <tr><th>Kode</th><th>Nama</th></tr>
          </thead>
          <tbody>
            {baris.map((p) => (
              <tr key={p._id}>
                <td><b>{p.kode}</b></td>
                <td>{p.nama}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading && <p className="kosong">Memuat…</p>}
      </div>
    </section>
  );
}