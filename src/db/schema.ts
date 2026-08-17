import mongoose, { Schema, model, models } from 'mongoose';

// --- User Schema ---
const UserSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['SUPER_ADMIN', 'ADMIN', 'CLIENT'], default: 'CLIENT' },
  },
  { timestamps: true }
);

// --- Project Schema ---
const ProjectSchema = new Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String },
    clientId: { type: Schema.Types.ObjectId, ref: 'User' },
    status: { type: String, default: 'IN_PROGRESS' },
  },
  { timestamps: true }
);

export const User = models.User || model('User', UserSchema);
export const Project = models.Project || model('Project', ProjectSchema);