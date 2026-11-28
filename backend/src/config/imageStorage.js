import mongoose from 'mongoose';
import multer from 'multer';

const { GridFSBucket } = mongoose.mongo;

const BUCKET_NAME = 'product_images';
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

export function getProductImagesBucket() {
  if (mongoose.connection.readyState !== 1 || !mongoose.connection.db) {
    throw new Error('MongoDB no está conectada');
  }

  return new GridFSBucket(mongoose.connection.db, { bucketName: BUCKET_NAME });
}

const storage = {
  _handleFile(req, file, cb) {
    let uploadStream;

    try {
      uploadStream = getProductImagesBucket().openUploadStream(
        file.originalname,
        {
          contentType: file.mimetype,
          metadata: {
            uploadedBy: req.usuario?.id ?? req.user?.id ?? null,
          },
        }
      );
    } catch (error) {
      cb(error);
      return;
    }

    file.gridfsId = uploadStream.id;

    let finished = false;
    const done = (error, info) => {
      if (finished) {
        return;
      }
      finished = true;
      cb(error, info);
    };

    uploadStream.on('error', done);
    file.stream.on('error', done);
    uploadStream.on('finish', () => {
      done(null, {
        id: uploadStream.id.toString(),
        filename: file.originalname,
        contentType: file.mimetype,
      });
    });

    file.stream.pipe(uploadStream);
  },
  _removeFile(req, file, cb) {
    if (!file.gridfsId) {
      cb(null);
      return;
    }

    getProductImagesBucket()
      .delete(file.gridfsId)
      .then(() => cb(null))
      .catch(cb);
  },
};

export const uploadProductImage = multer({
  storage,
  limits: { fileSize: MAX_IMAGE_SIZE },
  fileFilter(req, file, cb) {
    if (!ACCEPTED_MIME_TYPES.has(file.mimetype)) {
      cb(new Error('El archivo debe ser JPG, PNG, WebP o GIF.'));
      return;
    }

    cb(null, true);
  },
}).single('imagen');
