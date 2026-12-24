import mongoose from "mongoose"
import { hidePassword } from "../utils/hidePassword.js"

const adminSchema = new mongoose.Schema({

  username: {
    type: String,
    required: true,
    unique: true
  },

  password: {
    type: String,
    required: true
  }

}, { toJSON: hidePassword })

export default mongoose.model('Admin', adminSchema)