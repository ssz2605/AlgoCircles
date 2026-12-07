import { Schema, model, Types } from 'mongoose';
import crypto from 'node:crypto';

export const MAX_MEMBERS = 6;

const memberSchema = new Schema(
  {
    user: { type: Types.ObjectId, ref: 'User', required: true },
    role: { type: String, enum: ['owner', 'member'], default: 'member' },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    requestedAt: { type: Date, default: Date.now },
    joinedAt: Date,
  },
  { _id: false },
);

const circleSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    goal: { type: String, required: true, trim: true, maxlength: 120 },
    weeklyTarget: { type: Number, required: true, min: 1, max: 14 },
    inviteCode: { type: String, unique: true, default: () => crypto.randomBytes(6).toString('base64url') },
    createdBy: { type: Types.ObjectId, ref: 'User', required: true },
    members: { type: [memberSchema], default: [] },
  },
  { timestamps: true },
);

circleSchema.methods.approvedCount = function () {
  return this.members.filter((m: { status: string }) => m.status === 'approved').length;
};

export const Circle = model('Circle', circleSchema);
