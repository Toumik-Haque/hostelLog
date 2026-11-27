import mongoose from "mongoose"
import User from "../models/User.js"

const modelCache = {}

export function getHostellerModel(hostelLogId) {
  const safeId = (hostelLogId || "DEFAULT").replace(/[^a-zA-Z0-9_-]/g, "_")
  const collectionName = `hostels.${safeId}.hostellers`

  if (!modelCache[collectionName]) {
    modelCache[collectionName] = mongoose.model(
      collectionName,
      User.schema,
      collectionName
    )
  }

  return modelCache[collectionName]
}
