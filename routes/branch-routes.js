import express from 'express';
import { accsess, protect } from '../middleware/auth/authorization.js';
import {
  GetBranch,
  PostBranch,
} from '../controller/private/branch/admin/branchPrivate.js';

export const branchRouter = express.Router();

branchRouter.use(protect);
branchRouter
  .route('/')
  .get(accsess('admin'), GetBranch)
  .post(accsess('admin'), PostBranch);
