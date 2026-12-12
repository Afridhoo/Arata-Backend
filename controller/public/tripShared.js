import catchAsync from '../../helper/catchAsync.js';
import errorApp from '../../helper/errorQuery.js';
import { Booking } from '../../models/model_booking.js';
import { Documentation } from '../../models/model_dokumentation.js';
import { Tour } from '../../models/model_tour.js';
import { User } from '../../models/model_user.js';

export const getTripShared = catchAsync(async (req, res, next) => {
  const { id: inviteCode } = req.params;

  if (!inviteCode) return next(new errorApp('Code Join Kosong', 400));

  const getBooking = await Booking.findOne({
    inviteCode,
    inviteActive: true,
  });

  const getDocExist = await Documentation.exists({
    userBookingId: { $in: getBooking._id },
    statusDocumentation: 'ongoing',
  });

  if (!getDocExist)
    return next(
      new errorApp('Kode Join Tidak Ada Atau Sudah Tidak Valid Lagi', 401),
    );

  const [userInvite, getTourTrip] = await Promise.all([
    User.findById(getBooking.user).select('name photo telphone'),

    Tour.aggregate([
      { $match: { _id: getBooking?.tour } },
      {
        $lookup: {
          from: 'documentations',
          let: { idTour: '$_id' },
          pipeline: [
            {
              $match: {
                statusDocumentation: 'ongoing',
                $expr: { $eq: ['$$idTour', '$tour'] },
              },
            },
          ],
          as: 'documentation',
        },
      },

      {
        $lookup: {
          from: 'users',
          localField: 'documentation.userBooking.userId',
          foreignField: '_id',
          as: 'userBookingIdentity',
        },
      },

      {
        $lookup: {
          from: 'guides',
          localField: 'documentation.guide',
          foreignField: '_id',
          as: 'guideHandle',
        },
      },

      {
        $lookup: {
          from: 'users',
          let: { idGuide: '$guideHandle.guides' },
          pipeline: [
            { $match: { $expr: { $in: ['$_id', '$$idGuide'] } } },
            { $project: { name: 1, photo: 1, telphone: 1, email: 1 } },

            {
              $project: {
                name: 1,
                photo: 1,
                email: 1,
                telphone: 1,
              },
            },
          ],

          as: 'guideIdentity',
        },
      },

      {
        $addFields: {
          'locations.destination': {
            $map: {
              input: '$locations.destination',
              as: 'loc',
              in: {
                $mergeObjects: [
                  '$$loc',
                  {
                    guideReady: {
                      $map: {
                        input: {
                          $filter: {
                            input: '$guideHandle',
                            as: 'guide',
                            cond: {
                              $in: [
                                '$$loc._id',
                                {
                                  $ifNull: ['$$guide.destinationHandle', []],
                                },
                              ],
                            },
                          },
                        },
                        as: 'el',
                        in: {
                          $mergeObjects: [
                            '$$el',
                            {
                              identity: {
                                $arrayElemAt: [
                                  {
                                    $filter: {
                                      input: '$guideIdentity',
                                      as: 'i',
                                      cond: {
                                        $eq: ['$$i._id', '$$el.guides'],
                                      },
                                    },
                                  },
                                  0,
                                ],
                              },
                            },
                          ],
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

      { $addFields: { checkDoc: { $size: '$documentation' } } },

      {
        $unwind: {
          path: '$documentation',
          preserveNullAndEmptyArrays: true,
        },
      },

      {
        $addFields: {
          dataBoking: {
            $map: {
              input: '$documentation.userBooking',
              as: 'doc',
              in: {
                $mergeObjects: [
                  '$$doc',
                  {
                    dataUser: {
                      $arrayElemAt: [
                        {
                          $filter: {
                            input: '$userBookingIdentity',
                            as: 'userIdentity',
                            cond: {
                              $eq: ['$$doc.userId', '$$userIdentity._id'],
                            },
                          },
                        },
                        0,
                      ],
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
          name: 1,
          maxGroupSize: 1,
          bookedCount: 1,
          categories: 1,
          slot: 1,
          'documentation.trip': 1,
          'documentation._id': 1,
          imageCover: 1,
          locations: 1,
          duration: 1,
          checkDoc: 1,
          isActiveTripTour: 1,
          startLocation: 1,
          'dataBoking.dataUser.name': 1,
          'dataBoking.dataUser.telphone': 1,
          'dataBoking.dataUser.photo': 1,
          'dataBoking.statusUserBooking': 1,
          'dataBoking.totalUserCompleted': 1,
          'dataBoking.totalUserIncompleted': 1,
          idBooking: getBooking?._id,
        },
      },
    ]),
  ]);

  res.status(200).json({
    staus: 'sucsess',
    data: getBooking
      ? {
          getTourTrip,

          userInvite,
          inviteCode: getBooking.inviteCode,
        }
      : [],
  });
});
