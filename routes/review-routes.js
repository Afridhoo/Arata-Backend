import express from 'express';

import {
  chekingSearch,
  deleteOneById,
  getAllValue,
  updateOneById,
} from '../controller/controller_handler.js';
import { Review } from '../models/model.review.js';
import {
  DeleteReviewShared,
  PostOrEditReviewShared,
  PostReview,
} from '../controller/controller_review.js';
import { accsess, protect } from '../middleware/auth/authorization.js';

export const reviewRouter = express.Router({ mergeParams: true });

reviewRouter.use(protect);

reviewRouter
  .route('/')
  .get(getAllValue(Review))
  .post(accsess('user', 'admin'), PostReview);

reviewRouter
  .route('/shared')
  .post(accsess('user', 'admin'), PostOrEditReviewShared);

reviewRouter.route('/shared/:id').delete(DeleteReviewShared);

reviewRouter
  .route('/:id')
  .delete(chekingSearch(Review), deleteOneById(Review))
  .patch(chekingSearch(Review), updateOneById(Review));
