/** Cancel and reschedule are only allowed before the interview starts. */
export function canCancelInterview(interview) {
  return interview?.status === 'upcoming';
}

export function canRescheduleInterview(interview) {
  return interview?.status === 'upcoming';
}

export function canJoinInterview(interview) {
  return interview?.status === 'upcoming' || interview?.status === 'live';
}

export function getInterviewActionHint(interview) {
  if (interview?.status === 'live') {
    return 'Interview is live — reschedule and cancel are unavailable.';
  }
  if (interview?.status === 'completed') {
    return 'This interview has ended.';
  }
  if (interview?.status === 'cancelled') {
    return 'This interview was cancelled.';
  }
  return null;
}
