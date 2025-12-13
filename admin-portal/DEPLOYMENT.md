# 🚀 Admin Portal Deployment Guide

## Vercel Deployment Instructions

### 1. Environment Variables Setup

In your Vercel project settings, add the following environment variable:

**Variable Name:** `VITE_ADMIN_API_URL`  
**Value:** `https://your-backend-server.com/api/admin`

Replace `your-backend-server.com` with your actual backend server URL.

#### Steps:
1. Go to your Vercel project dashboard
2. Navigate to **Settings** → **Environment Variables**
3. Add new variable:
   - **Key:** `VITE_ADMIN_API_URL`
   - **Value:** Your production backend URL (e.g., `https://api.yourdomain.com/api/admin`)
   - **Environment:** Production, Preview, Development (select all)
4. Click **Save**
5. Redeploy your application

### 2. Backend CORS Configuration

Update your backend `.env` file to include your Vercel URL:

```env
CORS_ORIGIN=https://your-vercel-app.vercel.app,http://localhost:5174
```

Or if you have a custom domain:
```env
CORS_ORIGIN=https://admin.yourdomain.com,http://localhost:5174
```

**Important:** 
- Separate multiple origins with commas
- No spaces after commas
- Include `http://localhost:5174` for local development

### 3. Backend Server Requirements

Make sure your backend server:
- ✅ Is accessible via HTTPS
- ✅ Has CORS properly configured
- ✅ Has the correct `CORS_ORIGIN` environment variable set
- ✅ Is running and accessible from the internet

### 4. Testing the Deployment

After deployment:

1. **Check Environment Variable:**
   - Open browser console on your Vercel deployment
   - Check if API calls are going to the correct URL
   - Look for CORS errors in the console

2. **Common Issues:**

   **Issue: "Failed to fetch"**
   - Check if backend server is running
   - Verify `VITE_ADMIN_API_URL` is set correctly in Vercel
   - Check backend CORS configuration includes your Vercel URL
   - Check browser console for specific error messages

   **Issue: CORS Error**
   - Ensure backend `CORS_ORIGIN` includes your Vercel URL
   - Restart backend server after updating `.env`
   - Check backend logs for CORS errors

   **Issue: 401 Unauthorized**
   - Token might be expired
   - Clear browser storage and login again
   - Check if JWT_SECRET matches between environments

### 5. Production Checklist

- [ ] Set `VITE_ADMIN_API_URL` in Vercel environment variables
- [ ] Update backend `CORS_ORIGIN` to include Vercel URL
- [ ] Ensure backend is accessible via HTTPS
- [ ] Test login functionality
- [ ] Test API calls from deployed frontend
- [ ] Check browser console for errors
- [ ] Verify all API endpoints are working

### 6. Custom Domain Setup

If using a custom domain:

1. Add custom domain in Vercel
2. Update `CORS_ORIGIN` in backend to include custom domain
3. Update `VITE_ADMIN_API_URL` if needed (usually not required)

### 7. Troubleshooting

**Network Error:**
```
Failed to connect to server
```
- Check backend server status
- Verify API URL is correct
- Check firewall/security settings

**CORS Error:**
```
Access to fetch at '...' from origin '...' has been blocked by CORS policy
```
- Add your Vercel URL to backend `CORS_ORIGIN`
- Restart backend server
- Check backend CORS middleware

**401 Unauthorized:**
```
Unauthorized access
```
- Token expired - login again
- Check JWT_SECRET matches
- Verify token is being sent in headers

### 8. Support

If issues persist:
1. Check browser console for detailed errors
2. Check backend server logs
3. Verify all environment variables are set correctly
4. Test backend API directly (using Postman/curl)

---

**Note:** After updating environment variables in Vercel, you must redeploy for changes to take effect.

