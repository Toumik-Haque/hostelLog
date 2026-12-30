<div align="center">

<img src="./public/favicon.png" alt="hostelLog" width="64" height="64" />

# hostelLog

**Smart hostel attendance, fee management, and student records for AGEMC campus hostels.**

[![Live App](https://img.shields.io/badge/Live%20App-hostellog.netlify.app-8c52ff?style=for-the-badge)](https://hostellog.netlify.app)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com)

</div>

---

## Overview

**hostelLog** replaces manual paper registers for the three campus hostels of **Alipurduar Government Engineering and Management College (AGEMC)** with a fast, OTP-verified, real-time digital workflow.

## Key Features

### Hostellers (`#8c52ff` Violet Portal)
- **OTP-Verified Onboarding** — Register and sign in securely using your unique **Hostel ID** and email OTP.
- **Live IN / OUT Attendance** — Toggle Present/Absent status in real time with 12-hour revert protection.
- **Scheduled Attendance** — Schedule up to 2 upcoming status updates (IST) with automatic background execution.
- **Transparent Fees & Proofs** — View month-to-month fee terms, bank details, and UPI QR codes; submit 12-digit UTR payment proofs (supports partial payments).
- **Profile & Security** — 6x zoom-and-crop profile photo upload, password updates, and OTP password reset.

### Hostel Administration (`#a21caf` Plum Portal)
- **Live Overview** — Real-time Present vs. Absent headcount, food preference breakdown, and current-term fee collection summary.
- **Join & Profile Approvals** — Approve or decline incoming hosteller join requests and profile update requests.
- **Fee & Payment Management** — Configure room ranges, month-to-month fee terms, additional charges, and bank/UPI QR settings; verify or decline payment proofs across **Pending**, **Verified**, and **Due** tabs.
- **Session Management** — Log out from other devices or all devices via JWT `tokenVersion` rotation.

### Security, Notifications & Cleanup
- **JWT + `bcryptjs` + OTP** — Role-based protected routes and hashed credentials.
- **Web Push & Branded Emails** — Browser push notifications (`web-push`) and HTML transactional emails via **Brevo**.
- **Automatic 15-Day TTL Cleanup** — Read notifications and processed profile update requests automatically expire after 15 days.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React, Vite, React Router DOM, Axios, Bootstrap 5, `react-hot-toast` |
| **Backend** | Node.js, Express.js, MongoDB Atlas, Mongoose |
| **Auth & Media** | JWT, `bcryptjs`, ImageKit |
| **Messaging** | Brevo Transactional Email API, Web Push (`web-push`) |

---

## Getting Started

1. **Clone the repository**
   ```bash
   git clone https://github.com/Toumik-Haque/hostelLog.git
   cd hostelLog
   ```

2. **Configure environment variables**
   - Copy `.env.example` to `.env` in the root directory.
   - Copy `server/.env.example` to `server/.env` and fill in your MongoDB, JWT, Brevo, ImageKit, and VAPID keys.

3. **Install dependencies & run**
   ```bash
   npm install
   npm --prefix server install

   # Start backend & frontend in separate terminals
   npm --prefix server run dev
   npm run dev
   ```

---

## Author

**Toumik Haque**  
B.Tech CSE Student · Alipurduar Government Engineering and Management College  
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Toumik%20Haque-0A66C2?style=flat-square&logo=linkedin)](https://www.linkedin.com/in/toumik)

## License

Developed for educational and campus hostel management purposes.
