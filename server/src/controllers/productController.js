import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import asyncHandler from '../utils/asyncHandler.js';
import pick from '../utils/pick.js';

const EDITABLE_FIELDS = [
  'name',
  'slug',
  'description',
  'price',
  'stock',
  'category',
  'images',
  'tags',
];

const DEFAULT_LIMIT = 12;
const MAX_LIMIT = 50;

// Whitelisted ?sort values -> MongoDB sort specs. _id is the tie-breaker so
// pages stay stable when many products share a price or name.
const SORTS = {
  newest: { createdAt: -1, _id: -1 },
  oldest: { createdAt: 1, _id: 1 },
  price_asc: { price: 1, _id: 1 },
  price_desc: { price: -1, _id: -1 },
  name_asc: { name: 1, _id: 1 },
  name_desc: { name: -1, _id: -1 },
  relevance: { score: { $meta: 'textScore' }, _id: 1 }, // only valid with ?q
};

const CATEGORY_FIELDS = 'name slug';

// Reject ?x=a&x=b and ?x[$ne]=... (Express parses those into arrays/objects)
const queryString = (req, key, res) => {
  const value = req.query[key];
  if (value === undefined || value === '') return undefined;
  if (typeof value !== 'string') {
    res.status(400);
    throw new Error(`Query parameter "${key}" must be a single value`);
  }
  return value.trim();
};

const queryInt = (req, key, res, { min = 0 } = {}) => {
  const raw = queryString(req, key, res);
  if (raw === undefined) return undefined;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < min) {
    res.status(400);
    throw new Error(`Query parameter "${key}" must be a whole number of at least ${min}`);
  }
  return value;
};

// Accepts a category's slug or its _id
const findCategory = (value) =>
  mongoose.isValidObjectId(value)
    ? Category.findOne({ $or: [{ _id: value }, { slug: value }] })
    : Category.findOne({ slug: value.toLowerCase() });

const assertCategoryExists = async (id, res) => {
  if (id === undefined) return;
  if (!mongoose.isValidObjectId(id) || !(await Category.exists({ _id: id }))) {
    res.status(400);
    throw new Error(`Category not found: ${id}`);
  }
};

const findProductOr404 = async (id, res) => {
  if (!mongoose.isValidObjectId(id)) {
    res.status(400);
    throw new Error(`Invalid product id: ${id}`);
  }
  const product = await Product.findById(id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  return product;
};

// @desc   List products with filters, search, sorting and pagination
// @route  GET /api/products?page&limit&category&q&sort&minPrice&maxPrice
// @access Public

// sort: newest (default) | oldest | price_asc | price_desc | name_asc | name_desc | relevance
// relevance is the default when q is given, and only allowed with q.
export const getProducts = asyncHandler(async (req, res) => {
  const page = queryInt(req, 'page', res, { min: 1 }) ?? 1;
  const limit = Math.min(queryInt(req, 'limit', res, { min: 1 }) ?? DEFAULT_LIMIT, MAX_LIMIT);
  const q = queryString(req, 'q', res);
  const categoryParam = queryString(req, 'category', res);
  const minPrice = queryInt(req, 'minPrice', res); // stored in 
  const maxPrice = queryInt(req, 'maxPrice', res); // cents
  const sortKey = queryString(req, 'sort', res) ?? (q ? 'relevance' : 'newest');

  if (!SORTS[sortKey]) {
    res.status(400);
    throw new Error(`Invalid sort "${sortKey}". Use one of: ${Object.keys(SORTS).join(', ')}`);
  }
  if (sortKey === 'relevance' && !q) {
    res.status(400);
    throw new Error('sort=relevance requires a search term (q)');
  }
  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    res.status(400);
    throw new Error('minPrice cannot be greater than maxPrice');
  }

  const filter = {};

  if (categoryParam) {
    const category = await findCategory(categoryParam);
    // if unknown category: an empty page rather than an error (ex: any filter with no matches)
    if (!category) {
      return res.json({ products: [], page, pages: 0, total: 0, limit });
    }
    filter.category = category._id;
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined) filter.price.$gte = minPrice;
    if (maxPrice !== undefined) filter.price.$lte = maxPrice;
  }

  if (q) filter.$text = { $search: q };

  const projection = q ? { score: { $meta: 'textScore' } } : {};

  const [products, total] = await Promise.all([
    Product.find(filter, projection)
      .sort(SORTS[sortKey])
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('category', CATEGORY_FIELDS),
    Product.countDocuments(filter),
  ]);

  res.json({ products, page, pages: Math.ceil(total / limit), total, limit });
});

// @desc   Get one product by its slug
// @route  GET /api/products/:slug
// @access Public
export const getProductBySlug = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug.toLowerCase() }).populate(
    'category',
    CATEGORY_FIELDS,
  );
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  res.json(product);
});

// @desc   Create a product
// @route  POST /api/products
// @access Private/Admin
export const createProduct = asyncHandler(async (req, res) => {
  const data = pick(req.body, EDITABLE_FIELDS);
  await assertCategoryExists(data.category, res);
  const product = await Product.create(data);
  await product.populate('category', CATEGORY_FIELDS);
  res.status(201).json(product);
});

// @desc   Update a product. Only the fields sent are changed. The slug only
//         changes if one is sent, so renaming doesn't break existing links.
// @route  PUT /api/products/:id
// @access Private/Admin
export const updateProduct = asyncHandler(async (req, res) => {
  const product = await findProductOr404(req.params.id, res);
  const data = pick(req.body, EDITABLE_FIELDS);
  await assertCategoryExists(data.category, res);
  product.set(data);
  await product.save();
  await product.populate('category', CATEGORY_FIELDS);
  res.json(product);
});

// @desc   Delete a product
// @route  DELETE /api/products/:id
// @access Private/Admin
export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await findProductOr404(req.params.id, res);
  await product.deleteOne();
  res.json({ message: 'Product deleted', _id: product._id });
});
