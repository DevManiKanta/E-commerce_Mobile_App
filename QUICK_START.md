# Quick Start Guide

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- Expo CLI

### Installation
```bash
cd Asset-Manager/Asset-Manager
npm install
```

### Running the App

**Development (Expo)**
```bash
npm run expo:dev
```

**Production Build**
```bash
npm run expo:static:build
```

## 📱 Testing the App

### 1. Authentication
1. Open app and go to cart
2. Click "Place Order"
3. Enter phone number (10 digits)
4. Click "Send OTP"
5. Enter OTP (4-8 digits)
6. Click "Verify & Login"

### 2. Address Management
1. After login, address selector appears
2. Click "Add Address"
3. Fill in details and save
4. Select address and confirm

### 3. Payment
1. After address selection, payment method modal appears
2. Click "Razorpay" (only enabled method)
3. Payment processing starts
4. Success modal appears
5. Click "Continue Shopping"

## 🔑 Key Files

| File | Purpose |
|------|---------|
| `app/(tabs)/cart.jsx` | Shopping cart & checkout |
| `app/auth.jsx` | OTP authentication |
| `app/addresses.jsx` | Address management |
| `app/orders.jsx` | Orders display |
| `services/paymentService.ts` | API integration |
| `contexts/AuthContext.jsx` | Auth state |
| `contexts/AddressContext.jsx` | Address state |
| `components/PaymentMethodModal.jsx` | Payment methods |
| `components/OrderSuccessModal.jsx` | Success confirmation |

## 🔧 Configuration

### API Base URL
```
https://api-hamsini.easybizcart.com/public/api
```

### Payment Gateways
- Razorpay (enabled)
- PhonePe (disabled)
- Cashfree (disabled)
- PayU (disabled)
- COD (disabled)

## 📊 State Management

### AuthContext
- `isLoggedIn` - User login status
- `token` - Auth token
- `sendOtp()` - Send OTP
- `verifyLoginOtp()` - Verify OTP

### CartContext
- `items` - Cart items
- `totalAmount` - Total price
- `addToCart()` - Add item
- `removeFromCart()` - Remove item
- `updateQuantity()` - Update quantity
- `clearCart()` - Clear all items

### AddressContext
- `addresses` - User addresses
- `selectedAddress` - Selected address
- `fetchAddresses()` - Fetch from API
- `addAddress()` - Add new address
- `updateAddress()` - Update address
- `deleteAddress()` - Delete address

## 🎯 Payment Flow

```
Cart → Login (OTP) → Address Selection → Payment Method → Payment → Success
```

## 🐛 Troubleshooting

### OTP not sending
- Check internet connection
- Verify phone number format (10 digits)
- Check API endpoint

### Address selector not showing
- Verify token is available
- Check AddressContext is initialized
- Verify API response

### Payment method modal not showing
- Verify address is selected
- Check payment gateways API response
- Verify only Razorpay is enabled

### Razorpay payment not working
- **Web**: Check Razorpay CDN is accessible
- **Mobile**: Using simulated flow (production needs react-native-razorpay)
- Check order creation API response
- Verify payment verification endpoint

## 📚 Documentation

- `FINAL_SUMMARY.md` - Complete overview
- `IMPLEMENTATION_STATUS.md` - Feature details
- `TESTING_GUIDE.md` - Testing checklist
- `QUICK_START.md` - This file

## 🚀 Deployment

### Before Deployment
- [ ] Remove all console logs
- [ ] Test all payment flows
- [ ] Verify error handling
- [ ] Test on real devices
- [ ] Check API endpoints
- [ ] Verify Razorpay credentials

### Production Checklist
- [ ] Update API base URL
- [ ] Update Razorpay key
- [ ] Enable all payment methods
- [ ] Test payment verification
- [ ] Set up error tracking
- [ ] Configure push notifications

## 💡 Tips

1. **Testing Payments**: Use simulated flow on mobile, real Razorpay on web
2. **Error Handling**: All errors show as toast notifications
3. **Loading States**: All API calls show loading indicators
4. **Token Storage**: Stored in AsyncStorage, persists across app restarts
5. **Address Selection**: Max 2 addresses shown before checkout

## 🔗 Useful Links

- [Expo Documentation](https://docs.expo.dev)
- [React Native Docs](https://reactnative.dev)
- [Razorpay Integration](https://razorpay.com/docs)
- [API Documentation](https://api-hamsini.easybizcart.com/docs)

## 📞 Support

For issues or questions:
1. Check TESTING_GUIDE.md for common issues
2. Review error messages in toast notifications
3. Check network tab for API responses
4. Verify all configuration is correct

---

**Ready to go!** 🎉

The app is fully implemented and ready for testing and deployment.
