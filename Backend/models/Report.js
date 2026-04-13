const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
    reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    reporterRole: { type: String, enum: ['farmer', 'buyer', 'admin'], required: true },
    type: { type: String, required: true, enum: ['order_issue', 'product_issue', 'user_misconduct', 'payment_issue', 'other'] },
    title: { type: String, required: true },
    description: { type: String },
    relatedProduct: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    relatedOrder: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
    status: { type: String, enum: ['pending', 'in_progress', 'resolved', 'rejected'], default: 'pending', index: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // admin
    resolutionNotes: { type: String },
}, {
    timestamps: true
});

module.exports = mongoose.model('Report', reportSchema);
