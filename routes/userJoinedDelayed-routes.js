import express from 'express';
import { accsess, protect } from '../middleware/auth/authorization.js';
import {
  AcceptUserJoined,
  CreateUserJoinedDelayed,
  DeleteUserAccept,
  GetUserJoinedDelayedUserInvite,
} from '../controller/controller_userJoinedDelayed.js';

export const userJoinedDelayedRouter = express.Router();
userJoinedDelayedRouter.use(protect);

userJoinedDelayedRouter
  .route('/')
  .post(accsess('user', 'admin'), CreateUserJoinedDelayed);

userJoinedDelayedRouter
  .route('/UserJoined')
  .get(accsess('user', 'admin'), GetUserJoinedDelayedUserInvite);

userJoinedDelayedRouter
  .route('/acceptUserJoined')
  .post(accsess('user', 'admin'), AcceptUserJoined)
  .delete(accsess('user', 'admin'), DeleteUserAccept);
