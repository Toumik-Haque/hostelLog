import mongoose from "mongoose"

const hostelSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: true
    },
    hostelLogId: {
      type: String,
      unique: true,
      sparse: true,
      trim: true
    },
    status: {
      type: String,
      enum: ["inactive", "active", "declined"],
      default: "inactive"
    },
    phone: {
      type: String,
      default: ""
    },
    address: {
      type: String,
      default: ""
    },
    roomStart: {
      type: Number,
      default: 101
    },
    roomEnd: {
      type: Number,
      default: 130
    }
  },
  {
    timestamps: true
  }
)

export default mongoose.model("Hostel", hostelSchema)
