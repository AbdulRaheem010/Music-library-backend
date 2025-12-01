const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    if (file.fieldname === 'audio') cb(null, 'uploads/audio');
    else if (file.fieldname === 'cover') cb(null, 'uploads/covers');
    else cb(null, 'uploads/other');
  },
  filename: function(req, file, cb) {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  if (file.fieldname === 'audio') {
    const allowed = ['audio/mpeg','audio/mp3','audio/wav','audio/ogg','audio/x-wav','application/octet-stream'];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Only MP3/WAV/OGG audio files allowed'), false);
  } else if (file.fieldname === 'cover') {
    const allowed = ['image/jpeg','image/png','image/jpg','image/webp'];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Only image files allowed for cover'), false);
  } else cb(null, true);
};

module.exports = multer({ storage, fileFilter, limits: { fileSize: 50 * 1024 * 1024 } });