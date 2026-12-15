# Anupama Foundation — MERN Stack NGO Platform

Full-stack **MERN** (**MongoDB + Express.js + React + Node.js**) + **Tailwind CSS** + **TypeScript** platform for **Anupama Foundation**.

## Architecture
- **`backend/`**: Node.js + Express.js REST API (`PORT=5000`), Mongoose schemas (MongoDB), JWT HTTP-only cookie RBAC authentication, Razorpay Checkout order/HMAC-SHA256 verification & webhook handler, and Cloudinary media uploads.
- **`frontend/`**: React 19 + Vite + React Router DOM + Tailwind CSS v4 + Lucide React + Framer Motion (`PORT=5173`, proxying `/api/*` and `/uploads/*` to `http://localhost:5000`).

## Local Development

### 1. Start the Express Backend
```bash
cd backend
cp .env.example .env
# Configure MONGODB_URI, RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET, CLOUDINARY_*, JWT_SECRET
npm install
npm run dev
```

### 2. Start the React + Vite Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Open `http://localhost:5173`.
