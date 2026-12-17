import express from 'express';
import {
  getProducts,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/productController.js';
import { protect, isAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/').get(getProducts).post(protect, isAdmin, createProduct);

// GET looks a product up by slug (storefront URLs) 
// PUT/DELETE use its _id (admin)
router.get('/:slug', getProductBySlug);
router.route('/:id').put(protect, isAdmin, updateProduct).delete(protect, isAdmin, deleteProduct);

export default router;
