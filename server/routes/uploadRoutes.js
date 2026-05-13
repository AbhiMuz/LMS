const express = require('express');
const router = express.Router();
const { uploadFile } = require('../controllers/uploadController');
const { verifyToken } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.post('/', verifyToken, upload.single('file'), uploadFile);

module.exports = router;
