import express from "express"
import jwt from "jsonwebtoken"
import {
  superAdminLogin,
  listHostels,
  approveHostel,
  declineHostel
} from "../controllers/superAdminController.js"

const router = express.Router()

const superAdminAuth = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1]
  if (!token) return res.status(401).json({ message: "No token provided" })

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    if (decoded.role !== "superadmin") {
      return res.status(403).json({ message: "Developer access required" })
    }
    req.superAdmin = decoded
    next()
  } catch {
    res.status(401).json({ message: "Invalid token" })
  }
}

router.post("/login", superAdminLogin)
router.get("/hostels", superAdminAuth, listHostels)
router.post("/hostels/:id/approve", superAdminAuth, approveHostel)
router.post("/hostels/:id/decline", superAdminAuth, declineHostel)

export default router
