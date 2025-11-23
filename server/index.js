// --- Imports ---
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv'; 

// --- Import Routes ---
import authRoutes from './routes/auth.js';
import cartRoutes from './routes/cart.js';
import productRoutes from './routes/product.js';
import clientWorkRoutes from './routes/clientWork.js'; // <--- NEW IMPORT
import workerRoutes from './routes/worker.js';         // <--- NEW IMPORT

// --- Configuration ---
dotenv.config(); 
const app = express();
const PORT = process.env.PORT || 5001;

// --- Middleware ---
app.use(cors()); 
app.use(express.json()); 

// --- Database Connection ---
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('Successfully connected to Local MongoDB!'))
  .catch((error) => console.error('MongoDB connection error:', error));

// --- API Routes ---
app.use('/api/auth', authRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/products', productRoutes);
app.use('/api/client-work', clientWorkRoutes); // <--- REGISTERED NEW ROUTE
app.use('/api/workers', workerRoutes);         // <--- REGISTERED NEW ROUTE

// --- Start the Server ---
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});