import mongoose from "mongoose"

const userPendingSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    rollNo: { type: String, required: true, trim: true },
    hostelLogId: { type: String, required: true, trim: true },
    hostelId: { type: mongoose.Schema.Types.ObjectId, ref: "Hostel", required: true },
    password: { type: String, required: true },
    status: { type: String, enum: ["inactive", "declined"], default: "inactive" }
  },
  { timestamps: true }
)

export default mongoose.model("UserPending", userPendingSchema, "users-pending")
