const mongoose = require('mongoose');

const inquirySchema = new mongoose.Schema({
    carId: { type: mongoose.Schema.Types.ObjectId, ref: 'Car' },
    carName: String, // Store snapshot of name
    name: { type: String, required: true },
    email: { type: String, required: true },
    message: { type: String, required: true },
    date: { type: Date, default: Date.now },
    status: { type: String, default: 'New' } // New, Contacted, Closed
});

module.exports = mongoose.model('Inquiry', inquirySchema);