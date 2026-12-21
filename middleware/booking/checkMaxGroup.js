import catchAsync from '../../helper/catchAsync.js';
import errorApp from '../../helper/errorQuery.js';
import { Address } from '../../models/model_address.js';
import { Tour } from '../../models/model_tour.js';
import { User } from '../../models/model_user.js';

export const chekingMaxGroup = catchAsync(async (req, res, next) => {
  const middlewareReq = req.user;
  const { tour, quantity, locationSelected } = req.body;

  const [getTour, getUser, getAddress] = await Promise.all([
    Tour.findById(tour),
    User.findById(middlewareReq._id),
    Address.exists({ _id: locationSelected, user: middlewareReq._id }),
  ]);

  if (!getAddress)
    return next(
      new errorApp('Alamat Tidak Ada , Silahkan Tambahkan Alamat dulu', 404),
    );

  const { soldOut, isActiveTripTour, slot, isPrivate } = getTour;

  if (isPrivate) {
    const check = getTour.userPrivateId.includes(middlewareReq._id);
    if (!check)
      return next(
        new errorApp(
          'Tidak Bisa Booking Tour Ini Anda Tidak Dizinkan Oleh Admin',
          401,
        ),
      );
  }

  if (soldOut || isActiveTripTour)
    return next(new errorApp('Slot Tour Sudah Penuh', 400));

  if (getUser.isActiveTrip) {
    return next(
      new errorApp(
        'Kamu Sudah Ada Pesanan Booking Aktif,Silahkan Batalkan Dulu ya',
        400,
      ),
    );
  } else
    await User.findByIdAndUpdate(middlewareReq._id, { isActiveTrip: true });

  if (quantity > slot) return next(new errorApp('Maximum Group Size', 400));

  next();
});
