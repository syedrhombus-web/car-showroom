const router = require('express').Router();
const Car = require('../models/Car');
const multer = require('multer');
const path = require('path');

// Image Upload Configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

// Get All Cars
router.get('/', async (req, res) => {
    try {
        const cars = await Car.find();
        res.json(cars);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get Single Car
router.get('/:id', async (req, res) => {
    try {
        const car = await Car.findById(req.params.id);
        res.json(car);
    } catch (err) {
        res.status(404).json({ message: "Car not found" });
    }
});

// Add Car (Admin)
router.post('/', upload.single('image'), async (req, res) => {
    try {
        const newCar = new Car({
            make: req.body.make,
            model: req.body.model,
            year: req.body.year,
            price: req.body.price,
            description: req.body.description,
            image: req.file ? req.file.filename : '', 
        });
        const savedCar = await newCar.save();
        res.status(201).json(savedCar);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Delete Car
router.delete('/:id', async (req, res) => {
    try {
        await Car.findByIdAndDelete(req.params.id);
        res.json({ message: "Car Deleted" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

const fs = require('fs');
const csv = require('csv-parser');

// CSV Import Route
router.post('/import', upload.single('file'), (req, res) => {
    const results = [];
    
    // Check if file exists
    if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
    }

    fs.createReadStream(req.file.path)
        .pipe(csv())
        .on('data', (data) => {
            // Clean up data and ensure types match schema
            if(data.make && data.model && data.price) {
                results.push({
                    make: data.make,
                    model: data.model,
                    year: parseInt(data.year),
                    price: parseInt(data.price),
                    description: data.description || '',
                    image: data.image || '' // Optional: URL or filename
                });
            }
        })
        .on('end', async () => {
            try {
                await Car.insertMany(results);
                // Delete the CSV file after processing to save space
                fs.unlinkSync(req.file.path);
                res.json({ message: "CSV Imported Successfully", count: results.length });
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });
});

// UPDATE Car
router.put('/:id', upload.single('image'), async (req, res) => {
    try {
        const updateData = {
            make: req.body.make,
            model: req.body.model,
            year: req.body.year,
            price: req.body.price,
            description: req.body.description
        };

        // Only update image if a new one is uploaded
        if (req.file) {
            updateData.image = req.file.filename;
        }

        const updatedCar = await Car.findByIdAndUpdate(req.params.id, updateData, { new: true });
        res.json(updatedCar);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});
module.exports = router;