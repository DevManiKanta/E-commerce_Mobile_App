# Testing Guide - E-Commerce Mobile App

## 🧪 Testing Checklist

### 1. Authentication Flow
- [ ] Open app and navigate to cart
- [ ] Click "Place Order" without logging in
- [ ] OTP modal should appear
- [ ] Enter 10-digit phone number
- [ ] Click "Send OTP"
- [ ] Verify OTP sent successfully (toast notification)
- [ ] Enter OTP (4-8 digits)
- [ ] Click "Verify & Login"
- [ ] Should redirect to address selector

### 2. Address Management
- [ ] After login, address selector modal should appear
- [ ] If no addresses exist, should show "Add Address" option
- [ ] Click "Add Address"
- [ ] Fill in address details:
  - Name
  - Phone (10 digits)
  - Address
  - City
  - State
  - Pincode (6 digits)
- [ ] Click "Save Address"
- [ ] Address should appear in list
- [ ] Select address and click "Confirm"
- [ ] Should show success toast: "Address Confirmed"

### 3. Payment Method Selection
- [ ] After address selection, payment method modal should appear
- [ ] Modal should show "Select Payment Method"
- [ ] Only enabled payment methods should be displayed
- [ ] Currently only Razorpay should be enabled (from API)
- [ ] Click on Razorpay

### 4. Razorpay Payment (Mobile)
- [ ] Payment loader should appear with "Creating order..." message
- [ ] After 2 seconds, should show "Order placed successfully!"
- [ ] Order success modal should appear with:
  - Success icon (checkmark circle)
  - "Order Placed Successfully!" title
  - Confirmation details
  - "Continue Shopping" button with shopping bag icon
- [ ] Click "Continue Shopping"
- [ ] Should redirect to home page
- [ ] Cart should be cleared

### 5. Razorpay Payment (Web)
- [ ] Payment loader should appear
- [ ] Razorpay checkout modal should open
- [ ] Complete payment in Razorpay modal
- [ ] After successful payment, order success modal should appear
- [ ] Click "Continue Shopping" to return home

### 6. Cart Management
- [ ] Add items to cart
- [ ] Verify price breakdown shows:
  - Subtotal (items count)
  - Discount (only if coupon applied)
  - Total (without delivery charges)
- [ ] Apply coupon code
- [ ] Verify discount is applied
- [ ] Verify total is updated correctly

### 7. Orders Display
- [ ] After successful order, navigate to "Orders" tab
- [ ] Should display the newly created order
- [ ] Order should show:
  - Order status
  - Order items with images
  - Total amount
  - Shipment status
  - AWB code (if available)

### 8. Error Handling
- [ ] Try to place order with empty cart → Error toast
- [ ] Try to send OTP with invalid phone → Error toast
- [ ] Try to verify with wrong OTP → Error toast
- [ ] Try to add address with invalid phone → Error toast
- [ ] Try to add address with invalid pincode → Error toast
- [ ] Network error during payment → Error toast with retry option

### 9. UI/UX
- [ ] All buttons have proper hover/press states
- [ ] Loading indicators appear during API calls
- [ ] Toast notifications appear for all user actions
- [ ] Modals have proper animations
- [ ] Success modal has spring animation
- [ ] Continue Shopping button has icon and proper styling
- [ ] All text is readable and properly formatted

### 10. Data Persistence
- [ ] After login, token should be stored
- [ ] After logout, token should be cleared
- [ ] Cart items should persist across navigation
- [ ] Selected address should be remembered during checkout

## 🔍 API Response Verification

### Payment Gateways Response
```json
{
  "razorpay_enabled": true,
  "razorpay_key": "rzp_live_...",
  "phonepe_enabled": false,
  "cashfree_enabled": false,
  "payu_enabled": false,
  "cod_enabled": false
}
```

### Razorpay Order Response
```json
{
  "success": true,
  "order": {
    "id": "order_...",
    "amount": 200,
    "currency": "INR",
    "status": "created"
  },
  "key": "rzp_live_..."
}
```

### Payment Verification Response
```json
{
  "success": true,
  "message": "Payment verified successfully"
}
```

### Order Completion Response
```json
{
  "success": true,
  "order": {
    "id": "order_...",
    "status": "paid",
    "total_amount": 200
  }
}
```

## 🐛 Common Issues & Solutions

### Issue: OTP modal not appearing
- **Solution**: Check if `isLoggedIn` state is false
- **Check**: AuthContext is properly initialized in app/_layout.jsx

### Issue: Address selector not showing
- **Solution**: Verify token is available after OTP verification
- **Check**: Token is stored in AsyncStorage and retrieved correctly

### Issue: Payment method modal not showing
- **Solution**: Verify address is selected
- **Check**: `selectedAddress` state is set in AddressContext

### Issue: Razorpay script not loading (web)
- **Solution**: Check internet connection
- **Check**: Razorpay CDN is accessible
- **Fallback**: Use simulated payment flow

### Issue: Payment verification failing
- **Solution**: Verify backend is returning correct response
- **Check**: Razorpay signature is valid
- **Debug**: Check network tab for API response

## 📊 Performance Metrics

- OTP sending: < 2 seconds
- Address fetching: < 1 second
- Payment method loading: < 1 second
- Order creation: < 2 seconds
- Payment verification: < 1 second

## 🚀 Production Checklist

- [ ] All console logs removed
- [ ] Error boundaries in place
- [ ] Loading states for all API calls
- [ ] Toast notifications for user feedback
- [ ] Proper error handling and retry logic
- [ ] Input validation on all forms
- [ ] Security: Token stored securely
- [ ] Security: No sensitive data in logs
- [ ] Performance: Optimized re-renders
- [ ] Accessibility: Proper touch targets
- [ ] Accessibility: Color contrast sufficient
