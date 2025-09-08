// Payment processing service for Stripe and Turnkey integration
import { apiClient, API_ENDPOINTS } from './api.js';

class PaymentService {
  constructor() {
    this.stripePublishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
    this.turnkeyApiUrl = import.meta.env.VITE_TURNKEY_API_BASE_URL;
    this.turnkeyOrgId = import.meta.env.VITE_TURNKEY_ORGANIZATION_ID;
    this.usdcContractAddress = import.meta.env.VITE_USDC_CONTRACT_ADDRESS;
    this.baseRpcUrl = import.meta.env.VITE_BASE_RPC_URL;
  }

  /**
   * Initialize Stripe payment intent
   */
  async createStripePaymentIntent(paymentData) {
    const { amount, currency = 'usd', productId, storefrontId, metadata = {} } = paymentData;

    try {
      const response = await apiClient.post(API_ENDPOINTS.CREATE_PAYMENT_INTENT, {
        amount: Math.round(amount * 100), // Convert to cents
        currency,
        product_id: productId,
        storefront_id: storefrontId,
        payment_method: 'stripe',
        metadata: {
          ...metadata,
          payment_type: 'fiat',
        },
      });

      return response.data;
    } catch (error) {
      console.error('Error creating Stripe payment intent:', error);
      throw error;
    }
  }

  /**
   * Confirm Stripe payment
   */
  async confirmStripePayment(paymentIntentId, paymentMethodId) {
    try {
      const response = await apiClient.post(API_ENDPOINTS.CONFIRM_PAYMENT, {
        payment_intent_id: paymentIntentId,
        payment_method_id: paymentMethodId,
        payment_type: 'stripe',
      });

      return response.data;
    } catch (error) {
      console.error('Error confirming Stripe payment:', error);
      throw error;
    }
  }

  /**
   * Initialize crypto payment with Turnkey
   */
  async createCryptoPayment(paymentData) {
    const { 
      amount, 
      productId, 
      storefrontId, 
      recipientAddress,
      currency = 'USDC',
      metadata = {} 
    } = paymentData;

    try {
      const response = await apiClient.post(API_ENDPOINTS.CRYPTO_PAYMENT, {
        amount,
        currency,
        product_id: productId,
        storefront_id: storefrontId,
        recipient_address: recipientAddress,
        contract_address: this.usdcContractAddress,
        network: 'base',
        metadata: {
          ...metadata,
          payment_type: 'crypto',
        },
      });

      return response.data;
    } catch (error) {
      console.error('Error creating crypto payment:', error);
      throw error;
    }
  }

  /**
   * Create Turnkey wallet for user
   */
  async createTurnkeyWallet(userId) {
    try {
      const response = await apiClient.post('/turnkey/create-wallet', {
        user_id: userId,
        organization_id: this.turnkeyOrgId,
        wallet_name: `xstore-wallet-${userId}`,
      });

      return response.data;
    } catch (error) {
      console.error('Error creating Turnkey wallet:', error);
      throw error;
    }
  }

  /**
   * Get wallet balance
   */
  async getWalletBalance(walletAddress) {
    try {
      const response = await apiClient.get('/turnkey/balance', {
        params: {
          wallet_address: walletAddress,
          contract_address: this.usdcContractAddress,
          network: 'base',
        },
      });

      return response.data;
    } catch (error) {
      console.error('Error fetching wallet balance:', error);
      throw error;
    }
  }

  /**
   * Execute crypto transaction
   */
  async executeCryptoTransaction(transactionData) {
    const {
      fromAddress,
      toAddress,
      amount,
      contractAddress = this.usdcContractAddress,
      gasLimit = '21000',
      gasPrice,
    } = transactionData;

    try {
      const response = await apiClient.post('/turnkey/execute-transaction', {
        from_address: fromAddress,
        to_address: toAddress,
        amount,
        contract_address: contractAddress,
        gas_limit: gasLimit,
        gas_price: gasPrice,
        network: 'base',
      });

      return response.data;
    } catch (error) {
      console.error('Error executing crypto transaction:', error);
      throw error;
    }
  }

  /**
   * Get transaction status
   */
  async getTransactionStatus(transactionHash) {
    try {
      const response = await apiClient.get('/turnkey/transaction-status', {
        params: {
          transaction_hash: transactionHash,
          network: 'base',
        },
      });

      return response.data;
    } catch (error) {
      console.error('Error fetching transaction status:', error);
      throw error;
    }
  }

  /**
   * Get payment history for user
   */
  async getPaymentHistory(userId, options = {}) {
    const { 
      limit = 50, 
      offset = 0, 
      paymentType = 'all',
      status = 'all',
      startDate,
      endDate 
    } = options;

    try {
      const response = await apiClient.get('/payments/history', {
        params: {
          user_id: userId,
          limit,
          offset,
          payment_type: paymentType,
          status,
          start_date: startDate,
          end_date: endDate,
        },
      });

      return response.data;
    } catch (error) {
      console.error('Error fetching payment history:', error);
      throw error;
    }
  }

  /**
   * Process refund
   */
  async processRefund(paymentId, amount, reason) {
    try {
      const response = await apiClient.post('/payments/refund', {
        payment_id: paymentId,
        amount,
        reason,
      });

      return response.data;
    } catch (error) {
      console.error('Error processing refund:', error);
      throw error;
    }
  }

  /**
   * Get supported payment methods
   */
  async getSupportedPaymentMethods() {
    try {
      const response = await apiClient.get('/payments/methods');
      return response.data;
    } catch (error) {
      console.error('Error fetching payment methods:', error);
      return {
        fiat: ['card', 'bank_transfer'],
        crypto: ['USDC', 'ETH'],
        networks: ['base', 'ethereum'],
      };
    }
  }

  /**
   * Validate payment data
   */
  validatePaymentData(paymentData, paymentType) {
    const errors = [];

    if (!paymentData.amount || paymentData.amount <= 0) {
      errors.push('Invalid payment amount');
    }

    if (!paymentData.productId) {
      errors.push('Product ID is required');
    }

    if (!paymentData.storefrontId) {
      errors.push('Storefront ID is required');
    }

    if (paymentType === 'crypto') {
      if (!paymentData.recipientAddress) {
        errors.push('Recipient address is required for crypto payments');
      }
      
      if (!this.isValidAddress(paymentData.recipientAddress)) {
        errors.push('Invalid recipient address format');
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Validate Ethereum address format
   */
  isValidAddress(address) {
    return /^0x[a-fA-F0-9]{40}$/.test(address);
  }

  /**
   * Format currency amount for display
   */
  formatCurrency(amount, currency = 'USD') {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  }

  /**
   * Format crypto amount for display
   */
  formatCryptoAmount(amount, symbol = 'USDC', decimals = 6) {
    const formattedAmount = (amount / Math.pow(10, decimals)).toFixed(decimals);
    return `${formattedAmount} ${symbol}`;
  }

  /**
   * Calculate transaction fees
   */
  async calculateFees(paymentData, paymentType) {
    try {
      const response = await apiClient.post('/payments/calculate-fees', {
        ...paymentData,
        payment_type: paymentType,
      });

      return response.data;
    } catch (error) {
      console.error('Error calculating fees:', error);
      // Return default fee structure
      return {
        stripeFee: paymentType === 'stripe' ? paymentData.amount * 0.029 + 0.30 : 0,
        networkFee: paymentType === 'crypto' ? 0.001 : 0, // Estimated gas fee in ETH
        totalFees: paymentType === 'stripe' 
          ? paymentData.amount * 0.029 + 0.30 
          : 0.001,
      };
    }
  }
}

export default new PaymentService();
