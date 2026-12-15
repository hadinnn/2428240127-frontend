// seed.js
// Mengisi basis data dengan 3 kategori dan 25 artikel. Aman dijalankan berulang:
// data lama dihapus dulu.
require('dotenv').config({ quiet: true });
const mongoose = require('mongoose');
const categories = require('./models/categoriesModel');
const Article = require('./models/articlesModel');
const daftarKategori = [
  { kode: 'KE', nama: 'Kesehatan', deskripsi: 'Informasi dan tips seputar kesehatan tubuh, pikiran, dan kebiasaan hidup sehat.' },
  { kode: 'ED', nama: 'Edukasi', deskripsi: 'Materi pembelajaran, wawasan, dan panduan untuk menambah pengetahuan.' },
  { kode: 'EN', nama: 'Entertainment', deskripsi: 'Berita dan ulasan ringan tentang hiburan, film, musik, dan budaya populer.' },
  { kode: 'TE', nama: 'Teknologi', deskripsi: 'Perkembangan teknologi, perangkat digital, aplikasi, dan inovasi.' },
  { kode: 'GL', nama: 'Gaya Hidup', deskripsi: 'Inspirasi rutinitas, pengembangan diri, dan keseimbangan kehidupan sehari-hari.' },
  { kode: 'KU', nama: 'Keuangan', deskripsi: 'Tips mengatur anggaran, menabung, berbelanja, dan merencanakan keuangan.' },
  { kode: 'KL', nama: 'Kuliner', deskripsi: 'Resep, rekomendasi makanan, serta cerita tentang cita rasa dan tradisi kuliner.' },
  { kode: 'WS', nama: 'Wisata', deskripsi: 'Rekomendasi destinasi, perjalanan, dan panduan menjelajahi tempat baru.' },
  { kode: 'OR', nama: 'Olahraga', deskripsi: 'Aktivitas fisik, cabang olahraga, latihan, dan kebugaran.' },
  { kode: 'LG', nama: 'Lingkungan', deskripsi: 'Kepedulian terhadap alam, pengurangan sampah, dan gaya hidup berkelanjutan.' },
  { kode: 'BS', nama: 'Bisnis', deskripsi: 'Ide usaha, kewirausahaan, pemasaran, dan pengelolaan bisnis.' },
  { kode: 'SB', nama: 'Seni dan Budaya', deskripsi: 'Karya seni, tradisi, sejarah, dan kekayaan budaya Nusantara.' },
];

const judul = [
  'Manfaat Jalan Kaki',
  'Tips Tidur Berkualitas',
  'Pentingnya Sarapan',
  'Cara Mengelola Stres',
  'Pola Makan Seimbang',
  'Olahraga untuk Pemula',
  'Menjaga Kesehatan Mata',
  'Tips Belajar Efektif',
  'Membaca untuk Menambah Wawasan',
  'Cara Mengatur Waktu',
  'Belajar Bahasa Asing',
  'Pentingnya Menabung',
  'Tips Mengelola Uang',
  'Memulai Usaha Kecil',
  'Belanja Bijak di Internet',
  'Menjaga Kebersihan Rumah',
  'Mengurangi Sampah Plastik',
  'Merawat Tanaman Hias',
  'Wisata Alam di Indonesia',
  'Tips Memilih Destinasi Liburan',
  'Mengenal Kuliner Nusantara',
  'Sejarah Kopi di Indonesia',
  'Teknologi dalam Kehidupan',
  'Manfaat Membaca Buku',
  'Cara Menjaga Produktivitas',
];
const pekerjaan = ['Dokter', 'Guru', 'Perawat', 'Pengacara'];
const namaPenulis = [
  'Andi Pratama',
  'Budi Santoso',
  'Citra Lestari',
  'Dewi Anggraini',
  'Eko Saputra',
];

function kontenDummy(judulArtikel) {
  const topik = judulArtikel.toLowerCase();
  return `Ini adalah isi artikel dummy tentang ${topik}.\n\nMulailah dengan memahami kebutuhan dan menentukan tujuan yang realistis. Setelah itu, lakukan langkah sederhana secara bertahap dan pilih cara yang paling sesuai untuk diterapkan sehari-hari.\n\nEvaluasi hasilnya secara berkala. Pertahankan kebiasaan yang bermanfaat dan sesuaikan langkah berikutnya sesuai kebutuhan.`;
}

async function main() {
  await mongoose.connect(process.env.MONGODB_URI);

  if (process.argv.includes('--kategori-dummy')) {
    let ditambahkan = 0;
    let dilengkapi = 0;

    for (const kategori of daftarKategori) {
      const tersimpan = await categories.findOne({ kode: kategori.kode });
      if (!tersimpan) {
        await categories.create(kategori);
        ditambahkan += 1;
      } else if (!tersimpan.deskripsi?.trim()) {
        const hasil = await categories.updateOne(
          {
            _id: tersimpan._id,
            $or: [
              { deskripsi: { $exists: false } },
              { deskripsi: null },
              { deskripsi: /^\s*$/ },
            ],
          },
          { $set: { deskripsi: kategori.deskripsi } },
          { runValidators: true }
        );
        dilengkapi += hasil.modifiedCount;
      }
    }

    console.log(`${ditambahkan} kategori ditambahkan, ${dilengkapi} deskripsi kategori dilengkapi.`);
    await mongoose.disconnect();
    return;
  }

  if (process.argv.includes('--isi-dummy')) {
    const belumLengkap = await Article.find({
      $or: [{ isi: { $exists: false } }, { isi: null }, { isi: /^\s*$/ }],
    }).select('_id judul isi').lean();
    let diperbarui = 0;

    for (const artikel of belumLengkap) {
      const hasil = await Article.updateOne(
        {
          _id: artikel._id,
          $or: [{ isi: { $exists: false } }, { isi: null }, { isi: /^\s*$/ }],
        },
        { $set: { isi: kontenDummy(artikel.judul) } },
        { runValidators: true }
      );
      diperbarui += hasil.modifiedCount;
    }

    console.log(`Konten dummy ditambahkan ke ${diperbarui} artikel yang masih kosong.`);
    await mongoose.disconnect();
    return;
  }

  await Article.deleteMany({});
  await categories.deleteMany({});

  const category = await categories.insertMany(daftarKategori);

  const articleData = judul.map((judul, i) => ({
    judul,
    articlesId: String(2301001 + i),
    isi: kontenDummy(judul),
    bioPenulis: {
      nama: namaPenulis[i % namaPenulis.length],
      pekerjaan: pekerjaan[i % pekerjaan.length],
    },
    categoriesId: category[i % category.length]._id,
  }));
  await Article.insertMany(articleData);

  console.log(`Seed selesai: ${category.length} kategori, ${articleData.length} artikel`);
  await mongoose.disconnect();
}

main().catch((err) => { console.error(err.message); process.exit(1); });