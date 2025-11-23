import express from 'express';
import Worker from '../models/Worker.js';

const router = express.Router();

// GET all workers
router.get('/', async (req, res) => {
    try {
        const workers = await Worker.find();
        res.status(200).json(workers);
    } catch (err) {
        res.status(500).json(err);
    }
});

// POST add new worker
router.post('/', async (req, res) => {
    const newWorker = new Worker(req.body);
    try {
        const savedWorker = await newWorker.save();
        res.status(201).json(savedWorker);
    } catch (err) {
        res.status(500).json(err);
    }
});

// PUT - Add Attendance
router.put('/:id/attendance', async (req, res) => {
    try {
        const { status, date } = req.body; // status: 'Present', 'Absent', etc.
        const worker = await Worker.findById(req.params.id);
        worker.attendance.push({ status, date: date || new Date() });
        await worker.save();
        res.status(200).json(worker);
    } catch (err) {
        res.status(500).json(err);
    }
});

// PUT - Add Advance Money
router.put('/:id/advance', async (req, res) => {
    try {
        const { amount, note } = req.body;
        const worker = await Worker.findById(req.params.id);
        worker.advances.push({ amount, note });
        await worker.save();
        res.status(200).json(worker);
    } catch (err) {
        res.status(500).json(err);
    }
});
// PUT - Pay Monthly Salary
router.put('/:id/pay-salary', async (req, res) => {
    try {
        const { month, amount, paymentMethod } = req.body;
        const worker = await Worker.findById(req.params.id);
        
        worker.salaryHistory.push({ 
            month, 
            amount, 
            paymentMethod,
            date: new Date() 
        });
        
        await worker.save();
        res.status(200).json(worker);
    } catch (err) {
        res.status(500).json(err);
    }
});
export default router;