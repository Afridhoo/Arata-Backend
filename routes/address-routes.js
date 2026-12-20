import express from 'express';
import { protect } from '../middleware/auth/authorization.js';
import { DeleteAddress, GetMeAddress, PostAddress } from '../controller/controller_address.js';

export const addressRouter = express.Router();

addressRouter.use(protect);
addressRouter.route('/').get(GetMeAddress).post(PostAddress);
addressRouter.route("/:id").delete(DeleteAddress)