import catchAsync from '../helper/catchAsync.js';
import errorApp from '../helper/errorQuery.js';
import { handleOneObjMongoose } from '../helper/handlerObjMongoose.js';
import { Booking } from '../models/model_booking.js';
import { Documentation } from '../models/model_dokumentation.js';
import { Notification } from '../models/model_notification.js';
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

    // HERE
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
      {
        $match: {
          $or: [
            { userInvite: handleOneObjMongoose(middelwareReq._id) },
            { userJoined: handleOneObjMongoose(middelwareReq._id) },
          ],
        },
      },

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


      {
        $lookup: {
          from: 'users',
          localField: 'userInvite',
          foreignField: '_id',
          as: 'userInvite',
        },
      },



      { $unwind: '$userJoined' },
      { $unwind: '$userInvite' },

      {
        $project: {
          createdAt: 1,
          statusAccept: 1,
          confirmAt: 1,
          "userInvite.name" : 1,
          "userInvite._id" : 1,
          "userInvite.photo" : 1,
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

export const AcceptUserJoined = catchAsync(async (req, res, next) => {
  const middelwareReq = req.user;
  const { idUserJoinDelayed } = req.body;

  const getUserJoinedDelayed =
    await UserJoinedDelayed.findById(idUserJoinDelayed);

  if (!getUserJoinedDelayed)
    return next(new errorApp('Data User Join Tidak Tersedia', 404));

  if (
    getUserJoinedDelayed.userInvite.toString() !== middelwareReq._id.toString()
  )
    return next(new errorApp('Tidak Bisa Melakukan Update', 401));

  const getBooking = await Booking.findById(getUserJoinedDelayed.booking);
  if (!getBooking.inviteActive)
    return next(
      new errorApp(
        'Anda Menonaktifkan Code Join , Silahkan Aktifkan Kembali Terlebih Dahulu',
        400,
      ),
    );

  const getDoc = await Documentation.findOne({
    userBookingId: { $in: getBooking._id },
  });

  await Promise.all([
    UserJoinedDelayed.findByIdAndUpdate(getUserJoinedDelayed._id, {
      statusAccept: 'accept',
      confirmAt: Date.now(),
    }),
    Booking.findByIdAndUpdate(getBooking._id, {
      $push: { userJoined: getUserJoinedDelayed.userJoined },
    }),
    Notification.create({
      booking: getBooking._id,
      user: getUserJoinedDelayed.userJoined,
      message: `Permintaan Gabung Group Rombongan Telah DiSetujui Oleh ${middelwareReq.name}`,
      typeNotif: 'TripJoin',
    }),
    Documentation.findByIdAndUpdate(getDoc._id, {
      $push: { userBookingJoined: getUserJoinedDelayed.userJoined },
    }),
  ]);

  res.status(204).send();
});
