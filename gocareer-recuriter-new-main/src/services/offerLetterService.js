import apiClient from './apiClient.js';

const offerLetterService = {
  /**
   * Create a new offer letter
   */
  createOfferLetter: async (data) => {
    const response = await apiClient.post('/offers', data);
    return response.data;
  },

  /**
   * Get all offer letters
   */
  getOfferLetters: async (params = {}) => {
    const response = await apiClient.get('/offers', { params });
    return response.data;
  },

  /**
   * Get offer letter by ID
   */
  getOfferLetterById: async (id) => {
    const response = await apiClient.get(`/offers/${id}`);
    return response.data;
  },

  /**
   * Update offer letter
   */
  updateOfferLetter: async (id, data) => {
    const response = await apiClient.put(`/offers/${id}`, data);
    return response.data;
  },

  /**
   * Delete offer letter
   */
  deleteOfferLetter: async (id) => {
    const response = await apiClient.delete(`/offers/${id}`);
    return response.data;
  },

  /**
   * Generate PDF for offer letter
   */
  generatePDF: async (id) => {
    const response = await apiClient.post(`/offers/${id}/generate-pdf`);
    return response.data;
  },

  /**
   * Send offer letter to candidate
   */
  sendOfferLetter: async (id) => {
    const response = await apiClient.post(`/offers/${id}/send`);
    return response.data;
  },

  /**
   * Get offer statistics
   */
  getOfferStatistics: async () => {
    const response = await apiClient.get('/offers/stats');
    return response.data;
  },

  /**
   * Preview offer letter
   */
  getPreviewUrl: (id) => {
    return `${apiClient.defaults.baseURL}/offers/${id}/preview`;
  },

  getDownloadUrl: (id) => {
    return `${apiClient.defaults.baseURL}/offers/${id}/download`;
  },

  /**
   * Accept offer (candidate)
   */
  acceptOffer: async (id, data) => {
    const response = await apiClient.post(`/offers/${id}/accept`, data);
    return response.data;
  },

  /**
   * Reject offer (candidate)
   */
  rejectOffer: async (id, data) => {
    const response = await apiClient.post(`/offers/${id}/reject`, data);
    return response.data;
  },
};

export default offerLetterService;
