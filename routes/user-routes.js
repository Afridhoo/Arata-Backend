import express from 'express';
import {
  updateUser,
  getStatsMe,
  convertImageUser,
  findUserBy,
  getTrip,
  getUserAndBooking,
  getAccountMe,
} from '../controller/controller_user.js';

import {
  forgotPassword,
  login,
  loginByGoogle,
  logOut,
  otpAuthRegister,
  resetPassword,
  updatePassword,
} from '../controller/controller_auth.js';

import { uploadImageUser } from '../helper/multer.js';
import { accsess, protect } from '../middleware/auth/authorization.js';
import { getTripShared } from '../controller/public/tripShared.js';
import {
  getLocationAddress,
  getLocationAddressReverseGeocoding,
} from '../Api/ApiGeoapify.js';

export const userRouter = express.Router();
userRouter.route('/signup').post(otpAuthRegister);

userRouter.route('/login').post(login);
userRouter.route('/logOut').post(logOut);

userRouter.route('/loginByGoogle').post(loginByGoogle);

userRouter.route('/forgotPassword').post(forgotPassword);
userRouter.route('/resetPassword/:token').patch(resetPassword);

userRouter.route('/getTripShared/:id').get(getTripShared);
userRouter.use(protect);
userRouter.route('/getAccount').get(getAccountMe);
userRouter.route('/getStatsMe').get(getStatsMe);
userRouter.route('/updatePassword').patch(updatePassword);
userRouter
  .route('/updateAccount')
  .patch(uploadImageUser, convertImageUser, updateUser);

userRouter.route('/getUser').get(accsess('admin'), findUserBy);

userRouter
  .route('/searchLocationMe')
  .get(accsess('user', 'admin'), getLocationAddress);

userRouter
  .route('/getLocationMeReverseGeocoding')
  .get(accsess('user', 'admin'), getLocationAddressReverseGeocoding);

userRouter.route('/getTripMe').get(accsess('user', 'admin'), getTrip);

userRouter
  .route('/getUserAndBooking/:userId')
  .get(accsess('guide'), getUserAndBooking);
