const { Readable } = require('stream');
const cloudinary = require('../config/cloudinary');

const uploadFile = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file provided' });

    const { mimetype } = req.file;
    const isImage = mimetype.startsWith('image/');
    const isPDF = mimetype === 'application/pdf';

    const resourceType = isImage || isPDF ? 'image' : 'video';
    const folder = isImage ? 'lms/images' : isPDF ? 'lms/pdfs' : 'lms/videos';
    const fileType = isImage ? 'image' : isPDF ? 'pdf' : 'video';

    const uploadResult = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        { resource_type: resourceType, folder },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      const readable = new Readable();
      readable.push(req.file.buffer);
      readable.push(null);
      readable.pipe(uploadStream);
    });

    res.json({
      url: uploadResult.secure_url,
      fileType,
      duration: Math.round(uploadResult.duration || 0),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { uploadFile };
