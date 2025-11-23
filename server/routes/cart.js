import express from 'express';
import authMiddleware from '../middleware/auth.js'; // <--- Check if auth.js is converted too!
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';

const router = express.Router();

//--- @route   GET /api/cart ---
//--- @desc    Get the logged-in user's cart ---
//--- @access  Private ---
router.get('/', authMiddleware, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id }).populate(
      'items.product',
      ['name', 'price', 'imageUrl','stock']
    );

    if (!cart) {
      return res.json({ items: [], total: 0 });
    }

    const total = cart.items.reduce((acc, item) => {
      return acc + item.price * item.quantity;
    }, 0);

    res.json({ items: cart.items, total: total.toFixed(2) });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

//--- @route   POST /api/cart ---
//--- @desc    Add an item to the cart (or update quantity) ---
//--- @access  Private ---
router.post('/', authMiddleware, async (req, res) => {
  const { productId, quantity = 1 } = req.body;

  try {
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ msg: 'Product not found' });
    }

    let cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      cart = new Cart({ user: req.user.id, items: [] });
    }

    const itemIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId
    );

    if (itemIndex > -1) {
      cart.items[itemIndex].quantity += quantity;
    } else {
      cart.items.push({
        product: productId,
        quantity: quantity,
        price: product.price,
        name: product.name,
        imageUrl: product.imageUrl,
      });
    }

    await cart.save();

    const total = cart.items.reduce((acc, item) => {
      return acc + item.price * item.quantity;
    }, 0);

    res.json({ items: cart.items, total: total.toFixed(2) });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

//--- @route   DELETE /api/cart/:productId ---
//--- @desc    Remove an item from the cart ---
//--- @access  Private ---
router.delete('/:productId', authMiddleware, async (req, res) => {
  const { productId } = req.params;

  try {
    const cart = await Cart.findOne({ user: req.user.id });

    if (!cart) {
      return res.status(404).json({ msg: 'Cart not found' });
    }

    const itemIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId
    );

    if (itemIndex > -1) {
      cart.items.splice(itemIndex, 1);
      await cart.save();

      const total = cart.items.reduce((acc, item) => {
        return acc + item.price * item.quantity;
      }, 0);
      res.json({ items: cart.items, total: total.toFixed(2) });

    } else {
      return res.status(404).json({ msg: 'Item not found in cart' });
    }
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

//--- @route   PUT /api/cart/:productId ---
//--- @desc    Update an item's quantity in the cart ---
//--- @access  Private ---
router.put('/:productId', authMiddleware, async (req, res) => {
  const { productId } = req.params;
  const { quantity } = req.body;

  if (!quantity || quantity <= 0) {
    return res.status(400).json({ msg: 'Quantity must be at least 1' });
  }

  try {
    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      return res.status(404).json({ msg: 'Cart not found' });
    }

    const itemIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId
    );

    if (itemIndex > -1) {
      cart.items[itemIndex].quantity = quantity;
      await cart.save();

      const total = cart.items.reduce((acc, item) => {
        return acc + item.price * item.quantity;
      }, 0);
      res.json({ items: cart.items, total: total.toFixed(2) });

    } else {
      return res.status(404).json({ msg: 'Item not found in cart' });
    }
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

export default router; // <--- Changed from module.exports