const router = require('express').Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const Admin = require('../models/Admin');

// MIDDLEWARE: Verify Token
const verifyToken = (req, res, next) => {
    const token = req.header('x-auth-token');
    if (!token) return res.status(401).json({ message: "No token, authorization denied" });

    try {
        const decoded = jwt.verify(token, "SUPER_SECRET_KEY");
        req.adminId = decoded.id;
        next();
    } catch (err) {
        res.status(401).json({ message: "Token is not valid" });
    }
};

// LOGIN ROUTE
router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    
    try {
        const admin = await Admin.findOne({ username });
        if (!admin) return res.status(400).json({ message: "Invalid Credentials" });

        const isMatch = await bcrypt.compare(password, admin.password);
        if (!isMatch) return res.status(400).json({ message: "Invalid Credentials" });

        const token = jwt.sign({ id: admin._id }, "SUPER_SECRET_KEY", { expiresIn: "1h" });
        res.json({ token, username: admin.username });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET CURRENT ADMIN INFO
router.get('/me', verifyToken, async (req, res) => {
    try {
        const admin = await Admin.findById(req.adminId).select('-password');
        res.json(admin);
    } catch (err) {
        res.status(500).json({ message: "Server Error" });
    }
});

// UPDATE CREDENTIALS (Username & Password)
router.put('/update-credentials', verifyToken, async (req, res) => {
    const { newUsername, newPassword } = req.body;
    const updates = {};

    try {
        // 1. Update Username if provided
        if (newUsername) {
            const existingUser = await Admin.findOne({ username: newUsername });
            if (existingUser && existingUser._id.toString() !== req.adminId) {
                return res.status(400).json({ message: "Username already taken" });
            }
            updates.username = newUsername;
        }

        // 2. Update Password if provided
        if (newPassword) {
            const salt = await bcrypt.genSalt(10);
            updates.password = await bcrypt.hash(newPassword, salt);
        }

        await Admin.findByIdAndUpdate(req.adminId, updates);
        res.json({ message: "Credentials updated successfully", newUsername: updates.username });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;