# KrishiByawastha - AI Coding Agent Instructions

## Project Overview
KrishiByawastha is a full-stack agricultural marketplace platform connecting farmers and customers. The architecture separates **Backend** (Express.js + MongoDB) from **Frontend** (React + Vite + TailwindCSS).

## Core Architecture Patterns

### Backend Structure (Express.js + MongoDB)
- **Role-based routing**: Each user role (farmer, customer, admin) has dedicated route/controller subdirectories
  - `/api/farmer/*`, `/api/customer/*`, `/api/admin/*`
  - Global routes for auth (`/api/auth`), products (`/api/products`), profile (`/api/profile`)
- **Controller-Model-Route pattern**: Controllers handle business logic, models define MongoDB schemas
- **Middleware-based auth**: JWT tokens validated via `authenticateUser` middleware, role checks with `isAdmin`/`isCustomer`/`isFarmer`
- **MongoDB indexes**: Email, username, role fields are indexed for performance (User.js model)
- **Cron jobs**: Background tasks (orderCleanupCron.js) run via node-cron for expired order cleanup

### Frontend Structure (React + Vite)
- **React Query (TanStack)**: All data fetching uses `useMutation` and hooks pattern (`useLoginUserTan`, `useGlobalProductTan`)
- **Auth Context**: Centralized auth state via `AuthProvider.jsx`, stores token + user in localStorage
- **Axios interceptors**: Auto-attach JWT bearer tokens, handle 401/403/500 errors globally with toast notifications
- **Role-based pages**: `/pages/{Admin, Customer, Farmer}/` contain role-specific features

## Key Development Workflows

### Backend - Start Development
```bash
cd Backend
npm run dev  # Uses nodemon to auto-restart on file changes
# Server runs on http://localhost:5000 (configurable via .env PORT)
```

### Frontend - Start Development  
```bash
cd Frontend/krishibyawastha
npm run dev  # Vite dev server with HMR
# App runs on http://localhost:5173 (or next available port)
```

### Environment Setup
- **Backend**: Requires `.env` with `MONGODB_URI`, `JWT_SECRET`, `PORT` (default 5000)
- **Frontend**: Requires `.env` with `VITE_API_BASE_URL` (default http://localhost:5050/api)

## Critical Integration Points

### Authentication Flow
1. User registers via `/api/auth/register` (multipart: citizenship_pic file required)
2. System generates unique `username` (email_prefix + random digits, auto-increments if conflict)
3. Password hashed with bcrypt (10 rounds)
4. Login returns JWT token + user object → stored in localStorage
5. All requests auto-attach Bearer token via axios interceptor
6. Token validation happens in `authenticateUser` middleware before route handlers

### User Roles & Permissions
- **farmer**: Can list/create products, manage market prices, view orders
- **customer**: Can browse products, manage cart/favorites, place orders
- **admin**: Can moderate categories, products, market prices, orders
- Role validation checked via middleware chaining: `authenticateUser → isAdmin/isCustomer/isFarmer`

### Data Models (MongoDB)
Key schemas with important fields:
- **User**: username (unique, indexed), email (unique, indexed), role (enum: farmer/customer/admin, indexed), location, phone, citizenship, profilePic
- **Product**: name, description, price, category, farmer_id, images, availability
- **Order**: items, customer_id, farmer_id, status, timestamps
- **Cart/Favorite**: customer_id, product_id references
- **MarketPrice**: product_name, price, region, timestamp (for market analytics)

## Project-Specific Conventions

### File Naming & Organization
- Controllers: `*Controller.js` (e.g., `userController.js`)
- Routes: `*Routes.js` (e.g., `userRoutes.js`)
- Hooks: `use*Tan.js` with React Query (TanStack) suffix pattern
- Models: PascalCase matching MongoDB collection intent (e.g., `User.js`, `Product.js`)

### Error Handling Patterns
- **Backend**: Consistent JSON response format with `success` boolean and `message` field
  ```javascript
  res.status(400).json({ success: false, message: "Error details" })
  res.status(200).json({ success: true, data: {...}, message: "Success" })
  ```
- **Frontend**: Errors auto-toast via axios interceptor; handle specific status codes (401 → logout, 403 → warn access denied)

### Multer File Upload
- Configured in `middlewares/fileUpload.js`, used for citizenship verification during registration
- Files stored in `/uploads/` directory, paths saved in database
- Static route `/uploads` serves images: `app.use("/uploads", express.static(...))`

### API Response Format Consistency
All endpoints follow pattern:
```javascript
{
  success: boolean,
  message: string,
  data: { /* resource data */ },
  token?: string // for auth endpoints
}
```

## Common Tasks & Patterns

### Adding a New Farmer/Customer Feature
1. Create model in `Backend/models/` if needed
2. Create controller in `Backend/controllers/farmer/` (or customer)
3. Create routes in `Backend/routes/farmer/` mounting controller methods
4. Register routes in `Backend/index.js`: `app.use("/api/farmer/...", routes)`
5. Add auth middleware: `router.post(..., authenticateUser, isFarmer, controller.method)`
6. Create React Query hook in `Frontend/krishibyawastha/src/hooks/Farmer/`
7. Call hook in component, use `.mutate()` for mutations or await for queries

### Handling Token Expiration
- Frontend axios interceptor catches 401 errors → removes token from localStorage → redirects to login
- No manual token refresh logic needed; server sends 401 when token invalid

### Adding a Role Middleware
Check `Backend/middlewares/authorizeUser.js` for `isAdmin`/`isCustomer` pattern:
```javascript
exports.isFarmer = async (req, res, next) => {
    if (req.user && req.user.role == "farmer") {
        next()
    } else {
        return res.status(403).json({ success: false, message: "Farmer privilege required" })
    }
}
```

## Stack & Dependencies
- **Backend**: Express.js, MongoDB/Mongoose, JWT, bcrypt, multer, nodemailer, node-cron, nodemon
- **Frontend**: React 19, Vite, TailwindCSS, React Router v7, @tanstack/react-query, Axios, Formik+Yup, react-hot-toast
