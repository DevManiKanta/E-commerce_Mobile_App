const API_BASE_URL = 'https://api-hamsini.easybizcart.com/public/api';

interface OrderPayload {
  user_id: string;
  address_id: string;
  payment: {
    method: string;
    amount: number;
    [key: string]: any;
  };
  price_details: {
    subtotal: number;
    discount: number;
    coupon_code: string | null;
    total_amount: number;
  };
  items: Array<{
    product_id: string;
    quantity: number;
    price: number;
    total: number;
  }>;
}

interface RazorpayOrder {
  amount: number;
  amount_due: number;
  amount_paid: number;
  attempts: number;
  created_at: number;
  currency: string;
  entity: string;
  id: string;
  notes: any[];
  offer_id: string | null;
  receipt: string;
  status: string;
}

interface RazorpayOrderResponse {
  success: boolean;
  order: RazorpayOrder;
  key: string;
}

interface PaymentGateway {
  razorpay_enabled?: boolean;
  razorpay_key?: string;
  phonepe_enabled?: boolean;
  phonepe_key?: string;
  cashfree_enabled?: boolean;
  cashfree_app_id?: string;
  payu_enabled?: boolean;
  payu_key?: string;
  cod_enabled?: boolean;
}

interface PaymentGatewaysResponse {
  success: boolean;
  data: PaymentGateway;
}

class PaymentService {
  private async request(
    endpoint: string,
    method: 'GET' | 'POST' = 'GET',
    data?: any,
    token?: string
  ): Promise<any> {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers: any = {
      'Content-Type': 'application/json',
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const options: any = {
      method,
      headers,
    };

    if (data && method === 'POST') {
      options.body = JSON.stringify(data);
    }

    try {
      const response = await fetch(url, options);
      const responseData = await response.json();

      if (!response.ok) {
        throw new Error(responseData.message || `HTTP ${response.status}`);
      }

      return responseData;
    } catch (error: any) {
      throw error;
    }
  }

  /**
   * Fetch available payment gateways and their configuration
   */
  async fetchPaymentGateways(token: string): Promise<any> {
    const response = await this.request(
      '/user-dashboard/list-payment-gateways',
      'GET',
      undefined,
      token
    );
    return response.data || response;
  }

  /**
   * Apply coupon code to cart
   */
  async applyCoupon(
    token: string,
    couponCode: string,
    subtotal: number
  ): Promise<any> {
    return this.request(
      '/user-dashboard/cart/apply-coupon',
      'POST',
      {
        code: couponCode.trim(),
        amount: subtotal,
      },
      token
    );
  }

  /**
   * Create Razorpay order
   */
  async createRazorpayOrder(
    token: string,
    amount: number
  ): Promise<RazorpayOrderResponse> {
    return this.request(
      '/user-dashboard/cart/create-order',
      'POST',
      { amount },
      token
    );
  }

  /**
   * Verify Razorpay payment
   */
  async verifyRazorpayPayment(
    token: string,
    paymentData: {
      razorpay_order_id: string;
      razorpay_payment_id: string;
      razorpay_signature: string;
    }
  ): Promise<any> {
    return this.request(
      '/user-dashboard/cart/verify-payment',
      'POST',
      paymentData,
      token
    );
  }

  /**
   * Create PhonePe order
   */
  async createPhonePeOrder(
    token: string,
    payload: OrderPayload
  ): Promise<any> {
    return this.request(
      '/user-dashboard/create-phone-order',
      'POST',
      payload,
      token
    );
  }

  /**
   * Initiate Cashfree payment
   */
  async initiateCashfreePayment(
    token: string,
    payload: {
      amount: number;
      user_id: string;
      address_id: string;
      app_id: string;
    }
  ): Promise<any> {
    return this.request(
      '/user-dashboard/cart/cashfree/initiate',
      'POST',
      payload,
      token
    );
  }

  /**
   * Initiate PayU payment
   */
  async initiatePayUPayment(
    token: string,
    payload: {
      amount: number;
      user_id: string;
      address_id: string;
      payu_key: string;
    }
  ): Promise<any> {
    return this.request(
      '/user-dashboard/cart/payu/initiate',
      'POST',
      payload,
      token
    );
  }

  /**
   * Complete order creation
   */
  async completeOrder(token: string, payload: OrderPayload): Promise<any> {
    return this.request(
      '/user-dashboard/orders',
      'POST',
      payload,
      token
    );
  }

  /**
   * Fetch user orders
   */
  async fetchUserOrders(token: string): Promise<any> {
    return this.request(
      '/user-dashboard/orders',
      'GET',
      undefined,
      token
    );
  }

  /**
   * Fetch user addresses
   */
  async fetchUserAddresses(token: string): Promise<any> {
    return this.request(
      '/user-dashboard/cart/get-address',
      'GET',
      undefined,
      token
    );
  }

  /**
   * Add user address
   */
  async addUserAddress(token: string, payload: any): Promise<any> {
    return this.request(
      '/user-dashboard/cart/add-address',
      'POST',
      payload,
      token
    );
  }

  /**
   * Update user address
   */
  async updateUserAddress(token: string, addressId: string, payload: any): Promise<any> {
    return this.request(
      `/user-dashboard/cart/update-address/${addressId}`,
      'POST',
      payload,
      token
    );
  }

  /**
   * Delete user address
   */
  async deleteUserAddress(token: string, addressId: string): Promise<any> {
    return this.request(
      `/user-dashboard/cart/delete-address/${addressId}`,
      'POST',
      {},
      token
    );
  }
}

export const paymentService = new PaymentService();
