import express from 'express';

import { insertParams } from '../controller/controller_handler.js';

import {
  getAllValueBooking,

  getRevenueBooking,
  updateBooking,
} from '../controller/private/booking/admin/bookingPrivate.js';
import {
  cancelBookingById,
  getUserBooking,
  oneBookingMe,
  postBookingMe,
} from '../controller/private/booking/user/bookingPrivate.js';
import { chekingMaxGroup } from '../middleware/booking/checkMaxGroup.js';
import { accsess, protect } from '../middleware/auth/authorization.js';

export const bookingRouter = express.Router({ mergeParams: true });

bookingRouter.use(protect);
bookingRouter
  .route('/')
  .get(accsess('admin'), getAllValueBooking)
  .post(accsess('user', 'admin'), insertParams, chekingMaxGroup, postBookingMe);



bookingRouter.route('/getRevenue').get(accsess('admin'), getRevenueBooking);
bookingRouter.route('/meBooking').get(accsess('user', 'admin'), getUserBooking);
bookingRouter
  .route('/cancel/:id')
  .patch(accsess('user', 'admin'), cancelBookingById);

bookingRouter
  .route('/:id')
  .patch(accsess('admin'), updateBooking)
  .get(accsess('user', 'admin'), oneBookingMe);
