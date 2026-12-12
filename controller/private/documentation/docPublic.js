import catchAsync from '../../../helper/catchAsync.js';
import { Documentation } from '../../../models/model_dokumentation.js';
import errorApp from '../../../helper/errorQuery.js';
import { Booking } from '../../../models/model_booking.js';

export const getHistoriesByInviteId = catchAsync(async (req, res, next) => {
  const { id: idJoin } = req.params;

  const getBooking = await Booking.findOne({
    inviteCode: idJoin,
    inviteActive: true,
  });

  if (!getBooking)
    return next(
      new errorApp('Kode Join Tidak Ada Atau Sudah Tidak Valid Lagi', 401),
    );

  const getDocExist = await Documentation.exists({
    userBookingId: { $in: getBooking._id },
    statusDocumentation: 'ongoing',
  });



  if (!getDocExist)
    return next(
      new errorApp('Kode Join Tidak Ada Atau Sudah Tidak Valid Lagi', 401),
    );


    
  const getDoc = await Documentation.aggregate([
    { $match: getDocExist },

    {
      $lookup: {
        from: 'guides',
        let: { idGuide: '$guide' },
        pipeline: [
          {
            $match: {
              $expr: {
                $in: ['$_id', '$$idGuide'],
              },
            },
          },

          {
            $lookup: {
              from: 'users',
              localField: 'guides',
              foreignField: '_id',
              as: 'GuideIdentity',
            },
          },
          {
            $project: {
              'GuideIdentity.name': 1,
              'GuideIdentity.photo': 1,
              guides: 1,
            },
          },
        ],
        as: 'DataGuide',
      },
    },

    {
      $lookup: {
        from: 'tours',
        localField: 'tour',
        foreignField: '_id',
        as: 'getTour',
      },
    },

    { $unwind: '$getTour' },

    {
      $addFields: {
        trip: {
          $map: {
            input: '$trip',
            as: 't',
            in: {
              $mergeObjects: [
                '$$t',
                {
                  guideUpload: {
                    $first: {
                      $filter: {
                        input: '$DataGuide',
                        as: 'g',
                        cond: {
                          $eq: ['$$g.guides', '$$t.guideIdentityUpload'],
                        },
                      },
                    },
                  },
                },
                {
                  locationsHandle: {
                    $first: {
                      $filter: {
                        input: {
                          $concatArrays: [
                            '$getTour.locations.destination',
                            '$getTour.locations.hotel',
                          ],
                        },
                        as: 'tour',
                        cond: {
                          $eq: ['$$tour._id', '$$t.destination'],
                        },
                      },
                    },
                  },
                },
              ],
            },
          },
        },
      },
    },
    {
      $project: {
        'trip.locationsHandle': 1,
        'trip.note': 1,
        'trip.guideUpload': 1,
        'trip.images': 1,
        'trip.uploadAt': 1,
        userBooking: 1,
      },
    },
  ]);

  res.status(200).json({
    status: 'sucsess',
    data: getDoc,
  });
});
