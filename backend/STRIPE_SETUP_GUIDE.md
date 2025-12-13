# Stripe Payment Gateway Setup Guide

This guide will help you set up Stripe payment gateway integration for Acceptopia.

## Prerequisites

1. Stripe Account (sign up at https://stripe.com)
2. Node.js backend running
3. MongoDB database connected

## Step 1: Install Dependencies

Run the following commands to install Stripe packages:

```bash
# Backend
cd backend
npm install stripe

# Frontend
cd ../frontend
npm install @stripe/stripe-js @stripe/react-stripe-js
```

## Step 2: Get Stripe API Keys

1. Log in to your Stripe Dashboard: https://dashboard.stripe.com
2. Go to **Developers** → **API keys**
3. Copy your **Publishable key** and **Secret key**
4. For webhooks, go to **Developers** → **Webhooks** and create an endpoint

## Step 3: Create Subscription Products in Stripe

1. In Stripe Dashboard, go to **Products**
2. Click **Add Product**
3. Create a product named "Premium Subscription"
4. Set pricing:
   - Price: $9.99/month (or your preferred amount)
   - Billing period: Monthly
5. Copy the **Price ID** (starts with `price_...`)

## Step 4: Configure Environment Variables

### Backend (.env file)

Add these variables to your `backend/.env` file:

```env
# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_...your_secret_key_here
STRIPE_WEBHOOK_SECRET=whsec_...your_webhook_secret_here
FRONTEND_URL=http://localhost:5173

# Existing variables...
MONGODB_URI=mongodb://localhost:27017/mern-auth
JWT_SECRET=your_jwt_secret
PORT=5001
```

### Frontend (.env file)

Create or update `frontend/.env`:

```env
VITE_API_URL=http://localhost:5001
VITE_STRIPE_PREMIUM_PRICE_ID=price_...your_price_id_here
```

**Note:** Replace `price_...` with your actual Stripe Price ID from Step 3.

## Step 5: Set Up Webhook Endpoint

### For Local Development (using Stripe CLI):

1. Install Stripe CLI: https://stripe.com/docs/stripe-cli
2. Login: `stripe login`
3. Forward webhooks to local server:
   ```bash
   stripe listen --forward-to localhost:5001/api/payments/webhook
   ```
4. Copy the webhook signing secret (starts with `whsec_...`) and add it to your `.env` file

### For Production:

1. In Stripe Dashboard, go to **Developers** → **Webhooks**
2. Click **Add endpoint**
3. Enter your production URL: `https://yourdomain.com/api/payments/webhook`
4. Select events to listen for:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
5. Copy the webhook signing secret and add it to your production `.env` file

## Step 6: Test the Integration

1. Start your backend server:
   ```bash
   cd backend
   npm run dev
   ```

2. Start your frontend:
   ```bash
   cd frontend
   npm run dev
   ```

3. Test the flow:
   - Navigate to `/pricing` page
   - Click "Upgrade to Premium"
   - Use Stripe test card: `4242 4242 4242 4242`
   - Expiry: Any future date (e.g., 12/34)
   - CVC: Any 3 digits (e.g., 123)
   - ZIP: Any 5 digits (e.g., 12345)

## Step 7: Verify Webhook Events

Check your backend logs for webhook events. You should see:
- `✅ User [email] subscription activated` when payment succeeds
- `✅ User [email] subscription updated` when subscription changes
- `✅ User [email] subscription canceled` when subscription is canceled

## API Endpoints

### Create Checkout Session
```
POST /api/payments/create-checkout-session
Headers: Authorization: Bearer <token>
Body: { "priceId": "price_..." }
```

### Create Billing Portal Session
```
POST /api/payments/create-portal-session
Headers: Authorization: Bearer <token>
```

### Get Subscription Status
```
GET /api/payments/subscription-status
Headers: Authorization: Bearer <token>
```

### Webhook Endpoint
```
POST /api/payments/webhook
Headers: stripe-signature: <signature>
Body: <raw JSON from Stripe>
```

## User Model Updates

The User model now includes these Stripe-related fields:
- `subscription`: 'free' | 'premium'
- `stripeCustomerId`: Stripe customer ID
- `stripeSubscriptionId`: Stripe subscription ID
- `stripePriceId`: Stripe price ID
- `subscriptionStatus`: Subscription status from Stripe
- `subscriptionCurrentPeriodEnd`: End date of current billing period

## Troubleshooting

### Webhook not working?
- Ensure webhook endpoint URL is correct
- Check webhook signing secret matches your `.env` file
- Verify Stripe CLI is forwarding events (for local development)
- Check backend logs for webhook errors

### Payment not processing?
- Verify Stripe API keys are correct
- Check Price ID matches your Stripe product
- Ensure user is authenticated (JWT token present)
- Check browser console for frontend errors

### Subscription not updating?
- Verify webhook events are being received
- Check MongoDB connection
- Ensure User model has been updated with new fields
- Review backend logs for errors

## Security Notes

1. **Never commit** `.env` files with real API keys
2. Use **test keys** for development
3. Use **live keys** only in production
4. Keep webhook secrets secure
5. Always verify webhook signatures (handled automatically)

## Support

For Stripe-specific issues, refer to:
- Stripe Documentation: https://stripe.com/docs
- Stripe API Reference: https://stripe.com/docs/api
- Stripe Support: https://support.stripe.com

