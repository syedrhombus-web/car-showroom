const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const User = require('../models/User');

// UNIFIED LOGIN ROUTE
router.post('/login', async (req, res) => {
    const { loginIdentifier, password } = req.body; // Accepts Username (Admin) or Email (User)

    try {
        // 1. CHECK IF ADMIN (Search by username)
        const admin = await Admin.findOne({ username: loginIdentifier });
        if (admin) {
            const isMatch = await bcrypt.compare(password, admin.password);
            if (isMatch) {
                const token = jwt.sign({ id: admin._id, role: 'admin' }, "SUPER_SECRET_KEY", { expiresIn: "1h" });
                return res.json({ 
                    token, 
                    role: 'admin', 
                    username: admin.username 
                });
            }
        }

        // 2. CHECK IF USER (Search by email)
        const user = await User.findOne({ email: loginIdentifier });
        if (user) {
            const isMatch = await bcrypt.compare(password, user.password);
            if (isMatch) {
                const token = jwt.sign({ id: user._id, role: 'user' }, "USER_SECRET_KEY", { expiresIn: "1h" });
                return res.json({ 
                    token, 
                    role: 'user', 
                    username: user.username, 
                    id: user._id 
                });
            }
        }

        // 3. IF NEITHER MATCHES
        return res.status(400).json({ message: "Invalid Credentials" });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;