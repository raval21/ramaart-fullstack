import express from 'express';
import multer from 'multer';
import path from 'path';
import Product from '../models/Product.js'; // <--- Added .js

const router = express.Router();

// --- Multer Configuration for File Uploads ---
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/'); // Save to 'uploads' folder
  },
  filename: function (req, file, cb) {
    // Create a unique filename: timestamp + original name
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage: storage });

// --- Routes ---

// GET all products
router.get('/', async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// GET single product
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ msg: 'Product not found' });
    res.json(product);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// POST create product (Now supports file upload)
// 'upload.array' allows multiple files. 'images' is the field name. 4 is the max count.
router.post('/', upload.array('images', 4), async (req, res) => {
  const { name, description, price, category, stock } = req.body;

  try {
    // Create full URLs for the uploaded images
    // req.files contains the file info provided by multer
    const imageUrls = req.files.map(file => 
      `${req.protocol}://${req.get('host')}/uploads/${file.filename}`
    );

    const newProduct = new Product({
      name,
      description,
      price,
      category,
      stock,
      imageUrls: imageUrls, // Save the array of URLs
      imageUrl: imageUrls.length > 0 ? imageUrls[0] : '', // Fallback for old code
      discountedPrice: price // Set default discounted price
    });

    const product = await newProduct.save();
    res.status(201).json(product);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// DELETE product
router.delete('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ msg: 'Product not found' });
    await product.deleteOne();
    res.json({ msg: 'Product removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

export default router; // <--- Changed from module.exports