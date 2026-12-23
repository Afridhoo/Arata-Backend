import mongoose from 'mongoose';

const branchSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Nama cabang wajib diisi'],
    unique: true,
    trim: true,
  },
  telphone: String,
  postCode: {
    type: String,
    required: [true, 'Pos Code Masih Kosong'],
  },

  county: {
    type: String,
    required: [true, 'Kota / Kabupaten Masih Kosong'],
  },

  coordinates: {
    lat: {
      type: Number,
      required: [true, 'Kordinat Masih Kosong'],
    },
    lng: {
      type: Number,
      required: [true, 'Kordinat Masih Kosong'],
    },
  },

  descriptionLocation: {
    type: String,
    required: [true, 'Deskripsi Lokasi Masih Kosong'],
  },
  district: {
    type: String,
    required: [true, 'Kecamatan Masih Kosong'],
  },

  neighbourhood: {
    type: String,
    required: [true, 'Kelurahan Masih Kosong'],
  },

  state: {
    type: String,
    required: [true, 'Provinsi Masih Kosong'],
  },

  isActive: { type: Boolean, default: true },

  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: Date,
});

const Branch = mongoose.model('Branch', branchSchema);

export default Branch;
