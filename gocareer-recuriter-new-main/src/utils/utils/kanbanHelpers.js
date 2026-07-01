/**
 * Kanban Stage Helpers
 * Maps action names to UI button text and provides utility functions
 */

// Action name → Button text mapping
export const ACTION_BUTTON_TEXT = {
  accept_online_meeting: 'Accept Online Meeting',
  accept_google_meet: 'Accept Online Meeting',
  accept_hr_call: 'Accept Online Meeting',
  accept_zoom_call: 'Accept Online Meeting',
  accept_teams_call: 'Accept Online Meeting',
  schedule_interview: 'Accept Online Meeting',
  portfolio_review: 'Submit Document',
  complete_assessment: 'Submit Document',
  submit_document: 'Submit Document',
  submit_documents: 'Submit Document',
  accept_offer: 'Accept Offer',
  complete_onboarding: 'Complete Onboarding',
};

/**
 * Get button text for an action name
 * @param {string} actionName - The action name from the backend
 * @returns {string} - Localized button text
 */
export const getActionButtonText = (actionName) => {
  return ACTION_BUTTON_TEXT[actionName] || 'Take Action';
};

/**
 * Get status badge color
 * @param {string} status - Stage status
 * @returns {string} - CSS color class or hex color
 */
export const getStatusColor = (status) => {
  const colors = {
    pending: '#6b5f8a',       // muted
    'in-progress': '#3b82f6', // blue
    'action-required': '#f59e0b', // orange
    completed: '#10b981',     // green
    waiting: '#9b8ec4',       // secondary
  };
  return colors[status] || colors.pending;
};

/**
 * Get status badge label
 * @param {string} status - Stage status
 * @returns {string} - Human-readable label
 */
export const getStatusLabel = (status) => {
  const labels = {
    pending: 'Pending',
    'in-progress': 'In Progress',
    'action-required': 'Action Needed',
    completed: 'Completed',
    waiting: 'Waiting',
  };
  return labels[status] || 'Unknown';
};

/**
 * Get application status badge color
 * @param {string} status - Application status
 * @returns {string} - CSS color
 */
export const getApplicationStatusColor = (status) => {
  const colors = {
    active: '#3b82f6',    // blue
    rejected: '#ef4444',  // red
    hired: '#10b981',     // green
  };
  return colors[status] || colors.active;
};

/**
 * Get application status label
 * @param {string} status - Application status
 * @returns {string} - Human-readable label
 */
export const getApplicationStatusLabel = (status) => {
  const labels = {
    active: 'Active',
    rejected: 'Rejected',
    hired: 'Hired',
  };
  return labels[status] || 'Unknown';
};

/**
 * Calculate progress percentage
 * @param {Array} applicationStages - Array of application stages
 * @returns {number} - Progress percentage (0-100)
 */
export const calculateProgress = (applicationStages) => {
  if (!applicationStages || applicationStages.length === 0) return 0;
  
  const completedCount = applicationStages.filter((s) => s.status === 'completed').length;
  return Math.round((completedCount / applicationStages.length) * 100);
};

/**
 * Get current stage index
 * @param {Array} applicationStages - Array of application stages
 * @param {string} currentStageName - Current stage name
 * @returns {number} - Current stage index (0-based)
 */
export const getCurrentStageIndex = (applicationStages, currentStageName) => {
  return applicationStages.findIndex((s) => s.stageName === currentStageName);
};

/**
 * Check if stage is completed
 * @param {Array} applicationStages - Array of application stages
 * @param {string} stageName - Stage name to check
 * @returns {boolean} - True if stage is completed
 */
export const isStageCompleted = (applicationStages, stageName) => {
  const stage = applicationStages.find((s) => s.stageName === stageName);
  return stage?.status === 'completed';
};

/**
 * Check if stage is current
 * @param {Array} applicationStages - Array of application stages
 * @param {string} stageName - Stage name to check
 * @param {string} currentStageName - Current stage name
 * @returns {boolean} - True if stage is current
 */
export const isStageCurrent = (applicationStages, stageName, currentStageName) => {
  return stageName === currentStageName;
};

/**
 * Format time in stage
 * @param {Date|string} movedAt - Timestamp when moved to stage
 * @returns {string} - Human-readable time (e.g., "2 days ago")
 */
export const formatTimeInStage = (movedAt) => {
  if (!movedAt) return 'Not started';
  
  const now = new Date();
  const moved = new Date(movedAt);
  const diffMs = now - moved;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffMinutes = Math.floor(diffMs / (1000 * 60));
  
  if (diffDays > 0) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  if (diffHours > 0) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  if (diffMinutes > 0) return `${diffMinutes} minute${diffMinutes > 1 ? 's' : ''} ago`;
  return 'Just now';
};

/**
 * Get next stage name
 * @param {Array} applicationStages - Array of application stages
 * @param {string} currentStageName - Current stage name
 * @returns {string|null} - Next stage name or null if at final stage
 */
export const getNextStageName = (applicationStages, currentStageName) => {
  const currentIndex = getCurrentStageIndex(applicationStages, currentStageName);
  if (currentIndex === -1 || currentIndex === applicationStages.length - 1) return null;
  return applicationStages[currentIndex + 1]?.stageName || null;
};

/**
 * Get previous stage name
 * @param {Array} applicationStages - Array of application stages
 * @param {string} currentStageName - Current stage name
 * @returns {string|null} - Previous stage name or null if at first stage
 */
export const getPreviousStageName = (applicationStages, currentStageName) => {
  const currentIndex = getCurrentStageIndex(applicationStages, currentStageName);
  if (currentIndex <= 0) return null;
  return applicationStages[currentIndex - 1]?.stageName || null;
};
