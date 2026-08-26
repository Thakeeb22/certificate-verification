# Edulog Certificate Verification System

A full-stack certificate management and verification system developed for **Edulog Global Resources and Consult**.

The system allows administrators to create and manage certificates, generate unique certificate IDs and QR codes, and provides a public verification page where anyone can verify the authenticity and current status of a certificate.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [System Architecture](#system-architecture)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Certificate Workflow](#certificate-workflow)
- [API Documentation](#api-documentation)
- [Environment Variables](#environment-variables)
- [Local Development](#local-development)
- [Deployment](#deployment)
- [Testing Checklist](#testing-checklist)
- [Security Considerations](#security-considerations)
- [Troubleshooting](#troubleshooting)
- [Future Improvements](#future-improvements)
- [Author & License](#author--license)

---

## Overview

The **Edulog Certificate Verification System** is a web-based platform designed to digitally manage and verify certificates. Instead of relying entirely on physical documents, recipients receive a unique certificate ID and QR code. 

When the QR code is scanned, the user is directed to a public verification page. The frontend communicates with the backend API, which checks the certificate against the MongoDB database and returns its current status (`Valid`, `Revoked`, or `Invalid`).

---

## Features

- **Admin Authentication**: Secure login with JWT-based authentication, protected routes, and automatic session expiration.
- **Individual & Bulk Creation**: Create single certificates or upload up to 100 participants at once.
- **Auto-Generated IDs**: Certificates receive a unique, sequential ID (e.g., `SSB-2026-001`).
- **QR Code Generation**: Each certificate gets a unique QR code linking directly to its public verification page.
- **Public Verification**: Anyone can verify a certificate instantly without logging in.
- **Status Management**: Administrators can revoke or permanently delete certificates.
- **Search & Dashboard**: Real-time search by ID or name, plus dashboard statistics (Total, Valid, Revoked).

---

## System Architecture

```text
                         USER
                          |
                  ┌───────▼────────┐
                  │     Vercel     │
                  │    Frontend    │
                  └───────┬────────┘
                          | API Requests
                  ┌───────▼────────┐
                  │     Render     │
                  │ Node/Express   │
                  │    Backend     │
                  └───────┬────────┘
                          | DB Queries
                  ┌───────▼────────┐
                  │    MongoDB     │
                  │    Database    │
                  └────────────────┘

## Technology Stack
Frontend: HTML5, CSS3, Vanilla JavaScript, Tailwind CSS, Vercel
Backend: Node.js, Express.js, JWT, bcrypt, qrcode package
Database: MongoDB, Mongoose
Deployment: GitHub, Vercel, Render, MongoDB Atlas
Project Structure
edulog-certificate-verification/
│
├── controllers/         # Business logic (adminController, certificateController)
├── middleware/          # Auth middleware (JWT verification)
├── models/              # Mongoose schemas (Admin, Certificate)
├── routes/              # API route definitions
├── public/              # Frontend assets
│   ├── admin/           # Admin HTML pages (login, dashboard, create, etc.)
│   ├── css/             # Compiled Tailwind CSS
│   ├── js/              # Frontend logic (config.js, verify.js, etc.)
│   ├── verify.html      # Public verification page
│   └── vercel.json      # Vercel routing configuration
├── qrcodes/             # Generated QR code images (served statically)
├── .env                 # Environment variables (DO NOT COMMIT)
├── .gitignore           
├── createAdmin.js       # Script to initialize the first admin user
├── package.json         
├── server.js            # Express entry point
└── README.md            

Certificate Workflow
Creation: Admin submits recipient details via the dashboard.
Processing: Backend validates data, generates a unique SSB-YYYY-NNN ID, and saves the record to MongoDB.
QR Generation: Backend generates a QR code containing the FRONTEND_URL/verify/{certificateId} and saves the image to the qrcodes/ directory.
Verification: A user scans the QR code, triggering a GET request to the public verification endpoint, which returns the certificate's current status.
API Documentation
⚠️ Note: Please verify all endpoint paths below against your actual certificateRoutes.js and adminRoutes.js files to ensure they match your current implementation.
Base URL: https://certificate-verification-1-1nx4.onrender.com
Admin Endpoints (Require JWT Authentication)
Method
Endpoint
Description
POST
/api/admin/login
Authenticate admin and receive JWT
POST
/api/certificates
Create a single certificate
POST
/api/certificates/bulk
Create multiple certificates (max 100)
GET
/api/certificates
Get all certificates
GET
/api/certificates/search?q=
Search by Certificate ID or Recipient Name
PATCH
/api/certificates/admin/:id/revoke
Revoke a specific certificate
DELETE
/api/certificates/admin/:id
Permanently delete a certificate and its QR image
Public Endpoints (No Authentication Required)
Method
Endpoint
Description
GET
/api/certificates/verify/:certificateId
Verify a certificate's authenticity and status
Environment Variables
Create a .env file in the root directory:

PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
BASE_URL=https://certificate-verification-1-1nx4.onrender.com
FRONTEND_URL=https://certificate-verification-ecru.vercel.app
Local Development
Clone the repository:
   git clone https://github.com/Thakeeb22/certificate-verification.git
   cd certificate-verification
   Install dependencies:
      npm install
      Set up environment variables: Create the .env file as shown above.
Create the first admin:
   node createAdmin.js
   Start the server:
      npm start
   # or npm run dev
   Access locally:
Admin Login: http://localhost:5000/admin/login.html
Public Verification: http://localhost:5000/verify.html
Deployment
Frontend (Vercel)
Connect the GitHub repository to Vercel.
Set the Root Directory to public/.
Ensure public/vercel.json is present for dynamic URL rewrites.
Update public/js/config.js with the production API_URL.
Backend (Render)
Connect the GitHub repository to Render as a Web Service.
Build Command: npm install
Start Command: node server.js
Add all Environment Variables (MONGO_URI, JWT_SECRET, BASE_URL, FRONTEND_URL) in the Render dashboard.
Database (MongoDB Atlas)
Ensure your MongoDB Atlas cluster is created and the Network Access IP whitelist includes 0.0.0.0/0 (or Render's specific IP).
Testing Checklist
Before issuing certificates publicly, verify the following:
MongoDB is connected and accessible.
Render backend is running without errors.
Vercel frontend is deployed and accessible.
Environment variables are correctly configured in Render.
API_URL in public/js/config.js points to the Render backend.
Admin login and dashboard function correctly.
Individual and bulk certificate creation work without errors.
Certificate IDs are generated in the correct SSB-YYYY-NNN format.
QR codes are generated and contain the correct Vercel verification URL (no localhost or undefined).
QR codes can be successfully scanned from a mobile device.
Public verification correctly displays Valid, Revoked, and Invalid statuses.
Certificate search and deletion function as expected.
.env is strictly excluded from the GitHub repository (.gitignore).
Security Considerations
Never commit .env: Ensure .env and node_modules/ are in .gitignore.
Protect JWT Secret: Never expose JWT_SECRET in frontend JavaScript.
Protect MongoDB Credentials: Never hardcode MONGO_URI in frontend files.
Route Protection: Ensure all certificate creation, modification, revocation, and deletion routes are protected by authMiddleware. Public verification must remain open.
Troubleshooting
Vercel returns 404: Check Vercel Root Directory settings, vercel.json, and file name casing.
QR contains undefined: Verify FRONTEND_URL is set correctly in Render environment variables. Redeploy backend and recreate the certificate.
QR image does not load: Verify BASE_URL is correct and the backend has app.use("/qrcodes", express.static(...)) configured.
Verification API fails: Check public/js/config.js to ensure API_URL points to the Render backend. Check Render logs for errors.
Admin page redirects to login: Clear browser localStorage and log in again to refresh the JWT.
Future Improvements
Persistent QR Storage: Migrate from Render filesystem to Cloudinary, AWS S3, or Cloudflare R2.
PDF Certificate Generation: Allow admins to generate and download branded PDF certificates.
Custom Branding: Support organization logos, signatures, and custom layouts.
Email Delivery: Automatically email certificates to recipients upon creation.
Advanced Admin Roles: Implement Super Admin, Staff, and Teacher roles with granular permissions.
Audit Logs: Track admin actions (logins, creations, revocations, deletions).
Pagination: Add pagination to the admin certificate table for large datasets.
Rate Limiting: Protect public verification endpoints from abuse.
Author & License
Developed for: Edulog Global Resources and Consult
Technology & Development by: MT TECH DESIGN
License:
This project is proprietary software developed for Edulog Global Resources and Consult. Unauthorized copying, redistribution, modification, or commercial use is not permitted without explicit permission from the project owner.