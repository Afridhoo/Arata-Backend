import mongoose from 'mongoose';

const addressSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: [true, 'user still empty'],
  },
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

  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: Date,

  typeLocation: {
    type: String,
    enum: ['rumah', 'kantor'],
  },
});

export const Address = mongoose.model('Address', addressSchema);
