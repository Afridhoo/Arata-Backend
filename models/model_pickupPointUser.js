import mongoose from 'mongoose';

const pickupPointUserSchema = new mongoose.Schema({
  coordinates: {
    lat: {
      type: Number,
      required: [true, 'Kordinat Masih Kosong'],
    },
    lng: {
      type: Number,
      required: [true, 'Kordinat Masih Kosong'],
    },
  },
  locationUser: { lat: Number, lng: Number },
  locationStaff: { lat: Number, lng: Number },

  statusPickup: {
    type: String,
    enum: ['pending', 'ongoing', 'arrived', 'finished'],
    default: 'pending',
  },

  createdAt: { type: Date, default: Date.now },
  updatedAt: Date,

  booking: {
    type: mongoose.Schema.ObjectId,
    ref: 'Booking',
    required: [true, 'booking still empty'],
  },

  groupUserId: [
    {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      required: [true, 'group still empty'],
    },
  ],

  user: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: [true, 'user still empty'],
  },

  tour: {
    type: mongoose.Schema.ObjectId,
    ref: 'Tour',
    required: [true, 'tour still empty'],
  },
});

export const pickupPointUser = mongoose.model(
  'pickupPointUser',
  pickupPointUserSchema,
);
