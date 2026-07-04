const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const bcrypt = require('bcryptjs'); // Import bcrypt
const Admin = require('./models/Admin'); // Import Admin Model

dotenv.config();
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/api/user', require('./routes/user'));
app.use('/api/inquiries', require('./routes/inquiries'));
app.use('/api/auth', require('./routes/auth'));

// Connect to MongoDB & Seed Admin
mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/car_showroom')
  .then(async () => {
      console.log("✅ MongoDB Connected");
      
      // --- SEED DEFAULT ADMIN ---
      const adminExists = await Admin.findOne({ username: 'admin' });
      if (!adminExists) {
          const salt = await bcrypt.genSalt(10);
          const hashedPassword = await bcrypt.hash('password123', salt);
          const newAdmin = new Admin({ username: 'admin', password: hashedPassword });
          await newAdmin.save();
          console.log("👤 Default Admin Account Created (User: admin, Pass: password123)");
      }
  })
  .catch(err => console.error("❌ MongoDB Error:", err));

// Routes
app.use('/api/cars', require('./routes/cars'));
app.use('/api/admin', require('./routes/admin'));

const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));