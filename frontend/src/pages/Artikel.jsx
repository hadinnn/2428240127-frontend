import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { qs } from '../api.js';
import { useApi } from '../useApi.js';
import ErrorBox from '../components/ErrorBox.jsx';
import Pagination from '../components/Pagination.jsx';

const SORT = [
  { value: '-createdAt', label: 'Terbaru' },
  { value: 'createdAt', label: 'Terlama' },
  { value: 'judul', label: 'Judul A–Z' },
  { value: '-judul', label: 'Judul Z–A' },
  { value: 'articlesId', label: 'ID artikel naik' },
  { value: '-articlesId', label: 'ID artikel turun' },
];

export default function Artikel() {
  const [params, setParams] = useSearchParams();

  // Status filter disimpan di URL agar bisa dibagikan / di-refresh
  const q = {
    page: params.get('page') || '1',
    limit: params.get('limit') || '10',
    sort: params.get('sort') || '-createdAt',
    categories: params.get('categories') || '',
    pekerjaan: params.get('pekerjaan') || '',
  };
  const [pekerjaanInput, setPekerjaanInput] = useState(q.pekerjaan);
  // Sinkronkan input bila URL berubah (tombol back/forward)
  useEffect(() => setPekerjaanInput(q.pekerjaan), [q.pekerjaan]);

  const { data, error, loading } = useApi(`/articles${qs(q)}`);
  const { data: daftarKategori } = useApi('/categories');

  const setQ = (perubahan) => {
    const baru = { ...q, ...perubahan };
    // Filter berubah -> kembali ke halaman 1
    if (!('page' in perubahan)) baru.page = '1';
    setParams(Object.fromEntries(Object.entries(baru).filter(([, v]) => v !== '')));
  };

  const baris = data?.data ?? [];

  return (
    <section>
      <div className="judul-halaman">
        <h1>Artikel</h1>
      </div>

      <form
        className="filter"
        onSubmit={(e) => { e.preventDefault(); setQ({ pekerjaan: pekerjaanInput.trim() }); }}
      >
        <label className="field">
          <span>Kategori</span>
          <select value={q.categories} onChange={(e) => setQ({ categories: e.target.value })}>
            <option value="">Semua kategori</option>
            {(daftarKategori ?? []).map((kategori) => (
              <option key={kategori._id} value={kategori.kode}>{kategori.kode} — {kategori.nama}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Pekerjaan Penulis</span>
          <input
            value={pekerjaanInput}
            placeholder="mis. Dosen"
            onChange={(e) => setPekerjaanInput(e.target.value)}
            onBlur={() => pekerjaanInput.trim() !== q.pekerjaan && setQ({ pekerjaan: pekerjaanInput.trim() })}
          />
        </label>
        <label className="field">
          <span>Urutkan</span>
          <select value={q.sort} onChange={(e) => setQ({ sort: e.target.value })}>
            {SORT.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </label>
        <label className="field">
          <span>Per halaman</span>
          <select value={q.limit} onChange={(e) => setQ({ limit: e.target.value })}>
            {['10', '25', '50'].map((n) => <option key={n}>{n}</option>)}
          </select>
        </label>
      </form>

      <ErrorBox error={error} />

      <div className="kartu tabel-wrap">
        <table>
          <thead>
            <tr>
              <th>No</th>
              <th>Judul Artikel</th>
              <th>Kategori</th>
              <th>Nama Penulis</th>
            </tr>
          </thead>
          <tbody>
            {baris.map((artikel, index) => (
              <tr key={artikel._id}>
                <td className="mono">{((data?.page ?? 1) - 1) * (data?.limit ?? 10) + index + 1}</td>
                <td>{artikel.judul}</td>
                <td>
                  {artikel.categoriesId
                    ? <span className="badge" title={artikel.categoriesId.nama}>{artikel.categoriesId.kode}</span>
                    : '—'}
                </td>
                <td>{artikel.bioPenulis?.nama || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading && <p className="kosong">Memuat…</p>}
        {!loading && !error && baris.length === 0 && <p className="kosong">Tidak ada artikel yang cocok.</p>}
      </div>

      {data && (
        <Pagination
          page={data.page}
          totalPages={data.totalPages}
          total={data.total}
          onChange={(p) => setQ({ page: String(p) })}
        />
      )}
    </section>
  );
}