import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { X, Mail, Phone, MapPin, Briefcase, GraduationCap, ExternalLink, FileText, MessageSquare } from 'lucide-react';
import Loader from '../../../components/shared/Loader.jsx';
import DocumentPreview from '../../auth/components/DocumentPreview.jsx';
import { getApplicationById } from '../api/candidates.api.js';
import { resolveTotalExperienceYears, formatExperienceYears } from '../../../utils/candidateExperience.js';
import { resolveCandidateResumeUrl } from '../../../lib/candidateResume.js';

const s = {
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 16,
  },
  modal: {
    background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 20,
    width: 'min(720px, 100%)', maxHeight: '90vh', overflowY: 'auto', padding: 24,
    boxShadow: 'var(--shadow-lg)',
  },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, marginBottom: 20 },
  title: { fontSize: 20, fontWeight: 700, color: 'var(--text-primary)', margin: 0 },
  sub: { fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 },
  closeBtn: {
    background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8,
    padding: 6, color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex', flexShrink: 0,
  },
  actions: { display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 20 },
  primaryBtn: {
    display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 18px', borderRadius: 10,
    border: 'none', background: 'var(--accent-purple)', color: '#fff', fontSize: 13, fontWeight: 600,
    cursor: 'pointer', textDecoration: 'none',
  },
  ghostBtn: {
    display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 18px', borderRadius: 10,
    border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'var(--text-primary)',
    fontSize: 13, fontWeight: 600, cursor: 'pointer',
  },
  section: { marginBottom: 22 },
  sectionTitle: {
    fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: 1,
    textTransform: 'uppercase', marginBottom: 10,
  },
  infoRow: { display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-secondary)', marginBottom: 8 },
  chipRow: { display: 'flex', flexWrap: 'wrap', gap: 8 },
  chip: {
    padding: '4px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600,
    background: 'rgba(124,58,237,0.12)', color: 'var(--accent-purple-light)',
    border: '1px solid rgba(124,58,237,0.25)',
  },
  listItem: {
    padding: '12px 14px', borderRadius: 12, border: '1px solid var(--border)',
    background: 'var(--bg-secondary)', marginBottom: 8,
  },
  listTitle: { fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' },
  listSub: { fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 },
  bio: { fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6, whiteSpace: 'pre-wrap' },
  metaBadge: {
    display: 'inline-block', marginRight: 8, marginBottom: 8, padding: '4px 10px', borderRadius: 8,
    fontSize: 12, fontWeight: 600, background: 'var(--bg-secondary)', color: 'var(--text-primary)',
    border: '1px solid var(--border)',
  },
};

function formatDate(d) {
  if (!d) return '';
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
}

function formatYearRange(start, end, isCurrent) {
  const a = start ? String(start) : '';
  const b = isCurrent ? 'Present' : end ? String(end) : '';
  if (a && b) return `${a} – ${b}`;
  return a || b || '';
}

export default function CandidateDetailModal({ applicationId, onClose, showMessageAction = true }) {
  const navigate = useNavigate();
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['application-detail', applicationId],
    queryFn: () => getApplicationById(applicationId).then((r) => r.data?.data),
    enabled: Boolean(applicationId),
  });

  const candidate = data?.candidate || {};
  const application = data?.application || {};
  const resumeUrl = resolveCandidateResumeUrl(candidate);
  const jobTitle = application.jobId?.title;
  const totalExperienceYears = resolveTotalExperienceYears(candidate);
  const totalExperienceLabel = formatExperienceYears(totalExperienceYears);
  const stageUploads = (application.applicationStages || [])
    .filter((st) => st.stageData?.uploadedFile?.url)
    .map((st) => ({
      stageName: st.stageName,
      fileName: st.stageData.uploadedFile.fileName,
      url: st.stageData.uploadedFile.url,
      uploadedAt: st.stageData.uploadedFile.uploadedAt,
    }));

  return (
    <div style={s.overlay}>
      <div style={s.modal} onClick={(e) => e.stopPropagation()}>
        <div style={s.header}>
          <div>
            <h2 style={s.title}>{candidate.name || 'Candidate'}</h2>
            <p style={s.sub}>
              {jobTitle ? `Applied for ${jobTitle}` : 'Application details'}
              {application.currentStage ? ` · ${application.currentStage}` : ''}
            </p>
          </div>
          <button type="button" style={s.closeBtn} onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        {isLoading && <Loader />}
        {isError && (
          <p style={{ color: 'var(--error)', fontSize: 14 }}>
            {error?.response?.data?.message || 'Failed to load candidate details.'}
          </p>
        )}

        {!isLoading && !isError && data && (
          <>
            <div style={s.actions}>
              {showMessageAction && (
                <button
                  type="button"
                  style={s.primaryBtn}
                  onClick={() => {
                    navigate(`/messages?applicationId=${applicationId}`);
                    onClose();
                  }}
                >
                  <MessageSquare size={15} /> Message candidate
                </button>
              )}
              {resumeUrl ? (
                <a href={resumeUrl} target="_blank" rel="noopener noreferrer" style={s.ghostBtn}>
                  <FileText size={15} /> Open resume
                  <ExternalLink size={14} />
                </a>
              ) : (
                <span style={{ ...s.ghostBtn, opacity: 0.6, cursor: 'not-allowed' }}>
                  <FileText size={15} /> No resume on file
                </span>
              )}
            </div>
            {resumeUrl ? (
              <div style={{ ...s.section, marginTop: -8 }}>
                <div style={s.sectionTitle}>Resume preview</div>
                <DocumentPreview url={resumeUrl} label="Resume" />
              </div>
            ) : null}

            {stageUploads.length > 0 && (
              <div style={s.section}>
                <div style={s.sectionTitle}>Stage file uploads</div>
                {stageUploads.map((upload) => (
                  <div key={`${upload.stageName}-${upload.url}`} style={s.listItem}>
                    <div style={s.listTitle}>{upload.stageName}</div>
                    <div style={s.listSub}>
                      {upload.uploadedAt
                        ? `Uploaded ${formatDate(upload.uploadedAt)}`
                        : 'Uploaded by candidate'}
                    </div>
                    <a
                      href={upload.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ ...s.ghostBtn, marginTop: 10, display: 'inline-flex' }}
                    >
                      <FileText size={15} /> {upload.fileName || 'View file'}
                      <ExternalLink size={14} />
                    </a>
                  </div>
                ))}
              </div>
            )}

            <div style={s.section}>
              <div style={s.sectionTitle}>Contact</div>
              {candidate.email && (
                <div style={s.infoRow}><Mail size={14} /> {candidate.email}</div>
              )}
              {candidate.phone && (
                <div style={s.infoRow}><Phone size={14} /> {candidate.phone}</div>
              )}
              {candidate.location && (
                <div style={s.infoRow}><MapPin size={14} /> {candidate.location}</div>
              )}
            </div>

            {(application.matchScore != null || totalExperienceLabel != null || application.source) && (
              <div style={s.section}>
                <div style={s.sectionTitle}>Application</div>
                {application.matchScore != null && (
                  <span style={s.metaBadge}>Match {application.matchScore}%</span>
                )}
                {totalExperienceLabel != null && (
                  <span style={s.metaBadge}>{totalExperienceLabel} yrs experience</span>
                )}
                {application.source && (
                  <span style={s.metaBadge}>Source: {application.source}</span>
                )}
                {application.status && (
                  <span style={s.metaBadge}>Status: {application.status}</span>
                )}
              </div>
            )}

            {candidate.bio && (
              <div style={s.section}>
                <div style={s.sectionTitle}>About</div>
                <p style={s.bio}>{candidate.bio}</p>
              </div>
            )}

            {(candidate.experienceLevel || totalExperienceLabel != null) && (
              <div style={s.section}>
                <div style={s.sectionTitle}>Experience summary</div>
                {candidate.experienceLevel && (
                  <span style={s.metaBadge}>{candidate.experienceLevel} level</span>
                )}
                {totalExperienceLabel != null && (
                  <span style={s.metaBadge}>{totalExperienceLabel} total years</span>
                )}
              </div>
            )}

            {candidate.skills?.length > 0 && (
              <div style={s.section}>
                <div style={s.sectionTitle}>Skills</div>
                <div style={s.chipRow}>
                  {candidate.skills.map((sk, i) => (
                    <span key={sk.name || i} style={s.chip}>
                      {sk.name}{sk.level ? ` · ${sk.level}` : ''}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {candidate.experience?.length > 0 && (
              <div style={s.section}>
                <div style={s.sectionTitle}>Work experience</div>
                {candidate.experience.map((exp, i) => (
                  <div key={i} style={s.listItem}>
                    <div style={s.listTitle}>
                      <Briefcase size={12} style={{ display: 'inline', marginRight: 6, verticalAlign: -2 }} />
                      {exp.role} · {exp.company}
                    </div>
                    <div style={s.listSub}>
                      {formatYearRange(
                        formatDate(exp.startDate) || exp.startDate,
                        formatDate(exp.endDate) || exp.endDate,
                        exp.isCurrent,
                      )}
                    </div>
                    {exp.description && <p style={{ ...s.listSub, marginTop: 8 }}>{exp.description}</p>}
                  </div>
                ))}
              </div>
            )}

            {candidate.education?.length > 0 && (
              <div style={s.section}>
                <div style={s.sectionTitle}>Education</div>
                {candidate.education.map((ed, i) => (
                  <div key={i} style={s.listItem}>
                    <div style={s.listTitle}>
                      <GraduationCap size={12} style={{ display: 'inline', marginRight: 6, verticalAlign: -2 }} />
                      {ed.degree || 'Degree'}{ed.institute ? ` · ${ed.institute}` : ''}
                    </div>
                    {(ed.startYear || ed.endYear) && (
                      <div style={s.listSub}>
                        {formatYearRange(ed.startYear, ed.endYear, false)}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {candidate.certifications?.length > 0 && (
              <div style={s.section}>
                <div style={s.sectionTitle}>Certifications</div>
                {candidate.certifications.map((c, i) => (
                  <div key={i} style={s.listItem}>
                    <div style={s.listTitle}>{c.name}</div>
                    {(c.issuer || c.year) && (
                      <div style={s.listSub}>
                        {[c.issuer, c.year].filter(Boolean).join(' · ')}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
