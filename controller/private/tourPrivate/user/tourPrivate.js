import catchAsync from '../../../../helper/catchAsync.js';
import { Tour } from '../../../../models/model_tour.js';

export const GetTourPrivate = catchAsync(async (req, res, next) => {
  const middlewareReq = req.user;

  const checkIsExist = await Tour.findOne({
    isPrivate: true,
    userPrivateId: { $in: middlewareReq._id },
  });

  const getTour = checkIsExist ? await Tour.findById(checkIsExist) : {};

  res.status(200).json({
    status: 'sucsess',
    data: getTour,
  });
});
