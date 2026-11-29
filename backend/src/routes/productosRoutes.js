import express from 'express';
import {
  getProductos,
  getProductoPorId,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
  subirImagenProducto,
  obtenerImagenProducto,
} from '../controllers/productosController.js';
import { uploadProductImage } from '../config/imageStorage.js';
import { verificarToken } from '../middlewares/authMiddleware.js';
import { authorizeRoles } from '../middlewares/roleMiddleware.js';
import { ROLES } from '../constants/roles.js';

const router = express.Router();

function handleImageUpload(req, res, next) {
  uploadProductImage(req, res, (error) => {
    if (!error) {
      next();
      return;
    }

    const mensaje =
      error.code === 'LIMIT_FILE_SIZE'
        ? 'La imagen no puede superar los 5 MB.'
        : error.message || 'No se pudo subir la imagen.';

    res.status(400).json({ mensaje });
  });
}

router.get('/', getProductos);
router.get('/imagenes/:id', obtenerImagenProducto);
router.post(
  '/imagenes',
  verificarToken,
  authorizeRoles(ROLES.ADMIN),
  handleImageUpload,
  subirImagenProducto
);
router.get('/:id', getProductoPorId);
router.post('/', verificarToken, authorizeRoles(ROLES.ADMIN), crearProducto);
router.put(
  '/:id',
  verificarToken,
  authorizeRoles(ROLES.ADMIN),
  actualizarProducto
);
router.patch(
  '/:id',
  verificarToken,
  authorizeRoles(ROLES.ADMIN),
  actualizarProducto
);
router.delete(
  '/:id',
  verificarToken,
  authorizeRoles(ROLES.ADMIN),
  eliminarProducto
);

export default router;
