import mongoose from 'mongoose';
import catchAsync from '../../../../helper/catchAsync.js';
import { Booking } from '../../../../models/model_booking.js';
import { Tour } from '../../../../models/model_tour.js';
import { User } from '../../../../models/model_user.js';
import errorApp from '../../../../helper/errorQuery.js';
import { Notification_CancelBooking_User } from '../../../../helper/handlerNotification.js';
import { formatDate } from '../../../../helper/convertDate.js';

export const getUserBooking = catchAsync(async (req, res, next) => {
  const middlewareReq = req.user;

  const bookings = await Booking.find({ user: middlewareReq })
    .populate('tour', 'name  price imageCover summary dateOptions')
    .populate('review')
    .populate('documentation', '_id -userBookingId')
    .populate('addressSelected');

  res.status(200).json({
    status: 'Sucsess',
    bookings,
  });
});

export const cancelBookingById = catchAsync(async (req, res, next) => {
  const idUserHit = req.user._id;
  const { id } = req.params;

  const getBooking = await Booking.findById(id).populate('tour');

  const {
    user: userBookingId,
    status,
    tour,
    quantity,
    _id: idBooking,
    bookingDate,
  } = getBooking;
  const { name, isActiveTripTour } = tour;

  if (status === 'confirmed')
    return next(
      new errorApp(
        'Tidak Bisa Membatalkan Booking ini , Sudah Dikonfirmasi. Silahkan Hubungi Admin Untuk Pembatalan',
        400,
      ),
    );

  if (isActiveTripTour)
    return next(
      new errorApp(
        'Gagal Membatalkan Booking , Booking Ini Sedang Berjalan',
        400,
      ),
    );

  if (
    idUserHit.toString() === userBookingId.toString() &&
    status === 'pending'
  ) {
    await Promise.all([
      Booking.findByIdAndUpdate(id, {
        status: 'cancelled',
        cancelAt: Date.now(),
      }),
      User.findByIdAndUpdate(idUserHit, {
        isActiveTrip: false,
      }),
      Notification_CancelBooking_User({
        idBooking,
        idUserHit,
        bookingDate: formatDate(bookingDate),
        name,
        quantity,
        dateNow: formatDate(Date.now()),
      }),
    ]);
  }

  res.status(200).json({
    status: 'Sucsess',
    message: 'Succsess Deleted Booking',
  });
});

export const oneBookingMe = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const middelwareReq = req.user;

  const getBooking = await Booking.aggregate([
    { $match: { _id: new mongoose.Types.ObjectId(id) } },
    {
      $lookup: {
        from: 'tours',
        localField: 'tour',
        foreignField: '_id',
        as: 'dataTour',
      },
    },

    {
      $lookup: {
        from: 'reviews',
        localField: '_id',
        foreignField: 'booking',
        as: 'getReview',
      },
    },

    {
      $project: {
        'dataTour.name': 1,
        'dataTour.imageCover': 1,
        'dataTour.startDates': 1,
        getReview: 1,
        'dataTour.locations': 1,
        totalPrice: 1,
        quantity: 1,
        payment: 1,
        status: 1,
        confirmAt: 1,
        dateFinished: 1,
        user: 1,
        bookingDate: 1,
      },
    },
  ]);

  if (middelwareReq._id.toString() !== getBooking?.[0].user?.toString())
    return next(new errorApp('Tidak Bisa Mengakses Url Ini', 400));

  res.status(200).json({
    status: 'sucsess',
    data: getBooking?.[0],
  });
});

export const postBookingMe = catchAsync(async (req, res, next) => {
  const middlewareReq = req.user;
  const { tour, payment, dateSelected, quantity, locationSelected } = req.body;

  const getTour = await Tour.findById(tour);
  if (!getTour) return next(new errorApp('Data Tour Tidak Ditemukan', 404));

  const { _id, price, isPrivate } = getTour;
  await Booking.create({
    tour: _id,
    user: middlewareReq._id,
    totalPrice: price * quantity,
    privateBooking: isPrivate,
    dateSelected,
    quantity,
    payment,
    addressSelected: locationSelected,
  });

  res.status(204).send();
});
