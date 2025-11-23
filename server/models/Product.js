import mongoose from 'mongoose';

const ProductSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide product name'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Please provide product description'],
    },
    price: {
      type: Number,
      required: [true, 'Please provide product price'],
      default: 0,
    },
    // --- NEW: Array of strings for multiple images ---
    imageUrls: {
      type: [String], 
      default: [] 
    },
    // Keep this for backward compatibility if needed
    imageUrl: {
      type: String
    },
    category: {
      type: String,
      required: [true, 'Please provide product category'],
      trim: true,
    },
    stock: {
      type: Number,
      required: [true, 'Please provide stock quantity'],
      default: 0,
    },
    discountedPrice: {
        type: Number,
        default: function() {
            return this.price; // Default to regular price
        }
    }
  },
  {
    timestamps: true,
  }
);

export default mongoose.model('Product', ProductSchema); // <--- FIXED EXPORT