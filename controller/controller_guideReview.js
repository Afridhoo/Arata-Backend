import catchAsync from '../helper/catchAsync.js';
import { guideReview } from '../models/model_guideReview.js';
import { Booking } from '../models/model_booking.js';
import errorApp from '../helper/errorQuery.js';

export const PostReviewGuideShared = catchAsync(async (req, res, next) => {
  const value = req.body.value;
  const bookingId = value[0].booking;
  const middlewareReq = req.user;

  const getBooking = await Booking.exists({
    _id: bookingId,
    userJoined: { $in: middlewareReq._id },
  });

  if (!getBooking)
    return next(new errorApp('Tidak Bisa Memberikan Review Ini', 400));

  const getReviewGuide = await guideReview.find({
    booking: bookingId,
    user: middlewareReq._id,
    userJoined: middlewareReq._id,
  });
  const getGuide = getReviewGuide?.map((el) => el.guide.toString());

  const getGuideIsReview = value?.filter((el) => getGuide.includes(el.guide));
  const getNewGuideReview = value?.filter((el) => !getGuide.includes(el.guide));

  if (getNewGuideReview.length > 0) {
    await Promise.all(
      getNewGuideReview?.map(async (el) =>
        guideReview.create({
          ...el,
          user: middlewareReq._id,
          userJoined: middlewareReq._id,
        }),
      ),
    );
  }

  if (getGuideIsReview.length > 0) {
    await Promise.all(
      getGuideIsReview?.map(async (el) =>
        guideReview.findOneAndUpdate(
          {
            guide: el.guide,
            booking: bookingId,
            userJoined: middlewareReq._id,
          },
          el,
        ),
      ),
    );
  }

  res.status(200).json({
    status: 'sucsess',
  });
});

export const PostReviewGuide = catchAsync(async (req, res, next) => {
  const value = req.body.value;
  const bookingId = value[0].booking;
  const middlewareReq = req.user;

  const getBooking = await Booking.findById(bookingId);
  const cheking = getBooking?.user.toString() !== middlewareReq._id.toString();

  if (cheking)
    return next(new errorApp('Tidak Bisa Mengupdate Review ini', 400));

  const getReviewGuide = await guideReview.find({
    booking: bookingId,
    user: middlewareReq._id,
  });
  const getGuide = getReviewGuide?.map((el) => el.guide.toString());

  const getGuideIsReview = value?.filter((el) => getGuide.includes(el.guide));
  const getNewGuideReview = value?.filter((el) => !getGuide.includes(el.guide));

  if (getNewGuideReview.length > 0) {
    await Promise.all(
      getNewGuideReview?.map(async (el) =>
        guideReview.create({ ...el, user: middlewareReq._id }),
      ),
    );

    if (getGuideIsReview.length > 0) {
      await Promise.all(
        getGuideIsReview?.map(async (el) =>
          guideReview.findOneAndUpdate(
            { guide: el.guide, booking: bookingId, user: middlewareReq._id },
            el,
          ),
        ),
      );
    }
  }

  res.status(200).json({
    status: 'sucsess',
  });
});

export const DeleteReviewGuide = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const middlewareReq = req.user;
  const [idGuide, idBooking] = id.split(',');

  await guideReview.findOneAndDelete({
    guide: idGuide,
    booking: idBooking,
    user: middlewareReq._id,
  });

  res.status(200).json({
    status: 'sucsess',
  });
});

export const DeleteReviewGuideShared = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const middlewareReq = req.user;
  const [idGuide, idBooking] = id.split(',');

  const getBooking = await Booking.exists({
    _id: idBooking,
    userJoined: { $in: middlewareReq.id },
  });

  if (!getBooking)
    return next(new errorApp('Tidak Bisa Menghapus Review Ini', 400));

  await guideReview.findOneAndDelete({
    booking: idBooking,
    guide: idGuide,
    userJoined: middlewareReq._id,
    user: middlewareReq._id,
  });

  res.status(200).json({
    status: 'sucsess',
  });
});
