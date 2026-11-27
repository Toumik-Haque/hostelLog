import mongoose from "mongoose"

const siteSettingSchema = new mongoose.Schema(
  {
    key: { type: String, unique: true, default: "global" },
    underConstruction: { type: Boolean, default: false },
    message: { type: String, default: "We are upgrading hostelLog. Please check back shortly." }
  },
  { timestamps: true }
)

export default mongoose.model("SiteSetting", siteSettingSchema)
