import { Schema, model, Types } from 'mongoose';
import crypto from 'node:crypto';

const reportSchema = new Schema(
  {
    session: { type: Types.ObjectId, ref: 'Session', required: true, unique: true },
    circle: { type: Types.ObjectId, ref: 'Circle', required: true, index: true },
    status: { type: String, enum: ['pending', 'processing', 'ready', 'failed'], default: 'pending' },
    stage: { type: String, enum: ['queued', 'transcribing', 'analyzing', 'done'], default: 'queued' },
    overall_score: Number,
    scores: { approach: Number, edge_cases: Number, complexity: Number, clarity: Number },
    strengths: [String],
    gaps: [{ _id: false, topic: String, what_was_missed: String, suggestion: String }],
    follow_up_problems: [{ _id: false, title: String, why: String }],
    confidence_note: String,
    model: String,
    error: String,
    shareId: { type: String, unique: true, default: () => crypto.randomBytes(9).toString('base64url') },
  },
  { timestamps: true },
);

export const Report = model('Report', reportSchema);
