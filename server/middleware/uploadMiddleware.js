const multer = require('multer');

const ALLOWED_MIME_TYPES = [
  'video/mp4', 'video/webm',
  'application/pdf',
  'image/jpeg', 'image/png', 'image/webp', 'image/gif',
];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 500 * 1024 * 1024 }, // 500 MB
  fileFilter: (req, file, cb) => {
    if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only MP4, WebM, and PDF files are allowed'));
    }
  },
});

module.exports = upload;
