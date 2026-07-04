const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// SIGNUP
router.post('/signup', async (req, res) => {
    const { username, email, password } = req.body;
    try {
        const existingUser = await User.findOne({ email });
        if (existingUser) return res.status(400).json({ message: "User already exists" });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new User({ username, email, password: hashedPassword });
        await newUser.save();

        res.status(201).json({ message: "User created successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// LOGIN
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: "Invalid credentials" });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

        const token = jwt.sign({ id: user._id }, "USER_SECRET_KEY", { expiresIn: "1h" });
        res.json({ token, username: user.username, userId: user._id });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET PROFILE (Wishlist)
router.get('/:id', async (req, res) => {
    try {
        const user = await User.findById(req.params.id).populate('wishlist');
        res.json(user);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// TOGGLE WISHLIST
router.put('/wishlist/:id', async (req, res) => {
    const { carId } = req.body;
    try {
        const user = await User.findById(req.params.id);
        const index = user.wishlist.indexOf(carId);
        
        if (index === -1) {
            user.wishlist.push(carId); // Add
        } else {
            user.wishlist.splice(index, 1); // Remove
        }
        
        await user.save();
        res.json(user.wishlist);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;