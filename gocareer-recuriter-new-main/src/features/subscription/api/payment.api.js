import apiClient from '@/services/apiClient.js';

export const createPaymentOrder = ({ amount, module, moduleData }) =>
  apiClient.post('/payment/create-order', {
    amount: Number(amount),
    module,
    moduleData: {
      planId: moduleData?.planId,
      ...moduleData,
    },
  });

export const verifyPayment = (payload) => apiClient.post('/payment/verify', payload);

export const checkPaymentStatus = (orderId) => apiClient.get(`/payment/check/${orderId}`);

export const getPaymentHistory = (userId, params = {}) =>
  apiClient.get(`/payment/history/${userId}`, { params });
