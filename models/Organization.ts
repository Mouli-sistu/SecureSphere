
import mongoose, { Schema } from 'mongoose';

const OrganizationSchema = new Schema({
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    industry: { type: String, required: true },
    status: {
        type: String,
        enum: ['active', 'pending', 'suspended', 'rejected'],
        default: 'pending'
    },
    onboardedDate: { type: String, required: true },
    totalUsers: { type: Number, default: 0 },
    totalFiles: { type: Number, default: 0 },
    adminId: { type: String },
    adminEmail: { type: String },
}, { timestamps: true });

export default mongoose.models.Organization || mongoose.model('Organization', OrganizationSchema);
