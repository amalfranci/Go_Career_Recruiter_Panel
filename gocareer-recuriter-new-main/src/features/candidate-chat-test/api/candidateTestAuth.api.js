import candidateTestApiClient from '../services/candidateTestApiClient.js';

export const sendOtp = (phone) => candidateTestApiClient.post('/auth/send-otp', { phone });

export const verifyOtp = (phone, otp) =>
  candidateTestApiClient.post('/auth/verify-otp', { phone, otp });

export const getMe = () => candidateTestApiClient.get('/auth/me');
