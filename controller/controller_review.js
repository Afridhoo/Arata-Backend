import catchAsync from '../helper/catchAsync.js';
import errorApp from '../helper/errorQuery.js';
import { Review } from '../models/model.review.js';
import { Booking } from '../models/model_booking.js';

export const PostReview = catchAsync(async (req, res, next) => {
  const { booking, user } = req.body;
  const middlewareReq = req.user;

  const checkBooking = await Booking.exists({ _id: booking });

  if (!checkBooking) return next(new errorApp('Booking Tidak Di Temukan', 404));

  const getReviewIsReady = await Review.findOne({ user, booking });

  if (getReviewIsReady) {
    if (getReviewIsReady.user.toString() !== middlewareReq._id.toString())
      return next(new errorApp('Tidak Bisa Memberikan Review', 400));

    await Review.findOneAndUpdate({ _id: getReviewIsReady._id }, req.body);
  } else await Review.create(req.body);

  res.status(200).json({
    status: 'sucsess',
  });
});

export const PostOrEditReviewShared = catchAsync(async (req, res, next) => {
  const { booking, tour, message, ratingType, rating } = req.body;
  const middlewareReq = req.user;

  const checkBooking = await Booking.exists({
    _id: booking,
    inviteActive: true,
    userJoined: middlewareReq._id,
  });

  if (!checkBooking)
    return next(
      new errorApp(
        'Booking Tidak Di Temukan Atau Shared Sudah Dinonaktifkan Teman Anda',
        404,
      ),
    );

  const getReviewIsReady = await Review.exists({
    userJoined: middlewareReq._id,
    booking,
  });

  if (getReviewIsReady)
    await Review.findOneAndUpdate(getReviewIsReady, {
      tour,
      message,
      rating,
      ratingType,
      booking,
    });
  else
    await Review.create({
      tour,
      message,
      rating,
      ratingType,
      user: middlewareReq._id,
      userJoined: middlewareReq._id,
      booking,
    });

  res.status(200).json({
    status: 'sucsess',
  });
});

export const DeleteReviewShared = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const middlewareReq = req.user;

  const getReview = await Review.findOne({
    _id: id,
    userJoined: middlewareReq._id,
  });

  if (!getReview) return next(new errorApp('Data Review Tidak Ada', 404));

  const checkBooking = await Booking.exists({
    _id: getReview.booking,
    userJoined: middlewareReq._id,
  });

  if (!checkBooking)
    return next(new errorApp(' Booking Tidak Di Temukan', 404));

  await Review.findByIdAndDelete(getReview._id);

  res.status(200).json({
    status: 'sucsess',
  });
});
