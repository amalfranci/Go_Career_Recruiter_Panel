import { useState, useRef, useEffect } from 'react';
import {
  Building2, MapPin, Clock, MoreHorizontal, Pencil, Trash2,
  Users, ArrowRight, Briefcase, GraduationCap, UserCog,
  Wifi, IndianRupee, Layers,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { deleteJob } from '../api/jobs.api.js';
import { JOBS, STATUS_STYLES, TYPE_STYLES, formatSalary, formatWorkSetup } from '../jobs.theme.js';
import { getKanbanId } from '../utils/kanbanUsage.js';
import { getDisplaySkills } from '../utils/formatSkills.js';

export default function JobCard({ job, onEdit, index = 0 }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [menuOpen, setMenuOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const menuRef = useRef(null);

  const statusKey = (job.status || 'draft').toUpperCase();
  const status = STATUS_STYLES[statusKey] || STATUS_STYLES.DRAFT;
  const typeKey = job.selectedType || (job.rawData?.isConsultancy ? 'consultant' : 'job');
  const type = TYPE_STYLES[typeKey] || TYPE_STYLES.job;

  const applied = job.metrics?.applied ?? 0;
  const interview = job.metrics?.interview ?? 0;
  const offered = job.metrics?.offered ?? 0;
  const total = job.metrics?.total ?? 0;
  const max = Math.max(total, 1);
  const salary = formatSalary(job.rawData || job);
  const skillSource = job.skills || job.rawData?.skills || [];
  const { visible: skillChips, extra: extraSkills, total: skillTotal } = getDisplaySkills(skillSource, {
    maxVisible: 3,
    maxLabelLen: 14,
  });

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const stop = (e) => e.stopPropagation();

  const handleDelete = async (e) => {
    stop(e);
    setMenuOpen(false);
    if (!confirm(`Delete "${job.title}"?`)) return;
    try {
      await deleteJob(job.id);
      queryClient.invalidateQueries(['jobs']);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete job.');
    }
  };

  const handleEdit = (e) => {
    stop(e);
    setMenuOpen(false);
    onEdit?.(job);
  };

  const TypeIcon = typeKey === 'internship' ? GraduationCap : typeKey === 'consultant' ? UserCog : Briefcase;
  const kanbanIdStr = job.kanbanId || getKanbanId(job.rawData || job);

  const goToApplications = () => navigate(`/candidates?jobId=${job.id}`);

  const goToPipeline = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!kanbanIdStr) {
      window.alert('This job has no hiring pipeline assigned. Edit the job and select a pipeline first.');
      return;
    }
    navigate(`/kanbans?kanbanId=${encodeURIComponent(kanbanIdStr)}`);
  };

  const cardShellStyle = {
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    background: JOBS.surface,
    border: `1px solid ${hovered ? JOBS.accentRing : JOBS.border}`,
    borderRadius: JOBS.radiusLg,
    boxShadow: hovered ? JOBS.shadowLg : JOBS.shadowMd,
    transform: hovered ? 'translateY(-4px)' : 'none',
    transition: JOBS.transition,
    overflow: 'hidden',
  };

  return (
    <article
      ref={menuRef}
      className="jobs-job-card jobs-card-enter"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: 'relative',
        height: '100%',
        animationDelay: `${Math.min(index * 50, 300)}ms`,
      }}
    >
      <div style={cardShellStyle}>
        {/* Top accent */}
        <div
          style={{
            height: 3,
            background: `linear-gradient(90deg, ${type.accent} 0%, ${JOBS.accent} 100%)`,
          }}
        />

        <div
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && goToApplications()}
          onClick={goToApplications}
          style={{
            padding: '18px 18px 0',
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
            cursor: 'pointer',
            minHeight: 0,
          }}
        >
          {/* Header row */}
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, flex: 1, minWidth: 0 }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  fontSize: 11,
                  fontWeight: 600,
                  padding: '4px 10px',
                  borderRadius: 20,
                  background: type.bg,
                  color: type.accent,
                }}
              >
                <TypeIcon size={12} />
                {type.short}
              </span>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  fontSize: 11,
                  fontWeight: 600,
                  padding: '4px 10px',
                  borderRadius: 20,
                  background: status.bg,
                  color: status.color,
                }}
              >
                <span
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    background: status.dot,
                  }}
                />
                {status.label}
              </span>
            </div>
            <button
              type="button"
              onClick={(e) => { stop(e); setMenuOpen((o) => !o); }}
              style={{
                width: 32,
                height: 32,
                borderRadius: JOBS.radiusSm,
                border: `1px solid ${JOBS.border}`,
                background: hovered ? JOBS.surfaceMuted : '#fff',
                color: JOBS.textSecondary,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                cursor: 'pointer',
              }}
            >
              <MoreHorizontal size={16} />
            </button>
          </div>

          {/* Title & meta */}
          <div>
            <h3
              style={{
                margin: 0,
                fontSize: 17,
                fontWeight: 700,
                color: JOBS.text,
                lineHeight: 1.35,
                letterSpacing: '-0.025em',
              }}
            >
              {job.title}
            </h3>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '10px 14px',
                marginTop: 10,
                fontSize: 12,
                fontWeight: 500,
                color: JOBS.textSecondary,
              }}
            >
              {job.department && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Building2 size={13} strokeWidth={2} />
                  {job.department}
                </span>
              )}
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <MapPin size={13} strokeWidth={2} />
                {job.location || 'Remote'}
              </span>
              {job.workSetup && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Wifi size={13} strokeWidth={2} />
                  {formatWorkSetup(job.workSetup)}
                </span>
              )}
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Clock size={13} strokeWidth={2} />
                {job.daysOpen ?? 0}d open
              </span>
            </div>
          </div>

          {/* Salary */}
          {salary && (
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 13,
                fontWeight: 600,
                color: JOBS.text,
                padding: '8px 12px',
                background: JOBS.surfaceMuted,
                borderRadius: JOBS.radiusMd,
                border: `1px solid ${JOBS.borderLight}`,
                width: 'fit-content',
              }}
            >
              <IndianRupee size={14} color={JOBS.accent} />
              {salary}
            </div>
          )}

          {/* Skills */}
          {skillTotal > 0 && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                height: 28,
                maxWidth: '100%',
                overflow: 'hidden',
              }}
              title={skillSource.join(', ')}
            >
              {skillChips.map((chip) => (
                <span
                  key={chip.key}
                  title={chip.full}
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    padding: '2px 8px',
                    borderRadius: 6,
                    background: JOBS.accentSoft,
                    color: JOBS.accent,
                    border: '1px solid rgba(79, 70, 229, 0.12)',
                    maxWidth: '32%',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                  }}
                >
                  {chip.label}
                </span>
              ))}
              {extraSkills > 0 && (
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    padding: '4px 10px',
                    color: JOBS.textMuted,
                  }}
                >
                  +{extraSkills}
                </span>
              )}
            </div>
          )}

        </div>

        {/* Pipeline — opens kanban board (separate from applications click target) */}
        <div style={{ padding: '14px 18px 0' }}>
          <button
            type="button"
            onClick={goToPipeline}
            onMouseDown={stop}
            title={kanbanIdStr ? 'Open hiring pipeline' : 'No pipeline assigned'}
            style={{
              width: '100%',
              textAlign: 'left',
              background: JOBS.surfaceMuted,
              border: `1px solid ${JOBS.borderLight}`,
              borderRadius: JOBS.radiusMd,
              padding: '14px 16px',
              cursor: 'pointer',
              transition: JOBS.transition,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 12,
              }}
            >
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  color: JOBS.accent,
                  textTransform: 'uppercase',
                }}
              >
                <Layers size={14} />
                Pipeline
              </span>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  fontSize: 13,
                  fontWeight: 700,
                  color: JOBS.text,
                }}
              >
                <Users size={14} />
                {total} total
              </span>
            </div>
            <div
              style={{
                display: 'flex',
                height: 6,
                borderRadius: 20,
                overflow: 'hidden',
                background: '#e2e8f0',
                marginBottom: 12,
              }}
            >
              <div style={{ width: `${(applied / max) * 100}%`, background: '#3b82f6', transition: JOBS.transition }} />
              <div style={{ width: `${(interview / max) * 100}%`, background: '#f59e0b', transition: JOBS.transition }} />
              <div style={{ width: `${(offered / max) * 100}%`, background: '#10b981', transition: JOBS.transition }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {[
                { label: 'Applied', val: applied, color: '#2563eb' },
                { label: 'Interview', val: interview, color: '#d97706' },
                { label: 'Offered', val: offered, color: '#059669' },
              ].map(({ label, val, color }) => (
                <div
                  key={label}
                  style={{
                    textAlign: 'center',
                    padding: '8px 4px',
                    background: '#fff',
                    borderRadius: JOBS.radiusSm,
                    border: `1px solid ${JOBS.borderLight}`,
                  }}
                >
                  <div style={{ fontSize: 18, fontWeight: 800, color, lineHeight: 1 }}>{val}</div>
                  <div style={{ fontSize: 10, fontWeight: 600, color: JOBS.textMuted, marginTop: 4 }}>{label}</div>
                </div>
              ))}
            </div>
          </button>
        </div>

        {/* Footer */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            marginTop: 'auto',
            padding: '14px 18px 16px',
            borderTop: `1px solid ${JOBS.borderLight}`,
          }}
        >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: `linear-gradient(135deg, ${JOBS.accent} 0%, #6366f1 100%)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 12,
                  fontWeight: 700,
                  color: '#fff',
                  flexShrink: 0,
                }}
              >
                {(job.manager || '—')
                  .split(' ')
                  .map((w) => w[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: JOBS.text,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {job.manager}
        </div>
                <div style={{ fontSize: 11, color: JOBS.textMuted, marginTop: 2 }}>Hiring manager</div>
            </div>
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                flexShrink: 0,
              }}
            >
              <button
                type="button"
                className="jobs-btn-ghost"
                onClick={goToPipeline}
                onMouseDown={stop}
                title={kanbanIdStr ? 'Open hiring pipeline' : 'No pipeline assigned'}
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  padding: '8px 12px',
                  borderRadius: JOBS.radiusSm,
                  border: `1px solid ${JOBS.border}`,
                  background: '#fff',
                  color: JOBS.accent,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  transition: JOBS.transition,
                }}
              >
                <Layers size={14} />
                Pipeline
              </button>
              <button
                type="button"
                onClick={(e) => { stop(e); goToApplications(); }}
                onMouseDown={stop}
                className="jobs-card-cta-arrow"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  fontSize: 12,
                  fontWeight: 600,
                  color: JOBS.accent,
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '8px 4px',
                  transition: JOBS.transition,
                }}
              >
                Applications
                <ArrowRight size={14} />
              </button>
            </div>
        </div>
      </div>

      {menuOpen && (
        <div
          style={{
            position: 'absolute',
            top: 52,
            right: 16,
            zIndex: 60,
            background: JOBS.surface,
            border: `1px solid ${JOBS.border}`,
            borderRadius: JOBS.radiusMd,
            boxShadow: JOBS.shadowLg,
            minWidth: 168,
            overflow: 'hidden',
          }}
        >
          <button
            type="button"
            onClick={handleEdit}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '11px 14px',
              border: 'none',
              background: 'transparent',
              fontSize: 13,
              fontWeight: 500,
              color: JOBS.text,
              cursor: 'pointer',
              textAlign: 'left',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = JOBS.surfaceMuted; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
          >
            <Pencil size={15} /> Edit listing
          </button>
          <button
            type="button"
            onClick={handleDelete}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '11px 14px',
              border: 'none',
              background: 'transparent',
              fontSize: 13,
              fontWeight: 500,
              color: '#dc2626',
              cursor: 'pointer',
              textAlign: 'left',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = '#fef2f2'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
          >
            <Trash2 size={15} /> Delete
          </button>
        </div>
      )}
    </article>
  );
}
