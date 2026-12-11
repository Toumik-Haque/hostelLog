# hostelLog

**hostelLog** is a hostel management platform built for the three campus hostels of **Alipurduar Government Engineering and Management College (AGEMC)**. It replaces manual paper registers with real-time attendance tracking, OTP-verified onboarding, and transparent fee proof management.

## Features

### Hostellers
* Account registration & sign-in with Email OTP verification and unique Hostel ID
* Live `IN` / `OUT` attendance status toggle and food preference tracking
* Transparent fee dashboard: view month-to-month fee terms, bank details, and UPI QR codes
* Submit payment proofs (supports full and partial payments) and track verification status
* Profile management with 6x crop-and-zoom photo upload, photo preview actions, and password change / OTP reset
* Hosteller-specific violet theme (`#8c52ff`)

### Hostel Administration
* Approve or decline incoming hosteller join requests
* Live overview of present (`IN`) vs. away (`OUT`) hostellers and food preference counts
* Configure room number ranges, month-to-month fee terms, additional charges, and bank/UPI payment settings
* Verify or decline submitted hosteller payment proofs
* Hostel-specific plum-magenta theme (`#a21caf`)

### Security & Notifications
* JWT authentication & role-based protected routes
* Password hashing with `bcryptjs`
* Email OTP verification for registration, email updates, and password resets
* In-app notifications and branded HTML transactional emails via Brevo

## Tech Stack

### Frontend
* React
* Vite
* React Router DOM
* Axios
* Bootstrap 5

### Backend & Services
* Node.js & Express.js
* MongoDB Atlas & Mongoose
* JWT & `bcryptjs`
* ImageKit (profile photos & payment proofs)
* Brevo Transactional Email API

## Live Application

Frontend: https://hostellog.vercel.app

## Author

**Toumik Haque**  
B.Tech CSE Student  
Alipurduar Government Engineering and Management College

## License

This project is developed for educational and hostel management purposes.
