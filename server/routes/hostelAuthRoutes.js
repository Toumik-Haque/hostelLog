import express from "express"
import jwt from "jsonwebtoken"
import {
  registerHostel,
  loginHostel,
  getHostelMe,
  updateHostelLogId,
  getPendingStudents,
  approveStudent,
  declineStudent
} from "../controllers/hostelAuthController.js"

const router = express.Router()

const hostelAuth = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1]
  if (!token) return res.status(401).json({ message: "No token provided" })

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    if (!decoded.hostelId) {
      return res.status(403).json({ message: "Hostel access required" })
    }
    req.hostelId = decoded.hostelId
    next()
  } catch {
    res.status(401).json({ message: "Invalid token" })
  }
}

router.post("/register", registerHostel)
router.post("/login", loginHostel)
router.get("/me", hostelAuth, getHostelMe)
router.put("/hostel-id", hostelAuth, updateHostelLogId)
router.get("/pending-students", hostelAuth, getPendingStudents)
router.post("/students/:id/approve", hostelAuth, approveStudent)
router.post("/students/:id/decline", hostelAuth, declineStudent)

export default router
