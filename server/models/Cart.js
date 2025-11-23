import mongoose from 'mongoose';
const Schema = mongoose.Schema;

// This schema defines what a single item in the cart looks like
const CartItemSchema = new Schema({
  product: {
    type: Schema.Types.ObjectId,
    ref: 'Product', // Links to the Product model
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: [1, 'Quantity cannot be less than 1'],
    default: 1,
  },
  price: {
    type: Number,
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  imageUrl: {
    type: String,
  },
});

// This schema defines the cart itself
const CartSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User', // Links to the User model
      required: true,
      unique: true, 
    },
    items: [CartItemSchema], 
  },
  {
    timestamps: true, 
  }
);

export default mongoose.model('Cart', CartSchema); // <--- FIXED EXPORT