import mongoose from 'mongoose';

const WorkerSchema = new mongoose.Schema({
    name: { type: String, required: true },
    role: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String, required: true },
    salaryPerMonth: { type: Number, required: true },
    status: { type: String, enum: ['Active', 'On Leave', 'Inactive'], default: 'Active' },
    joinDate: { type: Date, default: Date.now },
    
    // Daily Attendance
    attendance: [{
        date: { type: Date, default: Date.now },
        status: { type: String, enum: ['Present', 'Absent', 'Holiday', 'Half Day'] }
    }],

    // Ad-hoc money given (borrowed)
    advances: [{
        date: { type: Date, default: Date.now },
        amount: { type: Number, required: true },
        note: { type: String }
    }],

    // --- NEW: Official Monthly Salary Payments ---
    salaryHistory: [{
        month: { type: String, required: true }, // e.g. "October 2025"
        amount: { type: Number, required: true },
        date: { type: Date, default: Date.now },
        paymentMethod: { type: String, default: 'Cash' } // Cash, UPI, etc.
    }]

}, { timestamps: true });

export default mongoose.model('Worker', WorkerSchema);