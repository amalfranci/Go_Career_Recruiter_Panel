import { Briefcase, Building2, MapPin, Calendar, Users } from 'lucide-react';
import { formatAppliedDate } from './pipeline.utils.js';

export default function JobSummaryBar({
  jobList,
  selectedJobId,
  selectedJob,
  totalApplicants,
  isLoading,
  onSelectJob,
  onJobDetails,
}) {
  if (!selectedJobId) {
    return (
      <div className="pipeline-job-bar">
        <div className="pipeline-job-picker">
          <Briefcase className="size-5 shrink-0 text-[var(--pl-primary)]" aria-hidden />
          <select value="" onChange={(e) => onSelectJob(e.target.value)} aria-label="Select job">
            <option value="" disabled>
              Select a job to view applications
            </option>
            {jobList.map((job) => (
              <option key={job._id} value={job._id}>
                {job.title}
              </option>
            ))}
          </select>
        </div>
      </div>
    );
  }

  if (!selectedJob) return null;

  const status = (selectedJob.status || 'draft').toLowerCase();
  const isActive = status === 'published' || status === 'active';

  return (
    <div className="pipeline-job-bar">
      <div className="pipeline-job-card">
        <div className="min-w-0 flex-1">
          <h2 className="pipeline-job-card__title">
            {selectedJob.title}
            {isActive && <span className="pipeline-job-card__badge">Active</span>}
          </h2>
          <div className="pipeline-job-card__meta">
            {selectedJob.department?.name && (
              <span>
                <Building2 className="size-3.5" />
                {selectedJob.department.name}
              </span>
            )}
            {selectedJob.location && (
              <span>
                <MapPin className="size-3.5" />
                {selectedJob.location}
              </span>
            )}
            {selectedJob.employmentType && <span>{selectedJob.employmentType}</span>}
            {selectedJob.workSetup && <span>{selectedJob.workSetup}</span>}
            {selectedJob.createdAt && (
              <span>
                <Calendar className="size-3.5" />
                Published {formatAppliedDate(selectedJob.createdAt)}
              </span>
            )}
            {!isLoading && (
              <span>
                <Users className="size-3.5" />
                {totalApplicants} Applicant{totalApplicants === 1 ? '' : 's'}
              </span>
            )}
          </div>
        </div>
        <div className="pipeline-job-card__actions">
          <button type="button" className="pipeline-btn pipeline-btn--ghost" onClick={onJobDetails}>
            Job Details
          </button>
        </div>
      </div>
    </div>
  );
}
