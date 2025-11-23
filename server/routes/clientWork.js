import express from 'express';
import ClientWork from '../models/ClientWork.js';

const router = express.Router();

// GET all projects
router.get('/', async (req, res) => {
    try {
        const projects = await ClientWork.find().sort({ createdAt: -1 });
        res.status(200).json(projects);
    } catch (err) {
        res.status(500).json(err);
    }
});

// POST new project
router.post('/', async (req, res) => {
    const newProject = new ClientWork(req.body);
    try {
        const savedProject = await newProject.save();
        res.status(201).json(savedProject);
    } catch (err) {
        res.status(500).json(err);
    }
});

// PUT update status or payment
router.put('/:id', async (req, res) => {
    try {
        const updatedProject = await ClientWork.findByIdAndUpdate(
            req.params.id, 
            { $set: req.body }, 
            { new: true }
        );
        res.status(200).json(updatedProject);
    } catch (err) {
        res.status(500).json(err);
    }
});
// DELETE project
router.delete('/:id', async (req, res) => {
    try {
        await ClientWork.findByIdAndDelete(req.params.id);
        res.status(200).json({ msg: "Project deleted" });
    } catch (err) {
        res.status(500).json(err);
    }
});

export default router;