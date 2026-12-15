const mongoose = require('mongoose');

const articleCounterSchema = new mongoose.Schema({
  _id: String,
  seq: { type: Number, required: true },
}, { versionKey: false, collection: 'counters' });

module.exports = mongoose.model('ArticleCounter', articleCounterSchema);
