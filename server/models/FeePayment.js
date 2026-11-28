import mongoose from "mongoose"

const feePaymentSchema = new mongoose.Schema(
  {
    hostelId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Hostel",
      required: true
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    items: [
      {
        feeTermId: { type: mongoose.Schema.Types.ObjectId },
        additionalIndex: { type: Number, default: null },
        balancePaymentId: { type: mongoose.Schema.Types.ObjectId, default: null },
        term: { type: String, required: true },
        type: { type: String, enum: ["initial", "additional", "balance"], required: true },
        title: { type: String, default: "" },
        amount: { type: Number, required: true }
      }
    ],
    totalAmount: {
      type: Number,
      required: true
    },
    paidAmount: {
      type: Number,
      required: true
    },
    dueAmount: {
      type: Number,
      default: 0
    },
    transactionDate: {
      type: String,
      default: ""
    },
    bankRefNo: {
      type: String,
      default: ""
    },
    proofUrl: {
      type: String,
      default: ""
    },
    proofId: {
      type: String,
      default: ""
    },
    status: {
      type: String,
      enum: ["due", "pending", "paid", "declined"],
      default: "pending"
    },
    declineReason: {
      type: String,
      default: ""
    }
  },
  { timestamps: true }
)

export default mongoose.model("FeePayment", feePaymentSchema)
