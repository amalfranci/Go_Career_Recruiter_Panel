import apiClient from '../../../services/apiClient.js';

const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;

/** Strip to up to 10 national digits (handles pasted +91 / 91 prefixes). */
export const sanitizeIndianPhoneDigits = (phone) => {
  let digits = String(phone || '').replace(/\D/g, '');
  if (digits.length > 10 && digits.startsWith('91')) digits = digits.slice(2);
  return digits.slice(0, 10);
};

export const isValidIndianMobile = (digits) => INDIAN_MOBILE_REGEX.test(digits);

export const normalizePhoneInput = (phone) => {
  const digits = sanitizeIndianPhoneDigits(phone);
  return isValidIndianMobile(digits) ? digits : '';
};

export const sendOtp = (phone, role) =>
  apiClient.post('/auth/send-otp', {
    phone: normalizePhoneInput(phone),
    ...(role ? { role } : {}),
  });

export const verifyOtp = (phone, otp) =>
  apiClient.post('/auth/recruiter/verify-otp', {
    phone: normalizePhoneInput(phone),
    otp: String(otp || '').replace(/\D/g, ''),
  });

export const checkRecruiterEmail = (email) =>
  apiClient.post('/auth/recruiter/check-email', { email: String(email || '').trim().toLowerCase() });

export const checkRecruiterPhone = (phone) =>
  apiClient.post('/auth/recruiter/check-phone', { phone: normalizePhoneInput(phone) || phone });

export const recruiterSignup = (formData) =>
  apiClient.post('/auth/recruiter/signup', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const getMe = () => apiClient.get('/auth/me');

export const logoutApi = () => apiClient.post('/auth/logout');

export const updateRecruiterProfile = (formData) =>
  apiClient.patch('/auth/recruiter/profile', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const submitRecruiterVerification = (formData) =>
  apiClient.post('/auth/recruiter/verification', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const getRecruiterVerificationStatus = () =>
  apiClient.get('/auth/recruiter/verification');

export const adminLogin = (data) => apiClient.post('/auth/admin/login', data);

export const getDepartments = () => apiClient.get('/departments?limit=100');

export const verifyInvitation = (data) =>
  apiClient.post('/auth/invitations/verify', data);

export { updateUserTimezone } from '../../timezone/api/timezone.api.js';
