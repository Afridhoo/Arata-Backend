import catchAsync from '../../../../helper/catchAsync.js';
import { pickupPointUser } from '../../../../models/model_pickupPointUser.js';

export const GetPickupPointMe = catchAsync(async (req, res, next) => {
  const middlewareReq = req.user;

  const getData = await pickupPointUser.aggregate([
    {
      $match: {
        user: middlewareReq._id,
        statusPickup: { $in: ['pending', 'ongoing', 'arrived'] },
      },
    },

    {
      $lookup: {
        from: 'bookings',
        localField: 'booking',
        foreignField: '_id',
        as: 'dataBooking',
      },
    },
    {
      $lookup: {
        from: 'addresses',
        localField: 'dataBooking.addressSelected',
        foreignField: '_id',
        as: 'address',
      },
    },

    {
      $lookup: {
        from: 'users',
        localField: 'groupUserId',
        foreignField: '_id',
        as: 'userSamePickup',
      },
    },

    { $unwind: '$dataBooking' },
    { $unwind: '$address' },
  ]);

  res.status(200).json({
    status: 'success',
    data: getData || [],
  });
});
