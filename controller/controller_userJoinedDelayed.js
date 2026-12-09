import catchAsync from '../helper/catchAsync.js';
import errorApp from '../helper/errorQuery.js';
import { handleOneObjMongoose } from '../helper/handlerObjMongoose.js';
import { Booking } from '../models/model_booking.js';
import { UserJoinedDelayed } from '../models/model_userJoinedDelayed.js';

export const CreateUserJoinedDelayed = catchAsync(async (req, res, next) => {
  const middelwareReq = req.user;
  const { id: inviteCode } = req.body;

  const getBooking = await Booking.findOne({ inviteCode, inviteActive: true });

  if (!getBooking)
    return next(new errorApp('Code Tidak Tersedia Atau Tidak Valid Lagi', 404));

  if (getBooking.userJoined.includes(handleOneObjMongoose(middelwareReq._id)))
    return next(
      new errorApp(
        'Anda Sudah Memiliki Data Perjalanan Ini , Cek Histori',
        400,
      ),
    );

  const getUserJoinedDelayed = await UserJoinedDelayed.exists({
    booking: getBooking._id,
    userInvite: getBooking.user,
    userJoined: middelwareReq._id,
  });

  if (getUserJoinedDelayed)
    return next(
      new errorApp(
        'Anda Sudah Mengirim Permintaan , Silahkan Minta Teman Anda Menekan Konfrimasi',
        400,
      ),
    );

  await UserJoinedDelayed.create({
    booking: getBooking._id,
    tour: getBooking.tour,
    userJoined: middelwareReq._id,
    userInvite: getBooking.user,
    statusAccept: 'pending',
  });

  res.status(200).json({
    status: 'succsess',
  });
});

export const GetUserJoinedDelayedUserInvite = catchAsync(
  async (req, res, next) => {
    const middelwareReq = req.user;

    const getUserJoinedDelayed = await UserJoinedDelayed.aggregate([
      { $match: { userInvite: handleOneObjMongoose(middelwareReq._id) } },

      {
        $lookup: {
          from: 'tours',
          localField: 'tour',
          foreignField: '_id',
          as: 'tourData',
        },
      },

      { $unwind: '$tourData' },
      {
        $lookup: {
          from: 'users',
          localField: 'userJoined',
          foreignField: '_id',
          as: 'userJoined',
        },
      },

      { $unwind: '$userJoined' },

      {
        $project: {
          createdAt: 1,
          statusAccept: 1,
          _id: 1,
          'tourData.name': 1,
          'tourData._id': 1,
          'userJoined.name': 1,
          'userJoined._id': 1,
          'userJoined.photo': 1,
        },
      },
    ]);

    res.status(200).json({
      status: 'sucsess',
      data: getUserJoinedDelayed,
    });
  },
);
