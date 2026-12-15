const mongoose = require('mongoose');

const categoriesSchema = new mongoose.Schema({
  kode: { type: String, required: [true, 'kode wajib diisi'], unique: true, trim: true, uppercase: true },
  nama: { type: String, required: [true, 'nama wajib diisi'], trim: true },
  deskripsi: { type: String, trim: true },
});

module.exports = mongoose.model('Category', categoriesSchema);