
import mongoose, { Schema } from 'mongoose';

const FileSchema = new Schema({
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    size: { type: Number, required: true },
    type: { type: String, required: true },
    uploaderId: { type: String, required: true },
    uploaderName: { type: String, required: true },
    timestamp: { type: String, required: true },
    status: {
        type: String,
        enum: ['active', 'deleted'],
        default: 'active'
    },
    permissions: { type: [String], default: [] },
    scanStatus: {
        type: String,
        enum: ['clean', 'infected', 'pending'],
        default: 'pending'
    },
    encryptionLevel: { type: String, default: 'AES-256-GCM' },
    watermarked: { type: Boolean, default: false },
    organization: { type: String, required: true },
}, { timestamps: true });

export default mongoose.models.File || mongoose.model('File', FileSchema);
