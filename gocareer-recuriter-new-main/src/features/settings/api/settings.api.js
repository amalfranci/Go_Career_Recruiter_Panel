import apiClient from '../../../services/apiClient.js';

export const getSettingsData = () => apiClient.get('/settings');
export const inviteTeamMember = (data) => apiClient.post('/settings/team-members', data);
export const deleteTeamMember = (memberId) => apiClient.delete(`/settings/team-members/${memberId}`);
export const createInterviewPanel = (data) => apiClient.post('/settings/panels', data);
export const deleteInterviewPanel = (panelId) => apiClient.delete(`/settings/panels/${panelId}`);
