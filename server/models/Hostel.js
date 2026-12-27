import mongoose from "mongoose"
import { hidePassword } from "../utils/hidePassword.js"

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
    tokenVersion: {
      type: Number,
      default: 0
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
    },
    paymentSettings: {
      accountName: { type: String, default: "" },
      accountNumber: { type: String, default: "" },
      upiId: { type: String, default: "" },
      ifsc: { type: String, default: "" },
      bankName: { type: String, default: "" },
      branchName: { type: String, default: "" }
    },
    feeTerms: [
      {
        term: { type: String, required: true },
        amount: { type: Number, required: true },
        additionalAmounts: [
          {
            title: { type: String, required: true },
            amount: { type: Number, required: true }
          }
        ]
      }
    ]
  },
  {
    timestamps: true, toJSON: hidePassword
  }
)

export default mongoose.model("Hostel", hostelSchema)
