const express = require('express');
const router = express.Router();
const c = require('../controllers/categoriesController');
// const cekApiKey = require('../middlewares/cekApiKey');
const verifyToken = require('../middlewares/verifyToken');
const hanyaRole = require('../middlewares/hanyaRole');

router.get('/', c.getAll);
router.post('/', verifyToken, hanyaRole('admin'), c.create);
router.put('/:id', verifyToken, hanyaRole('admin'), c.update);
router.delete('/:id', verifyToken, hanyaRole('admin'), c.remove);

module.exports = router;