import express from 'express';

import {
  getDocById,
  getDocumentationMe,
} from '../controller/private/documentation/docPrivate.js';
import { accsess, protect } from '../middleware/auth/authorization.js';
import { getHistoriesByInviteId } from '../controller/private/documentation/docPublic.js';

export const documentationRouter = express.Router();
documentationRouter
  .route('/getDocShared/:idTour/shared/:idShared')
  .get(getHistoriesByInviteId);

documentationRouter.use(protect);
documentationRouter
  .route('/getDocMe')
  .get(accsess('user', 'admin'), getDocumentationMe);

documentationRouter
  .route('/getDocMe/:id')
  .get(accsess('user', 'admin'), getDocById);
