import express from "express"
import jwt from "jsonwebtoken"
import User from "../models/User.js"
import UserPending from "../models/UserPending.js"

// Live updates. Every visible page keeps one request open here. After any successful change
// the server writes "change" to the pages it concerns, and they load their data again.
// No data travels on this connection, so it can't show anyone something they may not see.

const HEARTBEAT = 25000
const GATHER = 150 // a bulk action makes many changes at once; pages hear about them once
const EVERYONE = "everyone"
const ADMIN = "admin"

const pages = new Set() // { res, topic }

const readToken = (req) => {
  try {
    return jwt.verify(req.headers.authorization?.split(" ")[1] || "", process.env.JWT_SECRET)
  } catch {
    return null
  }
}

// Pages are grouped by hostel. Visitors who are not signed in only hear site-wide changes.
const topicOf = async (auth) => {
  if (auth?.role === "superadmin") return ADMIN
  if (auth?.hostelId) return String(auth.hostelId)
  if (auth?.id) {
    const student = (await User.findById(auth.id).select("hostelId").lean()) || (await UserPending.findById(auth.id).select("hostelId").lean())
    if (student?.hostelId) return String(student.hostelId)
  }
  return null
}

const waiting = new Set()
let timer = null

const flush = () => {
  timer = null
  const topics = new Set(waiting)
  waiting.clear()
  for (const page of pages) {
    // The admin sees every hostel, so any change concerns them
    if (topics.has(EVERYONE) || page.topic === ADMIN || topics.has(page.topic)) page.res.write("change\n")
  }
}

const announceChange = (topic) => {
  waiting.add(topic)
  timer ||= setTimeout(flush, GATHER)
}

setInterval(() => {
  for (const page of pages) page.res.write("ping\n")
}, HEARTBEAT).unref()

export const liveRoute = express.Router()

liveRoute.get("/live", async (req, res) => {
  try {
    const topic = await topicOf(readToken(req))
    if (req.destroyed || res.destroyed) return
    res.writeHead(200, {
      "Content-Type": "text/event-stream; charset=utf-8", // proxies pass this type on at once
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no"
    })
    res.write("ready\n")
    const page = { res, topic }
    pages.add(page)
    res.on("close", () => pages.delete(page))
  } catch (err) {
    if (!res.headersSent) res.status(500).json({ message: err.message })
  }
})

// Requests that don't change anything other people can see
const QUIET = /\/(login|admin-login|login-hostel|login-student|send-otp|verify-otp|forgot-password|change-password|contact|announcement|push\/subscribe|push\/unsubscribe)\/?$/

// Goes before the other routes, so it covers all of them, including ones added later
export const liveUpdates = async (req, res, next) => {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method) || QUIET.test(req.path)) return next()
  let topic = null
  try {
    // Looked up first: the request may delete the account it was made with
    const auth = readToken(req)
    topic = await topicOf(auth)
  } catch (err) {
    console.error("Live update error:", err.message)
  }
  // Admin actions and registrations can concern any hostel
  if (!topic || topic === ADMIN) topic = EVERYONE
  res.on("finish", () => {
    if (res.statusCode < 400) announceChange(topic)
  })
  next()
}
