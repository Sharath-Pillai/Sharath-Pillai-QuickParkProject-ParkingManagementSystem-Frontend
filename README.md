# QuickPark

QuickPark is a full-stack parking platform designed to make urban parking easier for everyone. Drivers can find and book parking quickly, owners can list and manage their spaces, and admins can oversee the whole system with role-based dashboards.

## Features

- Smart parking search by location, city, and vehicle type
- Secure booking flow for drivers with payment integration
- Owner dashboard to add, manage, and monitor parking spaces
- Earnings and booking insights for space owners
- Admin tools for verifying owners, listings, and bookings
- Role-based access control (RBAC) for users, owners, and admins
- Database-backed workflows with MongoDB integration
- Interactive map-based parking discovery for a more realistic experience
- Clean, modern UI with smooth animations and a polished experience

## Tech Stack

### Frontend

- React + Vite
- React Router for multi-role navigation
- Tailwind CSS for modern styling
- Framer Motion for UI transitions
- Lucide icons and interactive map-based parking discovery

### Backend

- Node.js + Express
- MongoDB + Mongoose for database integration
- JWT authentication with bcrypt
- Payment gateway integration for booking transactions
- CORS, rate limiting, and security headers for a more production-ready API

## What Makes It Stand Out

This is more than a basic demo app. It combines booking, payments, map-based discovery, database persistence, and role-based access into a complete multi-role parking platform.

## Quick Start

```bash
cd Backend
npm install
npm run start
```

```bash
cd Frontend
npm install
npm run dev
```
