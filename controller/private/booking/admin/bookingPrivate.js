import catchAsync from '../../../../helper/catchAsync.js';
import errorApp from '../../../../helper/errorQuery.js';
import {
  Notification_CancelBooking_User,
  Notification_ConfirmedBooking,
} from '../../../../helper/handlerNotification.js';
import { Booking } from '../../../../models/model_booking.js';
import crypto from 'crypto';

import { Tour } from '../../../../models/model_tour.js';
import { Guide } from '../../../../models/model_guides.js';
import { User } from '../../../../models/model_user.js';
import { UserDelayed } from '../../../../models/model_userDelayed.js';
import { formatDate } from '../../../../helper/convertDate.js';
import { SendEmailTrip } from '../../../../Api/Email/SendEmail.js';

function getChartDateRange(range, now = new Date()) {
  const jakartaOffset = 7 * 60 * 60 * 1000;
  const jakartaNow = new Date(now.getTime() + jakartaOffset);

  const start = new Date(
    Date.UTC(
      jakartaNow.getUTCFullYear(),
      jakartaNow.getUTCMonth(),
      jakartaNow.getUTCDate(),
    ),
  );

  const currentDay = start.getUTCDate();

  if (range === 'month') start.setUTCDate(1);
  if (range === '7d') start.setUTCDate(start.getUTCDate() - 6);

  if (range === '3months' || range === 'year') {
    const monthsBack = range === '3months' ? 3 : 12;

    start.setUTCDate(1);
    start.setUTCMonth(start.getUTCMonth() - monthsBack);

    const lastDayOfTargetMonth = new Date(
      Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 0),
    ).getUTCDate();

    start.setUTCDate(Math.min(currentDay, lastDayOfTargetMonth));
  }

  return {
    startDate: new Date(start.getTime() - jakartaOffset),
    endDate: now,
  };
}

export const getRevenueBooking = catchAsync(async (req, res, next) => {
  const { rangeChart: range = '3months', calendarRange } = req.query;
  const groupFormat = range === 'year' ? '%Y-%m' : '%Y-%m-%d';

  const now = new Date();
  let validCalendar = getChartDateRange(range, now);

  if (calendarRange.from && calendarRange.to) {
    const endDateCalendar = new Date(calendarRange?.to);
    validCalendar = {
      startDate: new Date(calendarRange.from),
      endDate: new Date(
        endDateCalendar.setUTCDate(endDateCalendar.getUTCDate() + 1),
      ),
    };
  }

  const { startDate, endDate } = validCalendar;

  const [
    pendingCount,
    confirmedCount,
    cancelledCount,
    finishedCount,
    getRevenue,
    totalBooking,
    getDataPerMonth,
    guideExistTotals,
    guideOnGoingTotals,
    userValidTotals,
    userDelayedTotals,
  ] = await Promise.all([
    Booking.countDocuments({ status: 'pending' }),
    Booking.countDocuments({ status: 'confirmed' }),
    Booking.countDocuments({ status: 'cancelled' }),
    Booking.countDocuments({ status: 'finished' }),

    Booking.aggregate([
      { $match: { status: 'confirmed' } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } },
    ]),
    Booking.countDocuments(),
    Booking.aggregate([
      {
        $match: {
          bookingDate: {
            $gte: startDate,
            $lt: endDate,
          },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: groupFormat,
              date: '$bookingDate',
              timezone: 'Asia/Jakarta',
            },
          },
          bookings: { $sum: 1 },
          confirmedBookings: {
            $sum: {
              $cond: [{ $eq: ['$status', 'confirmed'] }, 1, 0],
            },
          },
          revenue: {
            $sum: {
              $cond: [
                { $eq: ['$status', 'confirmed'] },
                { $ifNull: ['$totalPrice', 0] },
                0,
              ],
            },
          },
        },
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          _id: 0,
          date: '$_id',
          bookings: 1,
          confirmedBookings: 1,
          revenue: 1,
        },
      },
    ]),
    Guide.countDocuments({ statusGuide: { $ne: 'cancelled' } }),
    Guide.countDocuments({ statusGuide: 'ongoing' }),
    User.countDocuments({ role: 'user' }),
    UserDelayed.countDocuments(),
  ]);

  res.status(200).json({
    status: 'sucsess',
    data: {
      pendingBooking: pendingCount || 0,
      confirmedBooking: confirmedCount || 0,
      cancelledBooking: cancelledCount || 0,
      finishedBooking: finishedCount || 0,
      revenueBooking: getRevenue[0]?.total || 0,
      totalBooking: totalBooking,
      getDataPerMonth,
      guideExistTotals,
      guideOnGoingTotals,
      userValidTotals,
      userDelayedTotals,
    },
  });
});

export const getAllValueBooking = catchAsync(async (req, res, next) => {
  const { page: limit, status, totals, date, group, name } = req.query || {};

  const page = Math.max(Number(limit) || 1, 1);
  const limits = 10;

  const sort = {};
  const match = {};
  const matchSearch = {};

  if (name) {
    matchSearch['searchUser'] = {
      $or: [
        { name: { $regex: name, $options: 'i' } },
        { email: { $regex: name, $options: 'i' } },
        { telphone: { $regex: name, $options: 'i' } },
      ],
    };
  } else {
    matchSearch.searchUser = {};
    matchSearch.name = {};
  }

  function handleSorts(value, key) {
    if (!value) {
      sort.createAt = -1;
      return {};
    }

    const split = value?.split('');
    const getIdx = split.findIndex((s) => s === '+' || s === '-');
    const opeartor = split[getIdx] === '-' ? '-1' : '+1';

    if (split) sort[key] = Number(opeartor);
  }

  if (status) {
    handleSorts(status, 'status');
    match.status = status.split(sort.status)[0];
  }
  handleSorts(totals, 'totalPrice');
  handleSorts(date, 'bookingDate');
  handleSorts(group, 'quantity');

  const bookings = await Booking.aggregate([
    { $match: match },
    {
      $lookup: {
        from: 'users',
        let: { userId: '$user' },
        pipeline: [
          {
            $match: {
              $expr: { $eq: ['$$userId', '$_id'] },
            },
          },

          { $match: matchSearch.searchUser },

          {
            $project: {
              role: 1,
              email: 1,
              telphone: 1,
              name: 1,
            },
          },
        ],
        as: 'user',
      },
    },

    { $unwind: '$user' },

    {
      $lookup: {
        from: 'tours',
        let: { idTour: '$tour' },
        pipeline: [
          {
            $match: {
              $expr: { $eq: ['$$idTour', '$_id'] },
            },
          },

          {
            $project: {
              name: 1,
              price: 1,
            },
          },
        ],
        as: 'tour',
      },
    },

    { $unwind: '$tour' },

    { $sort: sort },
    { $skip: (page - 1) * limits },
    { $limit: limits },
  ]);

  res.status(200).json({
    status: 'sucsess',
    messsage: 'Sucsess To Get Data',

    data: {
      bookings,
    },
  });
});

export const updateBooking = catchAsync(async (req, res, next) => {
  const { id: bookingId } = req.params;
  const { status, tourId } = req.body.value;

  const [getBookingUpdate, getTour] = await Promise.all([
    await Booking.findById(bookingId),
    await Tour.findById(tourId).populate('booking'),
  ]);

  const {
    quantity,
    user,
    payment,
    bookingDate,
    status: statusBooking,
  } = getBookingUpdate;
  const {
    booking,
    maxGroupSize,
    name,
    slot,
    soldOut,
    isPrivate,
    userPrivateId,
  } = getTour;

  const getAllQty = booking
    ?.filter((el) => el.status === 'confirmed')
    ?.reduce((acc, cur) => acc + cur.quantity, 0);

  if (statusBooking === 'ongoing' || statusBooking === 'finished')
    return next(
      new errorApp(
        'Tidak Bisa Membatalkan Booking Ini , status sudah finish atau sedang berjalan',
        400,
      ),
    );

  if (status === 'cancelled' && statusBooking !== 'cancelled') {
    if (statusBooking === 'confirmed') {
      const convertBookingDate = formatDate(bookingDate);
      const convertDateNow = formatDate(Date.now());

      const getUser = await User.findById(user);
      const { name, email } = getUser;

      await Promise.all([
        User.findByIdAndUpdate(user, { isActiveTrip: false }),
        SendEmailTrip({
          typeMesssage: 'cancelled',
          name,
          toEmail: email,
          bookingDate: convertBookingDate,
          quantity,
          dateNow: convertDateNow,
        }),
        Notification_CancelBooking_User({
          idUserHit: user,
          idBooking: bookingId,
          bookingDate: convertBookingDate,
          name,
          quantity,
          dateNow: convertDateNow,
        }),

        Tour.findByIdAndUpdate(tourId, {
          slot: slot + quantity,
          isBooking: slot + quantity === maxGroupSize ? false : true,
          soldOut: false,
          userPrivateId: userPrivateId.filter(
            (x) => x.toString() !== user.toString(),
          ),
        }),
        Booking.findByIdAndUpdate(bookingId, {
          status: 'cancelled',
          confirmAt: null,
          cancelAt: Date.now(),
          inviteActive: false,
          inviteCode: null,
          userJoined: [],
        }),
      ]);
    }
  }

  if (status === 'confirmed' && statusBooking !== 'confirmed') {
    const totalsAllBooking = getAllQty + quantity;

    if (totalsAllBooking > maxGroupSize)
      return next(
        new errorApp(
          'Jumlah Pesanan Melebihi Batas,Booking Tidak Bisa Di Konfirmasi',
        ),
      );

    if (totalsAllBooking === maxGroupSize)
      await Tour.findByIdAndUpdate(tourId, {
        soldOut: true,
      });

    if (soldOut) return next(new errorApp('Slot Tour Sudah Penuh', 400));

    const inviteCode = crypto.randomBytes(8).toString('hex');

    await Promise.all([
      Notification_ConfirmedBooking({
        bookingId,
        userId: user,
        bookingDate: formatDate(bookingDate),
        name,
        payment,
        quantity,
      }),

      Tour.findByIdAndUpdate(tourId, {
        slot: slot - quantity,
        isBooking: true,
      }),
      Booking.findByIdAndUpdate(bookingId, {
        status: 'confirmed',
        confirmAt: Date.now(),
        inviteActive: true,
        inviteCode,
        privateBooking:
          isPrivate &&
          userPrivateId?.some((s) => s?.toString() === user?.toString()),
      }),
    ]);
  }

  res.status(200).json({
    status: 'Sucsess',
  });
});
