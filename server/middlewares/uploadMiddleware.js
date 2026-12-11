import multer from 'multer';

// Memory storage keeps file buffers in memory for direct parsing
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowedMIMETypes = [
    'application/pdf',
    'image/png',
    'image/jpeg',
    'image/jpg',
  ];

  if (allowedMIMETypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error('Invalid file type. Only PDF, PNG, and JPEG files are allowed.'),
      false
    );
  }
};

export const uploadSingleFile = multer({
  storage,
  fileFilter,
  limits: {
    files: 1,
    fields: 10,
    parts: 11,
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
}).single('file');