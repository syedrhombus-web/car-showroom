const router = require('express').Router();
const Inquiry = require('../models/Inquiry');

// CREATE INQUIRY (Public)
router.post('/', async (req, res) => {
    try {
        const newInquiry = new Inquiry(req.body);
        await newInquiry.save();
        res.status(201).json({ message: "Inquiry sent successfully" });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// GET ALL INQUIRIES (Admin) - UPDATED with Populate
router.get('/', async (req, res) => {
    try {
        // .populate('carId') swaps the simple ID for the actual Car object.
        // We select only specific fields ('image make model price') to keep it efficient.
        const inquiries = await Inquiry.find()
            .populate('carId', 'image make model price') 
            .sort({ date: -1 });
            
        res.json(inquiries);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE INQUIRY
router.delete('/:id', async (req, res) => {
    try {
        await Inquiry.findByIdAndDelete(req.params.id);
        res.json({ message: "Inquiry deleted" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;