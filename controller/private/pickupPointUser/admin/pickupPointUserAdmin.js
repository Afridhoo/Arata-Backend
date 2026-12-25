import catchAsync from '../../../../helper/catchAsync.js';
import errorApp from '../../../../helper/errorQuery.js';
import {
  handleObjMongoose,
  handleOneObjMongoose,
} from '../../../../helper/handlerObjMongoose.js';
import { Booking } from '../../../../models/model_booking.js';
import { pickupPointUser } from '../../../../models/model_pickupPointUser.js';
import { Tour } from '../../../../models/model_tour.js';
import { User } from '../../../../models/model_user.js';

export const DeletePickupPointUser = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const getPickupPoint = await pickupPointUser.findByIdAndDelete(id);

  await Promise.all([
    Booking.findOneAndUpdate(
      { user: getPickupPoint.user, status: 'pickup' },
      { status: 'confirmed' },
    ),
    pickupPointUser.updateMany(
      {
        groupUserId: { $in: [getPickupPoint.user] },
        statusPickup: 'pending',
      },
      {
        groupUserId: getPickupPoint.groupUserId.filter(
          (x) => x !== getPickupPoint.user,
        ),
      },
    ),
  ]);

  res.status(204).send();
});

export const PostPickupPointUser = catchAsync(async (req, res, next) => {
  const body = req.body.data;

  const { getIdBooking, data, getIdUser, idTour, getPickupPointUserId } = body;

  const checkIsTourExist = await Tour.exists({
    _id: handleOneObjMongoose(idTour),
  });

  if (!checkIsTourExist)
    return next(
      new errorApp(
        'Id Tour Tidak Ditemukan,Silahkan Refresh Page Atau Hubungi SDM',
        404,
      ),
    );

  const userIsExist = await User.exists({
    _id: { $in: handleObjMongoose(getIdUser) },
  });

  if (!userIsExist)
    return next(
      new errorApp(
        'Id User Tidak Ditemukan,Silahkan Refresh Page Atau Hubungi SDM',
        404,
      ),
    );

  if (getPickupPointUserId) {
    const idObj = handleObjMongoose(getPickupPointUserId);
    const checkIsExist = await pickupPointUser.exists({ _id: { $in: idObj } });

    if (!checkIsExist)
      return next(
        new errorApp('Tidak Bisa Mengupdate Id Tidak Ditemukan', 404),
      );

    await Promise.all(
      data?.map((x) =>
        pickupPointUser.findByIdAndUpdate(
          x._id,
          { coordinates: x.coordinates, updatedAt: Date.now() },
          { runValidators: true },
        ),
      ),
    );
  } else {
    const getBooking = await Booking.find({
      _id: { $in: handleObjMongoose(getIdBooking) },
    });

    const formatPost = getBooking?.map((x, i) => {
      const getData = data.find((c) => c.idBooking.includes(x._id.toString()));
      if (!getData) return [];

      const { lat, lng, userSelected } = getData;

      return {
        coordinates: { lat, lng },
        booking: x._id,
        user: x.user,
        tour: idTour,
        groupUserId: userSelected?.flatMap((x) => x.user._id),
      };
    });

    if (formatPost && formatPost?.length > 0) {
      await Promise.all([
        pickupPointUser.insertMany(formatPost),
        Booking.updateMany(
          { _id: { $in: getBooking?.map((x) => x._id) } },
          { status: 'pickup' },
        ),
      ]);
    }
  }

  res.status(204).send();
});
