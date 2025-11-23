import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv'; 
import path from 'path';
import { fileURLToPath } from 'url';


// Routes
import authRoutes from './routes/auth.js';
import cartRoutes from './routes/cart.js';
import productRoutes from './routes/product.js';
import clientWorkRoutes from './routes/clientWork.js';
import workerRoutes from './routes/worker.js';
import orderRoutes from './routes/order.js';

dotenv.config(); 
const app = express();
const PORT = process.env.PORT || 5001;

// Fix for __dirname in ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middleware
app.use(cors()); 
app.use(express.json()); 

// --- SERVE STATIC IMAGES ---
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Database
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('Successfully connected to Local MongoDB!'))
  .catch((error) => console.error('MongoDB connection error:', error));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/products', productRoutes);
app.use('/api/client-work', clientWorkRoutes);
app.use('/api/workers', workerRoutes);
app.use('/api/orders', orderRoutes);

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});