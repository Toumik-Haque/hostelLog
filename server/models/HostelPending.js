import mongoose from "mongoose"

const hostelPendingSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    status: { type: String, enum: ["inactive", "declined"], default: "inactive" }
  },
  { timestamps: true }
)

export default mongoose.model("HostelPending", hostelPendingSchema, "hostels-pending")
