import express from 'express';
import { accsess, protect } from '../middleware/auth/authorization.js';
import {
  DeletePickupPointUser,
  PostPickupPointUser,
} from '../controller/private/pickupPointUser/admin/pickupPointUserAdmin.js';
import { GetPickupPointMe } from '../controller/private/pickupPointUser/user/pickupPointUserAdmin.js';

export const pickupPointUserRouter = express.Router();

pickupPointUserRouter.use(protect);
pickupPointUserRouter.route('/').post(accsess('admin'), PostPickupPointUser);
pickupPointUserRouter.route('/me').get(GetPickupPointMe);
pickupPointUserRouter
  .route('/:id')
  .delete(accsess('admin'), DeletePickupPointUser);
