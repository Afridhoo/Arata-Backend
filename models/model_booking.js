import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    tour: {
      type: mongoose.Schema.ObjectId,
      ref: 'Tour',
      required: [true, 'tour still empty'],
    },
    user: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      required: [true, 'user still empty'],
    },
    totalPrice: {
      type: Number,
    },

    privateBooking: {
      type: Boolean,
      default: false,
    },

    dateSelected: mongoose.Schema.ObjectId,
    addressSelected: {
      type: mongoose.Schema.ObjectId,
      ref: 'Address',
      required: [true, 'Alamat Wajib Diisi'],
    },

    quantity: {
      type: Number,
      required: [true, 'quantity still empty'],
    },
    status: {
      type: String,
      enum: [
        'pending',
        'pickup',
        'confirmed',
        'finished',
        'cancelled',
        'ongoing',
      ],
      default: 'pending',
    },

    dateFinished: Date,

    inviteCode: { type: String, unique: true },
    inviteActive: { type: Boolean, default: true },
    userJoined: [{ type: mongoose.Schema.ObjectId, ref: 'User' }],

    payment: {
      type: String,
      enum: ['Qris'],
      required: [true, 'payment still empty'],
    },
    bookingDate: {
      type: Date,
      default: Date.now,
    },
    confirmAt: {
      type: Date,
    },
    order_id: {
      type: String,
    },
    cancelAt: {
      type: Date,
    },
  },
  {
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

bookingSchema.virtual('review', {
  ref: 'Review',
  foreignField: 'booking',
  localField: '_id',
});
bookingSchema.virtual('documentation', {
  ref: 'documentation',
  foreignField: 'userBookingId',
  localField: '_id',
});

export const Booking = mongoose.model('Booking', bookingSchema);
