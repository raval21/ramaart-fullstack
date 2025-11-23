import mongoose from 'mongoose';

const ClientWorkSchema = new mongoose.Schema({
    clientName: { type: String, required: true },
    projectTitle: { type: String, required: true },
    mobile: { type: String, required: true },
    startDate: { type: Date, required: true },
    deadline: { type: Date, required: true },
    totalAmount: { type: Number, required: true },
    receivedAmount: { type: Number, default: 0 },
    status: {
        type: String,
        enum: ['Not Started', 'In Progress', 'Completed', 'Delivered'],
        default: 'Not Started'
    },
    description: { type: String }
}, { timestamps: true });

export default mongoose.model('ClientWork', ClientWorkSchema);