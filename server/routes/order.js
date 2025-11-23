import express from 'express';
import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js'; 
import authMiddleware from '../middleware/auth.js';
import nodemailer from 'nodemailer'; 

const router = express.Router();

// --- EMAIL CONFIGURATION ---
// ⚠️ REPLACE WITH YOUR REAL GMAIL APP PASSWORD
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: 'ravalraj369@gmail.com', // <--- PUT YOUR EMAIL HERE
        pass: 'xxfvwntfapxqgyvr' // <--- PUT YOUR APP PASSWORD HERE
    }
});

// Updated sendEmail to accept HTML
const sendEmail = (to, subject, text, html) => {
    const mailOptions = { 
        from: 'RamaArt <noreply@ramaart.com>', 
        to, 
        subject, 
        text,
        html // <--- This allows the beautiful invoice design
    };
    transporter.sendMail(mailOptions, (error, info) => {
        if (error) console.log("Email Error:", error);
        else console.log('Email sent: ' + info.response);
    });
};

// --- HTML BILL GENERATOR ---
const generateOrderHTML = (order) => {
  const itemsHTML = order.items.map(item => `
    <tr>
      <td style="padding: 8px; border-bottom: 1px solid #ddd;">${item.name}</td>
      <td style="padding: 8px; border-bottom: 1px solid #ddd;">${item.quantity}</td>
      <td style="padding: 8px; border-bottom: 1px solid #ddd;">₹${item.price}</td>
    </tr>
  `).join('');

  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #eee; padding: 20px;">
      <h2 style="color: #4F46E5;">RamaArt Order Confirmation</h2>
      <p>Hi ${order.customerName},</p>
      <p>Your order <strong>#${order._id.toString().slice(-6)}</strong> has been placed successfully!</p>
      
      <h3>Order Summary</h3>
      <table style="width: 100%; border-collapse: collapse;">
        <tr style="background-color: #f8f9fa;">
          <th style="text-align: left; padding: 8px;">Item</th>
          <th style="text-align: left; padding: 8px;">Qty</th>
          <th style="text-align: left; padding: 8px;">Price</th>
        </tr>
        ${itemsHTML}
      </table>
      
      <h3 style="text-align: right; color: #333;">Total: ₹${order.totalAmount}</h3>
      <p>Shipping to: ${order.address}</p>
      <p style="font-size: 12px; color: #888;">Thank you for supporting local art!</p>
    </div>
  `;
};

// --- 1. PLACE ORDER (With Email Trigger) ---
router.post('/', authMiddleware, async (req, res) => {
    const { address, phone, discount = 0 } = req.body;

    try {
        const cart = await Cart.findOne({ user: req.user.id });
        if (!cart || cart.items.length === 0) return res.status(400).json({ msg: "Cart is empty" });

        // Check Stock
        for (const item of cart.items) {
            const product = await Product.findById(item.product);
            if (!product) return res.status(404).json({ msg: `Product not found` });
            if (product.stock < item.quantity) {
                return res.status(400).json({ msg: `Out of Stock: ${product.name}` });
            }
            product.stock -= item.quantity;
            await product.save();
        }

        const itemTotal = cart.items.reduce((acc, item) => acc + (item.price * item.quantity), 0);
        const finalTotal = Math.max(0, itemTotal - discount);

        const newOrder = new Order({
            user: req.user.id,
            customerName: req.body.customerName || "Customer",
            email: req.body.email || "email@example.com",
            address, phone, items: cart.items, totalAmount: finalTotal, status: 'Pending'
        });

        await newOrder.save();
        
        // --- STEP 1.C: SEND EMAIL HERE ---
        try {
            const emailHtml = generateOrderHTML(newOrder);
            sendEmail(
                newOrder.email, 
                "Order Confirmation - RamaArt", 
                "Your order has been placed.", // Fallback text
                emailHtml // HTML content
            );
        } catch (emailErr) {
            console.error("Failed to send email, but order placed:", emailErr);
        }
        // ---------------------------------

        // Clear Cart
        cart.items = [];
        await cart.save();

        res.status(201).json(newOrder);
    } catch (err) {
        console.error("Place Order Error:", err);
        res.status(500).send('Server Error');
    }
});

// --- 2. GET ALL ORDERS (Admin) ---
router.get('/', async (req, res) => {
    try {
        const orders = await Order.find().sort({ date: -1 });
        res.json(orders);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

// --- 3. GET MY ORDERS (Client) ---
router.get('/myorders', authMiddleware, async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user.id }).sort({ date: -1 });
        res.json(orders);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

// --- 4. UPDATE ORDER STATUS (Admin) ---
router.put('/:id', async (req, res) => {
    try {
        if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(404).json({ msg: 'Order not found' });
        }

        const order = await Order.findById(req.params.id);
        if (!order) return res.status(404).json({ msg: "Order not found" });

        order.status = req.body.status;
        await order.save();
        
        // Optional: Send email on status update
        if (order.status === 'Shipped' || order.status === 'Delivered') {
             sendEmail(order.email, `Order Update: ${order.status}`, `Your order status is now: ${order.status}`);
        }

        res.json(order);
    } catch (err) {
        console.error("Update Status Error:", err);
        res.status(500).send('Server Error');
    }
});

// --- 5. DELETE ORDER ---
router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        await Order.findByIdAndDelete(req.params.id);
        res.json({ msg: "Order deleted" });
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

export default router;