import * as webpush from "web-push"
import PushSubscription from "../models/PushSubscription.js"

const HOUR = 60 * 60
const BATCH = 50

const dashboardPath = (recipientType) => (recipientType === "hostel" ? "/hostel" : "/user")

// Browsers only ever hand out addresses on these hosts. Anything else is refused,
// so a subscription can't be used to make this server call other addresses.
const PUSH_HOSTS = ["googleapis.com", "google.com", "push.services.mozilla.com", "notify.windows.com", "push.apple.com"]

export const isPushEndpoint = (endpoint) => {
  try {
    const url = new URL(endpoint)
    return url.protocol === "https:" && !url.port && PUSH_HOSTS.some((h) => url.hostname === h || url.hostname.endsWith(`.${h}`))
  } catch {
    return false
  }
}

// Read on use, because .env is loaded after this file is imported
export const pushPublicKey = () =>
  process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY ? process.env.VAPID_PUBLIC_KEY : null

const vapidDetails = () => ({
  subject: process.env.VAPID_SUBJECT || process.env.CLIENT_URL || "https://hostellog.netlify.app",
  publicKey: process.env.VAPID_PUBLIC_KEY,
  privateKey: process.env.VAPID_PRIVATE_KEY
})

async function deliver(sub, payload, options) {
  try {
    await webpush.sendNotification(
      { endpoint: sub.endpoint, keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth } },
      JSON.stringify(payload),
      { vapidDetails: vapidDetails(), timeout: 10000, urgency: "high", ...options }
    )
    return true
  } catch (err) {
    // 404 and 410 mean the browser dropped this subscription for good
    if (err.statusCode === 404 || err.statusCode === 410) {
      await PushSubscription.updateMany({ endpoint: sub.endpoint }, { $set: { expiredAt: new Date() } })
    } else {
      console.error("Push error:", err.statusCode || "", err.message)
    }
    return false
  }
}

// Tells a user's devices that the inbox has something new, without saying what it is
export async function pushInboxAlert(recipientType, recipientId) {
  if (!pushPublicKey()) return
  try {
    const subs = await PushSubscription.find({ recipientType, recipientId, expiredAt: null }).lean()
    const payload = {
      title: "New message in your inbox",
      body: "You received something on hostelLog. Open your inbox to check it.",
      url: `${dashboardPath(recipientType)}?inbox=1`,
      tag: "inbox"
    }
    await Promise.all(subs.map((s) => deliver(s, payload, { TTL: 72 * HOUR, topic: "inbox" })))
  } catch (err) {
    console.error("Push error:", err.message)
  }
}

// A browser signed in to two accounts should get an announcement once
const uniqueDevices = async () => {
  const subs = await PushSubscription.find({ expiredAt: null }).sort({ updatedAt: -1 }).lean()
  return [...new Map(subs.map((s) => [s.endpoint, s])).values()]
}

export const countDevices = async () => (await PushSubscription.distinct("endpoint", { expiredAt: null })).length

export async function pushToEveryone({ title, message }) {
  const devices = await uniqueDevices()
  const tag = `announcement-${Date.now()}`
  let sent = 0
  for (let i = 0; i < devices.length; i += BATCH) {
    const results = await Promise.all(
      devices.slice(i, i + BATCH).map((s) =>
        deliver(s, { title, body: message, url: dashboardPath(s.recipientType), tag }, { TTL: 24 * HOUR })
      )
    )
    sent += results.filter(Boolean).length
  }
  return { devices: devices.length, sent }
}

// Approval creates a new account record, so its devices have to follow it.
// Never throws: the approval has already been saved by then.
export async function movePushDevices(recipientType, fromId, toId) {
  try {
    await PushSubscription.updateMany({ recipientType, recipientId: fromId }, { $set: { recipientId: toId } })
  } catch (err) {
    console.error("Push error:", err.message)
  }
}

export async function removePushDevices(recipientType, recipientId) {
  try {
    await PushSubscription.deleteMany({ recipientType, recipientId })
  } catch (err) {
    console.error("Push error:", err.message)
  }
}
