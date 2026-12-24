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

### Live Updates
* Every open dashboard refreshes by itself, on all devices, as soon as anyone changes attendance, requests, fees, profiles or settings

### Security & Notifications
* JWT authentication & role-based protected routes
* Password hashing with `bcryptjs`
* Email OTP verification for registration, email updates, and password resets
* In-app inbox, with a device notification (Web Push) for every new message, even when the site is closed
* Admin announcements sent as device notifications to all users
* Branded HTML transactional emails via Brevo

Device notifications need `VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY` in the server environment. Create a pair once with `npx web-push generate-vapid-keys` in `server/`, and keep using the same pair: changing it disconnects every device until its user opens the site again.

### Search Engines
* The build writes the public pages (`/`, `/login`, `/register`) as ready HTML with their own title, description, share preview and structured data
* `robots.txt` and `sitemap.xml` are generated, dashboards are kept out of search results, and unknown addresses return a 404 page
* Page titles, descriptions and the site address are set in `src/seo.js`

A new route also needs a line in `public/_redirects`, or the live site answers it with the 404 page.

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

Frontend: https://hostellog.netlify.app

## Author

**Toumik Haque**  
B.Tech CSE Student  
Alipurduar Government Engineering and Management College

## License

This project is developed for educational and hostel management purposes.
