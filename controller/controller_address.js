import catchAsync from '../helper/catchAsync.js';
import errorApp from '../helper/errorQuery.js';
import { Address } from '../models/model_address.js';

export const GetMeAddress = catchAsync(async (req, res, next) => {
  const middlewareReq = req.user;
  const response = await Address.find({ user: middlewareReq._id });

  res.status(200).json({
    status: 'sucsess',
    data: response,
  });
});

export const PostAddress = catchAsync(async (req, res, next) => {
  const { data } = req.body;
  const middlewareReq = req.user;

  const {
    postCode,
    county,
    coordinates,
    descriptionLocation,
    district,
    neighbourhood,
    state,
    typeLocation,
    _id,
  } = data;

  if (_id) {
    const checkIsExist = await Address.exists({ _id, user: middlewareReq._id });
    if (!checkIsExist)
      return next(new errorApp('Tidak Bisa Mengedit Alamat ini', 401));

    await Address.findByIdAndUpdate(_id, {
      postCode,
      county,
      coordinates,
      descriptionLocation,
      district,
      neighbourhood,
      state,
      typeLocation,
      updatedAt: Date.now(),
    });
  }

  if (!_id) {
    const checkCount = await Address.countDocuments({
      user: middlewareReq._id,
    });
    
    if (checkCount >= 3)
      return next(
        new errorApp(
          'Tidak Bisa Menambahkan Alamat Baru , Maximal 3 Alamat',
          400,
        ),
      );

    await Address.create({
      postCode,
      county,
      coordinates,
      descriptionLocation,
      district,
      neighbourhood,
      state,
      typeLocation,
      user: middlewareReq._id,
    });
  }

  res.status(204).send();
});

export const DeleteAddress = catchAsync(async (req, res, next) => {
  const middlewareReq = req.user;
  const { id } = req.params;

  const checkIsExist = await Address.exists({
    _id: id,
    user: middlewareReq._id,
  });

  if (!checkIsExist)
    return next(new errorApp('Tidak Bisa Menghapus Lokasi Ini', 404));

  await Address.findByIdAndDelete(id);

  res.status(204).send();
});
