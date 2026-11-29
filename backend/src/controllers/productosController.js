import mongoose from 'mongoose';
import { getProductImagesBucket } from '../config/imageStorage.js';
import Product from '../models/Product.js';

export async function getProductos(req, res) {
  try {
    const productos = await Product.find().sort({ createdAt: 1, _id: 1 });
    return res.status(200).json(productos);
  } catch (error) {
    console.error('Error al obtener los productos:', error.message);
    return res.status(500).json({ mensaje: 'Error al obtener los productos' });
  }
}

export async function getProductoPorId(req, res) {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ mensaje: 'ID de producto inválido' });
  }

  try {
    const producto = await Product.findById(id);

    if (!producto) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' });
    }

    return res.status(200).json(producto);
  } catch (error) {
    console.error('Error al obtener el producto:', error.message);
    return res.status(500).json({ mensaje: 'Error al obtener el producto' });
  }
}
export async function crearProducto(req, res) {
  const {
    nombre,
    descripcion,
    sku,
    categoria,
    medidas,
    precio,
    stock,
    imagenUrl,
    detallesFabricacion,
    destacado,
  } = req.body ?? {};
  const usuario = req.usuario ?? req.user;

  try {
    const producto = await Product.create({
      nombre,
      descripcion,
      sku,
      categoria,
      medidas,
      precio,
      stock,
      imagenUrl,
      detallesFabricacion,
      destacado,
      creadoPor: usuario?.id,
    });

    return res.status(201).json(producto);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        mensaje: 'Datos de producto inválidos',
        errores: Object.values(error.errors).map((e) => e.message),
      });
    }

    console.error('Error al crear el producto:', error.message);
    return res.status(500).json({ mensaje: 'Error al crear el producto' });
  }
}

export async function actualizarProducto(req, res) {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ mensaje: 'ID de producto inválido' });
  }

  const usuario = req.usuario ?? req.user;
  const cambios = { ...(req.body ?? {}) };

  delete cambios.creadoPor;
  delete cambios.actualizadoPor;

  if (usuario?.id) {
    cambios.actualizadoPor = usuario.id;
  }

  try {
    const productoActualizado = await Product.findByIdAndUpdate(id, cambios, {
      returnDocument: 'after',
      runValidators: true,
    });

    if (!productoActualizado) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' });
    }

    return res.status(200).json(productoActualizado);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        mensaje: 'Datos de producto inválidos',
        errores: Object.values(error.errors).map((e) => e.message),
      });
    }

    console.error('Error al actualizar el producto:', error.message);
    return res.status(500).json({ mensaje: 'Error al actualizar el producto' });
  }
}

export function subirImagenProducto(req, res) {
  if (!req.file) {
    return res.status(400).json({ mensaje: 'No se recibió ninguna imagen.' });
  }

  const url = `/api/productos/imagenes/${req.file.id}`;

  return res.status(201).json({
    id: req.file.id,
    url,
    imagenUrl: url,
    filename: req.file.filename,
    contentType: req.file.contentType,
  });
}

export async function obtenerImagenProducto(req, res) {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ mensaje: 'ID de imagen inválido' });
  }

  try {
    const bucket = getProductImagesBucket();
    const objectId = new mongoose.Types.ObjectId(id);
    const file = await bucket.find({ _id: objectId }).next();

    if (!file) {
      return res.status(404).json({ mensaje: 'Imagen no encontrada' });
    }

    res.set('Content-Type', file.contentType || 'application/octet-stream');
    res.set('Cache-Control', 'public, max-age=31536000, immutable');

    if (file.length) {
      res.set('Content-Length', String(file.length));
    }

    const downloadStream = bucket.openDownloadStream(objectId);
    downloadStream.on('error', (error) => {
      if (!res.headersSent) {
        res.status(500).json({ mensaje: 'Error al servir la imagen' });
        return;
      }
      res.destroy(error);
    });
    downloadStream.pipe(res);
  } catch (error) {
    console.error('Error al obtener la imagen:', error.message);
    return res.status(500).json({ mensaje: 'Error al obtener la imagen' });
  }
}

export async function eliminarProducto(req, res) {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ mensaje: 'ID de producto inválido' });
  }

  try {
    const productoEliminado = await Product.findByIdAndDelete(id);

    if (!productoEliminado) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' });
    }

    return res
      .status(200)
      .json({ mensaje: 'Producto eliminado correctamente' });
  } catch (error) {
    console.error('Error al eliminar el producto:', error.message);
    return res.status(500).json({ mensaje: 'Error al eliminar el producto' });
  }
}
