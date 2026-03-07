# Orders & Addresses Management Guide

## Overview
Complete implementation of order history display and address management with professional error handling and user experience.

## Features Implemented

### 1. Orders Screen (`app/orders.jsx`)
- Display all user orders with complete details
- Show order status (paid, pending, failed)
- Display shipment status with tracking info
- Show order items with product images
- Pull-to-refresh functionality
- Empty state when no orders
- Login required state

**Order Information Displayed:**
- Order ID and creation date
- Payment status with color coding
- Order items with images, names, quantities, and prices
- Total amount
- Shipment status and AWB code
- View details button for each order

### 2. Addresses Screen (`app/addresses.jsx`)
- Display all saved addresses
- Add new address with form validation
- Edit existing addresses
- Delete addresses with confirmation
- Mark default address
- Pull-to-refresh functionality
- Empty state when no addresses
- Login required state

**Address Management Features:**
- Full name, phone, address, city, state, pincode
- Phone number validation (10 digits)
- Pincode validation (6 digits)
- Default address badge
- Edit and delete actions
- Modal form for adding/editing

### 3. Payment Service Updates (`services/paymentService.ts`)
Added new API methods:
- `fetchUserOrders(token)` - Get all user orders
- `fetchUserAddresses(token)` - Get all saved addresses
- `addUserAddress(token, payload)` - Add new address
- `updateUserAddress(token, addressId, payload)` - Update address
- `deleteUserAddress(token, addressId)` - Delete address

## API Endpoints

### Fetch Orders
```
GET /user-dashboard/orders
Headers: Authorization: Bearer {token}

Response:
{
  "success": true,
  "data": [
    {
      "id": 106,
      "user_id": "1",
      "address_id": "53",
      "payment_method": "razorpay",
      "razorpay_order_id": "order_...",
      "razorpay_payment_id": "pay_...",
      "subtotal": "2.00",
      "discount": "0.00",
      "coupon_code": null,
      "total_amount": "2.00",
      "status": "paid",
      "shipment_status": "created",
      "awb_code": null,
      "created_at": "2026-03-07T11:02:16.000000Z",
      "items": [
        {
          "id": 112,
          "order_id": "106",
          "product_id": "45",
          "quantity": "1",
          "price": "2.00",
          "total": "2.00",
          "product": {
            "id": 45,
            "name": "Top",
            "images": [
              {
                "image_url": "https://..."
              }
            ]
          }
        }
      ]
    }
  ]
}
```

### Fetch Addresses
```
GET /user-dashboard/cart/get-address
Headers: Authorization: Bearer {token}

Response:
{
  "success": true,
  "data": [
    {
      "id": 53,
      "user_id": "1",
      "name": "Home",
      "phone": "9876543210",
      "address": "123 Main St",
      "city": "Bangalore",
      "state": "Karnataka",
      "pincode": "560001",
      "isDefault": true
    }
  ]
}
```

### Add Address
```
POST /user-dashboard/cart/add-address
Headers: Authorization: Bearer {token}

Payload:
{
  "name": "Home",
  "phone": "9876543210",
  "address": "123 Main St",
  "city": "Bangalore",
  "state": "Karnataka",
  "pincode": "560001"
}

Response:
{
  "success": true,
  "data": { address object }
}
```

### Update Address
```
POST /user-dashboard/cart/update-address/{addressId}
Headers: Authorization: Bearer {token}

Payload: Same as add address

Response:
{
  "success": true,
  "data": { updated address object }
}
```

### Delete Address
```
POST /user-dashboard/cart/delete-address/{addressId}
Headers: Authorization: Bearer {token}

Response:
{
  "success": true
}
```

## Error Handling

### Validation Errors
- Empty fields → "Please fill all fields"
- Invalid phone → "Enter a valid 10-digit phone number"
- Invalid pincode → "Enter a valid 6-digit pincode"

### API Errors
- Failed to fetch → Show error toast with message
- Network error → Show error toast
- Server error → Show error toast with API message

### User Experience
- Loading states with spinner
- Pull-to-refresh for data updates
- Empty states with helpful messages
- Login required states
- Success toasts after actions
- Error toasts with specific messages

## Navigation

### From Profile Screen
- "My Orders" → `/orders`
- "Saved Addresses" → `/addresses`

### From Orders Screen
- "View Details" → `/order-details?orderId={id}` (for future implementation)

### From Addresses Screen
- "Add Address" → Modal form
- "Edit" → Modal form with pre-filled data
- "Delete" → Confirmation and deletion

## Status Indicators

### Order Status
- **Paid** - Green badge
- **Pending** - Orange badge
- **Failed** - Red badge

### Shipment Status
- **Created** - Cube icon
- **Shipped** - Send icon
- **Delivered** - Checkmark icon
- **Pending** - Time icon

## Professional Features

✅ **Error Handling**
- Try-catch blocks for all API calls
- User-friendly error messages
- Specific validation errors
- Network error handling

✅ **Loading States**
- Loading spinner while fetching
- Disabled buttons during submission
- Loading text messages

✅ **User Experience**
- Pull-to-refresh functionality
- Empty states with actions
- Login required states
- Success confirmations
- Smooth animations

✅ **Data Display**
- Formatted dates
- Currency formatting
- Product images
- Status badges
- Tracking information

✅ **Form Validation**
- Required field validation
- Phone number format validation
- Pincode format validation
- Real-time feedback

## Testing Checklist

- [ ] Fetch and display orders
- [ ] Show order status correctly
- [ ] Display order items with images
- [ ] Pull-to-refresh orders
- [ ] Fetch and display addresses
- [ ] Add new address
- [ ] Edit existing address
- [ ] Delete address
- [ ] Validate phone number
- [ ] Validate pincode
- [ ] Show error messages
- [ ] Handle network errors
- [ ] Test login required state
- [ ] Test empty states
- [ ] Test loading states

## Future Enhancements

1. **Order Details Screen** - Show full order details with tracking
2. **Order Cancellation** - Allow users to cancel pending orders
3. **Reorder** - Quick reorder from order history
4. **Address Search** - Search and autocomplete for addresses
5. **Address Favorites** - Mark frequently used addresses
6. **Order Filters** - Filter by status, date range, etc.
7. **Order Search** - Search orders by ID or product name
8. **Address Validation** - Real-time address validation
9. **Bulk Address Import** - Import multiple addresses
10. **Address Sharing** - Share address with others

## Code Quality

- ✅ Proper error handling
- ✅ Loading states
- ✅ Empty states
- ✅ Form validation
- ✅ API integration
- ✅ User feedback (toasts)
- ✅ Responsive design
- ✅ Accessibility considerations
- ✅ Performance optimized
- ✅ Clean code structure
