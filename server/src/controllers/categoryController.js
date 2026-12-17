import mongoose from 'mongoose';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import asyncHandler from '../utils/asyncHandler.js';
import pick from '../utils/pick.js';

const EDITABLE_FIELDS = ['name', 'slug', 'description'];

const findCategoryOr404 = async (id, res) => {
  if (!mongoose.isValidObjectId(id)) {
    res.status(400);
    throw new Error(`Invalid category id: ${id}`);
  }
  const category = await Category.findById(id);
  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }
  return category;
};

// @desc   List all categories, alphabetically
// @route  GET /api/categories
// @access Public
export const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort({ name: 1 });
  res.json(categories);
});

// @desc   Create a category
// @route  POST /api/categories
// @access Private/Admin
export const createCategory = asyncHandler(async (req, res) => {
  const category = await Category.create(pick(req.body, EDITABLE_FIELDS));
  res.status(201).json(category);
});

// @desc   Update a category. The slug only changes if one is sent, so
//         renaming a category doesn't break existing links.
// @route  PUT /api/categories/:id
// @access Private/Admin
export const updateCategory = asyncHandler(async (req, res) => {
  const category = await findCategoryOr404(req.params.id, res);
  category.set(pick(req.body, EDITABLE_FIELDS));
  await category.save();
  res.json(category);
});

// @desc   Delete a category. Refused while products still use it.
// @route  DELETE /api/categories/:id
// @access Private/Admin
export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await findCategoryOr404(req.params.id, res);

  const productCount = await Product.countDocuments({ category: category._id });
  if (productCount > 0) {
    res.status(409);
    throw new Error(`Category is used by ${productCount} product(s); move or delete them first`);
  }

  await category.deleteOne();
  res.json({ message: 'Category deleted', _id: category._id });
});
