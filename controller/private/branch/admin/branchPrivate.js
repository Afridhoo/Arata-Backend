import catchAsync from '../../../../helper/catchAsync.js';
import Branch from '../../../../models/model_branch.js';

export const GetBranch = catchAsync(async (req, res, next) => {
  const response = await Branch.aggregate([
    {
      $lookup: {
        from: 'tours',
        localField: '_id',
        foreignField: 'branch',
        as: 'TotalsTour',
      },
    },
    {
      $addFields: {
        countTour: { $size: '$TotalsTour' },
      },
    },

    { $unset: 'TotalsTour' },
  ]);
  res.status(200).json({
    status: 'sucsess',
    data: response,
  });
});

export const PostBranch = catchAsync(async (req, res, next) => {
  const { data } = req.body;

  const {
    postCode,
    county,
    coordinates,
    descriptionLocation,
    district,
    neighbourhood,
    state,
    name,
    telphone,
    _id,
  } = data;

  if (_id) {
    await Branch.findByIdAndUpdate(_id, {
      postCode,
      county,
      coordinates,
      descriptionLocation,
      district,
      neighbourhood,
      state,
      name,
      telphone,
      updatedAt: Date.now(),
    });
  } else {
    await Branch.create({
      postCode,
      county,
      coordinates,
      descriptionLocation,
      district,
      neighbourhood,
      state,
      name,
      telphone,
    });
  }

  res.status(204).send();
});
