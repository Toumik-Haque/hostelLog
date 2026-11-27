import bcrypt from "bcryptjs"
import Hostel from "../models/Hostel.js"
import User from "../models/User.js"

export async function migrateDefaultHostel() {
  try {
    const defaultEmail = "codesphereagemc@gmail.com"
    let defaultHostel = await Hostel.findOne({ email: defaultEmail })

    if (!defaultHostel) {
      const hashedPassword = await bcrypt.hash("12345678", 10)
      defaultHostel = await Hostel.create({
        name: "AGEMC Boys Hostel 2",
        email: defaultEmail,
        password: hashedPassword,
        hostelLogId: "AGEMC-BH2",
        status: "active"
      })
      console.log("Created default hostel: AGEMC Boys Hostel 2 (AGEMC-BH2)")
    }

    await User.updateMany(
      { $or: [{ hostelId: null }, { hostelId: { $exists: false } }] },
      {
        $set: {
          hostelId: defaultHostel._id,
          hostelLogId: defaultHostel.hostelLogId,
          status: "active"
        }
      }
    )
  } catch (err) {
    console.error("Default hostel migration error:", err.message)
  }
}
