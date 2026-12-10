import mongoose from 'mongoose';

const userJoinedDelayedSchema = new mongoose.Schema({
  booking: {
    type: mongoose.Schema.ObjectId,
    ref: 'Booking',
    required: [true, 'booking still empty'],
  },
  tour: {
    type: mongoose.Schema.ObjectId,
    ref: 'Tour',
    required: [true, 'tour still empty'],
  },
  userJoined: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: [true, 'userJoined still empty'],
  },

  createdAt: { type: Date, default: Date.now() },
  confirmAt: Date,
  canceledAt: Date,
  
  statusAccept: {
    type: String,
    enum: ['pending', 'accept', 'cancel'],
    default: 'pending',
  },

  userInvite: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: [true, 'userInvite still empty'],
  },
});

export const UserJoinedDelayed = mongoose.model(
  'userJoinedDelayed',
  userJoinedDelayedSchema,
);
