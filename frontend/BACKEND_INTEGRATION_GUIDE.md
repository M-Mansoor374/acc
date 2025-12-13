# Backend Integration Guide

## ✅ What Has Been Done

Your frontend is now fully connected to the MongoDB backend! Here's what was implemented:

### 1. **API Service** (`src/services/api.js`)
- Centralized API communication
- Automatic JWT token attachment to requests
- Methods for signup, login, and protected routes

### 2. **Authentication Utilities** (`src/utils/auth.js`)
- Token management (store, retrieve, validate)
- User data storage
- Authentication state checking
- Logout functionality

### 3. **Updated Signup Page** (`src/pages/SignupPage.jsx`)
- Connects to backend API: `POST /api/auth/signup`
- Sends: name, email, password
- Stores JWT token and user data in localStorage
- Shows error messages from backend

### 4. **Updated Login Page** (`src/pages/PortalPage.jsx`)
- Changed from "username" to "email" (matches backend)
- Connects to backend API: `POST /api/auth/login`
- Validates credentials against MongoDB
- Stores JWT token and user data

### 5. **Protected Routes** (`src/components/ProtectedRoute.jsx`)
- Now uses JWT token for authentication
- Checks actual token instead of just sessionStorage flag

---

## 🚀 How to Run Everything

### Step 1: Start MongoDB
Make sure MongoDB Compass is connected to `mongodb://localhost:27017`

### Step 2: Start Backend Server
```bash
cd backend
npm install  # If not already done
npm run dev
```

You should see:
```
✅ MongoDB connected successfully
🚀 Server is running on port 5000
```

### Step 3: Start Frontend
```bash
cd frontend
npm install  # If not already done
npm run dev
```

---

## 🔄 Complete User Flow

### **Signup Flow:**
1. User fills out signup form (Full Name, Email, Password)
2. Frontend sends to: `POST http://localhost:5000/api/auth/signup`
3. Backend:
   - Validates input
   - Checks if email exists
   - Hashes password with bcrypt
   - **Stores user in MongoDB** ✅
   - Generates JWT token (expires in 7 days)
4. Frontend:
   - Stores token in localStorage
   - Stores user data in localStorage
   - Redirects to dashboard

### **Login Flow:**
1. User enters email and password
2. Frontend sends to: `POST http://localhost:5000/api/auth/login`
3. Backend:
   - **Finds user in MongoDB by email** ✅
   - Compares password with hashed password
   - Generates JWT token if correct
4. Frontend:
   - Stores token in localStorage
   - Stores user data in localStorage
   - Redirects to dashboard

### **Protected Routes:**
- Every protected page checks for JWT token
- Token is sent with requests: `Authorization: Bearer <token>`
- If no token or invalid → redirect to login

---

## 📊 View Data in MongoDB Compass

After a user signs up:

1. Open **MongoDB Compass**
2. Connect to `mongodb://localhost:27017`
3. Find database: **`mern-auth`**
4. Open collection: **`users`**
5. You'll see all registered users with:
   - name
   - email
   - password (hashed with bcrypt - not readable)
   - xp, streak, medals (default values)
   - createdAt, updatedAt

---

## 🧪 Testing

### Test 1: Signup New User
```javascript
// Frontend form or use test-api.http in backend folder
POST http://localhost:5000/api/auth/signup
Content-Type: application/json

{
  "name": "Test User",
  "email": "test@example.com",
  "password": "password123"
}
```

**Expected:**
- User created in MongoDB
- Response with token and user data
- Frontend redirects to dashboard

### Test 2: Login with Registered User
```javascript
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "test@example.com",
  "password": "password123"
}
```

**Expected:**
- Backend finds user in MongoDB
- Validates password
- Returns token and user data
- Frontend redirects to dashboard

### Test 3: Login with Wrong Password
```javascript
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "test@example.com",
  "password": "wrongpassword"
}
```

**Expected:**
- Error: "Invalid email or password"
- No token returned
- User stays on login page

### Test 4: Signup with Duplicate Email
```javascript
POST http://localhost:5000/api/auth/signup
Content-Type: application/json

{
  "name": "Another User",
  "email": "test@example.com",  // Same email
  "password": "password456"
}
```

**Expected:**
- Error: "User with this email already exists"
- No duplicate user created

---

## 🔒 Security Features

✅ Passwords are hashed with bcrypt (10 salt rounds)  
✅ JWT tokens expire after 7 days  
✅ Protected routes require valid token  
✅ Password field never returned in responses  
✅ Input validation on both frontend and backend  

---

## 📁 File Structure

```
frontend/
├── src/
│   ├── services/
│   │   └── api.js                 ← API service (NEW)
│   ├── utils/
│   │   └── auth.js                ← Auth utilities (NEW)
│   ├── pages/
│   │   ├── SignupPage.jsx         ← Updated with backend integration
│   │   └── PortalPage.jsx         ← Updated with backend integration
│   ├── components/
│   │   └── ProtectedRoute.jsx     ← Updated to use JWT
│   └── App.jsx
└── .env                           ← Backend API URL (NEW)

backend/
├── controllers/
│   └── authController.js
├── models/
│   └── User.js
├── routes/
│   └── authRoutes.js
├── middleware/
│   └── authMiddleware.js
├── utils/
│   └── generateToken.js
└── server.js
```

---

## 🎯 What Happens When:

### User Signs Up:
1. Form data → Frontend validation
2. API call → Backend validation
3. Password hashing → bcrypt
4. **User saved → MongoDB** ✅
5. JWT generated → Backend
6. Token stored → Frontend localStorage
7. Redirect → Dashboard

### User Logs In:
1. Email + password → Frontend
2. API call → Backend
3. **User lookup → MongoDB (by email)** ✅
4. Password compare → bcrypt
5. JWT generated (if valid) → Backend
6. Token stored → Frontend localStorage
7. Redirect → Dashboard

### User Visits Protected Page:
1. Check token → localStorage
2. If valid → Show page
3. If invalid → Redirect to login

---

## 🛠️ Troubleshooting

### "Network Error" or "Failed to fetch"
- Backend server not running
- Check: `http://localhost:5000/health` should return success
- Make sure backend is on port 5000

### "MongoDB connection error"
- MongoDB not running
- Check MongoDB Compass connection
- Verify `.env` has correct `MONGODB_URI`

### "Invalid token" errors
- Clear localStorage: `localStorage.clear()`
- Logout and login again
- Check JWT_SECRET matches in backend `.env`

### User not appearing in MongoDB
- Make sure you're looking at correct database: `mern-auth`
- Check backend logs for errors
- Try signup again with different email

---

## 📝 Environment Variables

### Backend `.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/mern-auth
JWT_SECRET=my-super-secret-jwt-key-2024
```

### Frontend `.env`:
```env
VITE_API_URL=http://localhost:5000
```

---

## 🎉 Success Checklist

- [x] Backend server running on port 5000
- [x] MongoDB connected and running
- [x] Frontend running on Vite dev server
- [x] Signup creates user in MongoDB
- [x] Login validates against MongoDB
- [x] JWT tokens stored in localStorage
- [x] Protected routes require authentication
- [x] Data visible in MongoDB Compass

---

## 💡 Next Steps (Optional)

1. **Add Logout Button**
   ```javascript
   import { logout } from '../utils/auth';
   
   const handleLogout = () => {
     logout();
     navigate('/portal');
   };
   ```

2. **Show User Info on Dashboard**
   ```javascript
   import { getUser } from '../utils/auth';
   
   const user = getUser();
   console.log(user.name, user.email, user.xp);
   ```

3. **Update Profile/XP/Streak**
   - Add API endpoints for updating user data
   - Use JWT for authentication
   - Update MongoDB

4. **Error Handling**
   - Add toast notifications
   - Better error messages
   - Loading states

---

## 🔗 API Endpoints Summary

| Method | Endpoint | Purpose | Auth Required |
|--------|----------|---------|---------------|
| POST | `/api/auth/signup` | Register new user | No |
| POST | `/api/auth/login` | Login user | No |
| GET | `/api/auth/me` | Get current user | Yes (JWT) |

---

Need help? Check the browser console and backend terminal for error messages!

