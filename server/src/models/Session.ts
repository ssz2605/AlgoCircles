import { Schema, model, Types } from 'mongoose';

const segmentSchema = new Schema({ start: Number, end: Number, text: String }, { _id: false });

const sessionSchema = new Schema(
  {
    circle: { type: Types.ObjectId, ref: 'Circle', required: true, index: true },
    teacher: { type: Types.ObjectId, ref: 'User', required: true },
    problemUrl: { type: String, required: true },
    problemTitle: { type: String, required: true, maxlength: 120 },
    scheduledAt: { type: Date, required: true },
    status: { type: String, enum: ['scheduled', 'live', 'ended'], default: 'scheduled' },
    startedAt: Date,
    endedAt: Date,
    participants: [{ type: Types.ObjectId, ref: 'User' }],
    consents: [{ type: Types.ObjectId, ref: 'User' }],
    audioUrl: String,
    transcript: { text: String, segments: { type: [segmentSchema], default: undefined } },
    report: { type: Types.ObjectId, ref: 'Report' },
  },
  { timestamps: true },
);

export const Session = model('Session', sessionSchema);
