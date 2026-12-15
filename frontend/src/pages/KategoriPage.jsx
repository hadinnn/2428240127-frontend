import { useState } from 'react';
import { useOutletContext } from 'react-router';
import { api } from '../api.js';
import { useApi } from '../useApi.js';
import ErrorBox from '../components/ErrorBox.jsx';

const KOSONG = { kode: '', nama: '', deskripsi: '' };

export default function KategoriPage() {
  const { user } = useOutletContext();
  const { data, error, loading, reload } = useApi('/categories');
  const [form, setForm] = useState(KOSONG);
  const [editing, setEditing] = useState(null);
  const [visible, setVisible] = useState(false);
  const [formError, setFormError] = useState(null);
  const [saving, setSaving] = useState(false);
  const baris = data ?? [];

  const reset = () => {
    setForm(KOSONG);
    setEditing(null);
    setVisible(false);
    setFormError(null);
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      await api(editing ? `/categories/${editing._id}` : '/categories', {
        method: editing ? 'PUT' : 'POST',
        body: {
          kode: form.kode.trim(),
          nama: form.nama.trim(),
          deskripsi: form.deskripsi.trim(),
        },
      });
      reset();
      reload();
    } catch (requestError) {
      setFormError(requestError);
    } finally {
      setSaving(false);
    }
  };

  const edit = (category) => {
    setEditing(category);
    setForm({ kode: category.kode, nama: category.nama, deskripsi: category.deskripsi || '' });
    setFormError(null);
    setVisible(true);
  };

  const remove = async (category) => {
    if (!window.confirm(`Hapus kategori “${category.nama}”?`)) return;
    setFormError(null);
    try {
      await api(`/categories/${category._id}`, { method: 'DELETE' });
      reload();
    } catch (requestError) {
      setFormError(requestError);
    }
  };

  return (
    <section>
      <div className="judul-halaman">
        <div>
          <p className="eyebrow">PENGELOMPOKAN</p>
          <h1>Kategori</h1>
          <p className="redup">Jelajahi topik artikel yang tersedia.</p>
        </div>
        {user?.role === 'admin' && (
          <button
            className="btn utama"
            onClick={() => {
              if (visible && !editing) reset();
              else { setEditing(null); setForm(KOSONG); setFormError(null); setVisible(true); }
            }}
          >
            {visible && !editing ? 'Tutup formulir' : '+ Kategori baru'}
          </button>
        )}
      </div>

      {visible && user?.role === 'admin' && (
        <form className="kartu editor" onSubmit={submit}>
          <h2>{editing ? 'Ubah kategori' : 'Kategori baru'}</h2>
          <ErrorBox error={formError} />
          <div className="form-grid dua-kolom">
            <label className="field">
              <span>Kode kategori</span>
              <input required value={form.kode} onChange={(e) => setForm({ ...form, kode: e.target.value })} />
            </label>
            <label className="field">
              <span>Nama kategori</span>
              <input required value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} />
            </label>
            <label className="field field-penuh">
              <span>Deskripsi singkat</span>
              <textarea required rows="3" value={form.deskripsi} onChange={(e) => setForm({ ...form, deskripsi: e.target.value })} />
            </label>
          </div>
          <div className="aksi-larik">
            <button className="btn utama" disabled={saving}>{saving ? 'Menyimpan…' : 'Simpan kategori'}</button>
            <button type="button" className="btn tipis" onClick={reset}>Batal</button>
          </div>
        </form>
      )}

      <ErrorBox error={formError || error} />
      <div className="kartu tabel-wrap">
        <table>
          <thead>
            <tr><th>No</th><th>Nama kategori</th><th>Deskripsi singkat</th>{user?.role === 'admin' && <th>Aksi</th>}</tr>
          </thead>
          <tbody>
            {baris.map((category, index) => (
              <tr key={category._id}>
                <td className="mono">{index + 1}</td>
                <td>{category.nama}</td>
                <td>{category.deskripsi || 'Deskripsi belum tersedia.'}</td>
                {user?.role === 'admin' && (
                  <td className="nowrap">
                    <button className="btn tipis kecil" onClick={() => edit(category)}>Ubah</button>{' '}
                    <button className="btn bahaya kecil" onClick={() => remove(category)}>Hapus</button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {loading && <p className="kosong">Memuat kategori…</p>}
        {!loading && baris.length === 0 && <p className="kosong">Belum ada kategori.</p>}
      </div>
    </section>
  );
}
