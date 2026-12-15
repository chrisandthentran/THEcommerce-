import mongoose from 'mongoose';
import slugify from '../utils/slugify.js';

const isNonNegativeInteger = {
  validator: Number.isInteger,
  message: '{PATH} must be a whole number',
};

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [120, 'Name cannot exceed 120 characters'],
    },
    slug: {
      type: String,
      required: [true, 'Slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        'Slug may only contain lowercase letters, numbers and hyphens',
      ],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [5000, 'Description cannot exceed 5000 characters'],
      default: '',
    },
    // Stored in cents to avoid floating-point rounding errors ($19.99 -> 1999)
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
      validate: isNonNegativeInteger,
    },
    stock: {
      type: Number,
      min: [0, 'Stock cannot be negative'],
      default: 0,
      validate: isNonNegativeInteger,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
      index: true,
    },
    images: {
      type: [
        {
          type: String,
          trim: true,
          match: [/^https?:\/\/\S+$/, 'Each image must be a valid http(s) URL'],
        },
      ],
      default: [],
    },
    tags: {
      type: [{ type: String, trim: true, lowercase: true }],
      default: [],
      index: true,
    },
  },
  { timestamps: true },
);

// Full-text search for the storefront search bar (?q=). 
// Each collection can only have one text index
productSchema.index(
  { name: 'text', description: 'text', tags: 'text' },
  { name: 'product_text_search', weights: { name: 10, tags: 5, description: 1 } },
);

// Generate the slug from the name when one isn't provided
productSchema.pre('validate', function (next) {
  if (!this.slug && this.name) this.slug = slugify(this.name);
  next();
});

const Product = mongoose.model('Product', productSchema);
export default Product;
