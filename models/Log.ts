
import mongoose, { Schema } from 'mongoose';

const LogSchema = new Schema({
    id: { type: String, required: true, unique: true },
    userId: { type: String, required: true },
    userName: { type: String, required: true },
    action: {
        type: String,
        enum: ['LOGIN', 'UPLOAD', 'DOWNLOAD', 'DELETE', 'SHARE', 'SECURITY_SCAN', 'ENCRYPTION', 'WATERMARK', 'SECURITY_REJECTION'],
        required: true
    },
    fileId: { type: String },
    fileName: { type: String },
    timestamp: { type: String, required: true },
    details: { type: String },
    severity: {
        type: String,
        enum: ['low', 'medium', 'high'],
        default: 'low'
    },
    orgId: { type: String },
}, { timestamps: true });

export default mongoose.models.Log || mongoose.model('Log', LogSchema);
