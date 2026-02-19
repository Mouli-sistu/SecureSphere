
import mongoose, { Schema } from 'mongoose';
import { UserRole } from '@/types';

const UserSchema = new Schema({
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    role: {
        type: String,
        enum: Object.values(UserRole),
        required: true
    },
    organization: { type: String, required: true },
    accessKey: { type: String },
    password: { type: String }, // For simple auth implementation
}, { timestamps: true });

export default mongoose.models.User || mongoose.model('User', UserSchema);
