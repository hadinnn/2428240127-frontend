const categories = require('../models/categoriesModel');
const articles = require('../models/articlesModel');
const { errorHttp } = require('../middlewares/errorHandler');

exports.create = async (req, res) => {
    const { kode, nama, deskripsi } = req.body;
    const category = await categories.create({ kode, nama, deskripsi });
    res.status(201).json(category);
};

exports.getAll = async (req, res) => {
  res.json(await categories.find());
};

exports.update = async (req, res) => {
  const { kode, nama, deskripsi } = req.body;
  const category = await categories.findByIdAndUpdate(
    req.params.id,
    { kode, nama, deskripsi },
    { returnDocument: 'after', runValidators: true }
  );
  if (!category) throw errorHttp(404, 'Kategori tidak ditemukan');
  res.json(category);
};

exports.remove = async (req, res) => {
  const category = await categories.findById(req.params.id);
  if (!category) throw errorHttp(404, 'Kategori tidak ditemukan');

  if (await articles.exists({ categoriesId: category._id })) {
    throw errorHttp(409, 'Kategori masih digunakan oleh artikel');
  }

  await category.deleteOne();
  res.status(204).send();
};