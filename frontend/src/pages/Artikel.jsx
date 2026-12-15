import { useRef, useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router';
import { api, qs } from '../api.js';
import { useApi } from '../useApi.js';
import ErrorBox from '../components/ErrorBox.jsx';
import Pagination from '../components/Pagination.jsx';

const SORT = [
  { value: '-createdAt', label: 'Terbaru' },
  { value: 'createdAt', label: 'Terlama' },
  { value: 'judul', label: 'Judul A–Z' },
  { value: '-judul', label: 'Judul Z–A' },
];

const FORM_KOSONG = {
  judul: '',
  isi: '',
  namaPenulis: '',
  pekerjaan: '',
  categoriesId: '',
};

export default function Artikel() {
  const { user } = useOutletContext();
  const [params, setParams] = useSearchParams();
  const q = {
    page: params.get('page') || '1',
    limit: params.get('limit') || '10',
    sort: params.get('sort') || '-createdAt',
    categories: params.get('categories') || '',
  };
  const [form, setForm] = useState(FORM_KOSONG);
  const [editing, setEditing] = useState(null);
  const [formError, setFormError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formVisible, setFormVisible] = useState(false);
  const [detail, setDetail] = useState(null);
  const detailRequest = useRef(0);

  const { data, error, loading, reload } = useApi(`/articles${qs(q)}`);
  const { data: daftarKategori } = useApi('/categories');
  const baris = data?.data ?? [];
  const bolehEdit = (artikel) => user?.role === 'admin'
    || String(artikel.author?._id || artikel.author) === String(user?.id);
  const tampilkanAksi = user && (user.role === 'admin' || baris.some(bolehEdit));

  const setQ = (perubahan) => {
    const baru = { ...q, ...perubahan };
    if (!('page' in perubahan)) baru.page = '1';
    setParams(Object.fromEntries(Object.entries(baru).filter(([, value]) => value !== '')));
  };

  const mulaiEdit = (artikel) => {
    setEditing(artikel);
    setForm({
      judul: artikel.judul || '',
      isi: artikel.isi || '',
      namaPenulis: artikel.bioPenulis?.nama || '',
      pekerjaan: artikel.bioPenulis?.pekerjaan || '',
      categoriesId: artikel.categoriesId?._id || artikel.categoriesId || '',
    });
    setFormError(null);
    setFormVisible(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const batalEdit = () => {
    setEditing(null);
    setForm(FORM_KOSONG);
    setFormError(null);
    setFormVisible(false);
  };

  const simpan = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFormError(null);
    const body = {
      judul: form.judul.trim(),
      isi: form.isi.trim(),
      bioPenulis: {
        nama: form.namaPenulis.trim(),
        pekerjaan: form.pekerjaan.trim(),
      },
      categoriesId: form.categoriesId || undefined,
    };
    try {
      await api(editing ? `/articles/${editing._id}` : '/articles', {
        method: editing ? 'PUT' : 'POST',
        body,
      });
      batalEdit();
      reload();
    } catch (requestError) {
      setFormError(requestError);
    } finally {
      setSaving(false);
    }
  };

  const hapus = async (artikel) => {
    if (!window.confirm(`Hapus artikel “${artikel.judul}”?`)) return;
    try {
      await api(`/articles/${artikel._id}`, { method: 'DELETE' });
      reload();
    } catch (requestError) {
      setFormError(requestError);
    }
  };

  const bukaDetail = async (artikel) => {
    const requestId = ++detailRequest.current;
    setDetail({ loading: true, article: null, error: null });
    try {
      const fullArticle = await api(`/articles/${artikel._id}`);
      if (requestId === detailRequest.current) {
        setDetail({ loading: false, article: fullArticle, error: null });
      }
    } catch (requestError) {
      if (requestId === detailRequest.current) {
        setDetail({ loading: false, article: null, error: requestError });
      }
    }
  };

  const tutupDetail = () => {
    detailRequest.current += 1;
    setDetail(null);
  };

  return (
    <section>
      <div className="judul-halaman">
        <div>
          <p className="eyebrow">RUANG BACA</p>
          <h1>Artikel</h1>
          <p className="redup">Temukan dan kelola artikel pilihan.</p>
        </div>
        {user ? (
          <button
            className="btn utama"
            onClick={() => {
              if (formVisible && !editing) batalEdit();
              else { setEditing(null); setForm(FORM_KOSONG); setFormError(null); setFormVisible(true); }
            }}
          >
            {formVisible && !editing ? 'Tutup formulir' : '+ Tulis artikel'}
          </button>
        ) : (
          <p className="redup">Masuk untuk menulis artikel.</p>
        )}
      </div>

      {formVisible && user && (
        <form className="kartu editor" onSubmit={simpan}>
          <h2>{editing ? 'Ubah artikel' : 'Artikel baru'}</h2>
          <ErrorBox error={formError} />
          <div className="form-grid">
            <label className="field">
              <span>Judul</span>
              <input required value={form.judul} onChange={(e) => setForm({ ...form, judul: e.target.value })} />
            </label>
            <label className="field field-penuh">
              <span>Isi artikel</span>
              <textarea required rows="8" value={form.isi} onChange={(e) => setForm({ ...form, isi: e.target.value })} />
            </label>
            <label className="field">
              <span>Nama penulis</span>
              <input value={form.namaPenulis} onChange={(e) => setForm({ ...form, namaPenulis: e.target.value })} />
            </label>
            <label className="field">
              <span>Pekerjaan penulis</span>
              <input value={form.pekerjaan} onChange={(e) => setForm({ ...form, pekerjaan: e.target.value })} />
            </label>
            <label className="field">
              <span>Kategori</span>
              <select value={form.categoriesId} onChange={(e) => setForm({ ...form, categoriesId: e.target.value })}>
                <option value="">Tanpa kategori</option>
                {(daftarKategori ?? []).map((kategori) => (
                  <option key={kategori._id} value={kategori._id}>{kategori.nama} ({kategori.kode})</option>
                ))}
              </select>
            </label>
          </div>
          <div className="aksi-larik">
            <button className="btn utama" disabled={saving}>{saving ? 'Menyimpan…' : 'Simpan artikel'}</button>
            <button type="button" className="btn tipis" onClick={batalEdit}>Batal</button>
          </div>
        </form>
      )}

      <div className="filter">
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
          <span>Urutkan</span>
          <select value={q.sort} onChange={(e) => setQ({ sort: e.target.value })}>
            {SORT.map((sort) => <option key={sort.value} value={sort.value}>{sort.label}</option>)}
          </select>
        </label>
        <label className="field">
          <span>Per halaman</span>
          <select value={q.limit} onChange={(e) => setQ({ limit: e.target.value })}>
            {['10', '25', '50'].map((number) => <option key={number}>{number}</option>)}
          </select>
        </label>
      </div>

      <ErrorBox error={error} />
      <div className="kartu tabel-wrap">
        <table>
          <thead>
            <tr>
              <th>No</th><th>Judul artikel</th><th>Kategori</th><th>Nama penulis</th><th>Pekerjaan penulis</th>
              {tampilkanAksi && <th>Aksi</th>}
            </tr>
          </thead>
          <tbody>
            {baris.map((artikel, index) => (
              <tr key={artikel._id}>
                <td className="mono">{((data?.page ?? 1) - 1) * (data?.limit ?? 10) + index + 1}</td>
                <td>
                  <button className="judul-artikel" onClick={() => bukaDetail(artikel)}>{artikel.judul}</button>
                </td>
                <td>
                  {artikel.categoriesId
                    ? artikel.categoriesId.nama
                    : '—'}
                </td>
                <td>{artikel.bioPenulis?.nama || '—'}</td>
                <td>{artikel.bioPenulis?.pekerjaan || '—'}</td>
                {tampilkanAksi && (
                  <td className="nowrap">
                    {bolehEdit(artikel) && (
                      <button className="btn tipis kecil" onClick={() => mulaiEdit(artikel)}>Ubah</button>
                    )}
                    {user.role === 'admin' && (
                      <>
                        {bolehEdit(artikel) && ' '}
                        <button className="btn bahaya kecil" onClick={() => hapus(artikel)}>Hapus</button>
                      </>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {loading && <p className="kosong">Memuat artikel…</p>}
        {!loading && !error && baris.length === 0 && <p className="kosong">Belum ada artikel yang cocok.</p>}
      </div>
      {data && (
        <Pagination
          page={data.page}
          totalPages={data.totalPages}
          total={data.total}
          onChange={(page) => setQ({ page: String(page) })}
        />
      )}
      {detail && (
        <div className="detail-overlay" onMouseDown={(event) => {
          if (event.target === event.currentTarget) tutupDetail();
        }}>
          <article className="detail-panel" role="dialog" aria-modal="true" aria-label="Detail artikel">
            <div className="detail-header">
              <div>
                <p className="eyebrow">DETAIL ARTIKEL</p>
                {detail.article && <h2 id="detail-judul">{detail.article.judul}</h2>}
              </div>
              <button className="btn tipis kecil" onClick={tutupDetail} aria-label="Tutup detail">Tutup</button>
            </div>
            {detail.loading && <p className="kosong">Memuat detail artikel…</p>}
            <ErrorBox error={detail.error} />
            {detail.article && (
              <>
                <div className="detail-meta">
                  <span>Penulis: <b>{detail.article.bioPenulis?.nama || '—'}</b></span>
                  <span>Pekerjaan: <b>{detail.article.bioPenulis?.pekerjaan || '—'}</b></span>
                  <span>Kategori: <b>{detail.article.categoriesId?.nama || '—'}</b></span>
                  <span>ID artikel: <b>{detail.article.articlesId}</b></span>
                  <span>
                    Diterbitkan: <b>{detail.article.createdAt
                      ? new Date(detail.article.createdAt).toLocaleDateString('id-ID', { dateStyle: 'long' })
                      : '—'}</b>
                  </span>
                </div>
                <section className="detail-isi">
                  <h3>Isi artikel</h3>
                  {detail.article.isi
                    ? detail.article.isi.split(/\n{2,}/).map((paragraf, index) => <p key={index}>{paragraf}</p>)
                    : <p className="redup">Isi artikel belum tersedia. Silakan ubah artikel untuk menambahkan isinya.</p>}
                </section>
              </>
            )}
          </article>
        </div>
      )}
    </section>
  );
}
