import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Layers, Pencil, Trash2, Briefcase, Star, ChevronRight, GitBranch, ArrowRight,
} from 'lucide-react';
import SaveSpinner from '@/components/shared/SaveSpinner.jsx';
import { formatUsageSummary } from '../utils/kanbanUsage.js';

const STAGE_COLORS = [
  '#7c3aed',
  '#6366f1',
  '#3b82f6',
  '#0ea5e9',
  '#10b981',
  '#14b8a6',
  '#f59e0b',
  '#ef4444',
];

function sortedStages(kanban) {
  return [...(kanban.stages || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

export default function KanbanPipelineCard({
  kanban,
  usage,
  isEditLocked = false,
  index = 0,
  isFocused = false,
  isDeleting = false,
  onEdit,
  onDelete,
  cardRef,
}) {
  const navigate = useNavigate();
  const [hovered, setHovered] = useState(false);
  const stages = sortedStages(kanban);
  const { chips } = formatUsageSummary(usage);
  const jobCount = usage?.jobs?.length ?? 0;
  const jobs = usage?.jobs?.slice(0, 4) ?? [];

  const openDetail = () => navigate(`/kanbans?kanbanId=${encodeURIComponent(kanban._id)}`);

  return (
    <article
      ref={cardRef}
      role="button"
      tabIndex={0}
      onClick={openDetail}
      onKeyDown={(e) => e.key === 'Enter' && openDetail()}
      className={`kanbans-pipeline-card kanbans-card-enter cursor-pointer${isFocused ? ' kanbans-pipeline-card--focused' : ''}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: 'var(--bg-card)',
        border: `1px solid ${isFocused ? 'var(--accent-purple)' : 'var(--border)'}`,
        borderRadius: 16,
        overflow: 'hidden',
        boxShadow: hovered ? 'var(--shadow-lg)' : 'var(--shadow-sm)',
        animationDelay: `${Math.min(index * 60, 360)}ms`,
      }}
    >
      <div
        style={{
          height: 4,
          background: kanban.isDefault
            ? 'linear-gradient(90deg, #10b981 0%, #7c3aed 50%, #6366f1 100%)'
            : 'linear-gradient(90deg, var(--accent-purple) 0%, #6366f1 100%)',
        }}
      />

      <div style={{ padding: '20px 20px 16px', flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              background: 'linear-gradient(135deg, rgba(124,58,237,0.15) 0%, rgba(99,102,241,0.2) 100%)',
              border: '1px solid rgba(124,58,237,0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--accent-purple)',
              flexShrink: 0,
            }}
          >
            <Layers size={22} strokeWidth={2} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
              <h3
                style={{
                  margin: 0,
                  fontSize: 17,
                  fontWeight: 700,
                  color: 'var(--text-primary)',
                  letterSpacing: '-0.02em',
                  lineHeight: 1.3,
                }}
              >
                {kanban.name}
              </h3>
              {kanban.isDefault && (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: 10,
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                    padding: '4px 8px',
                    borderRadius: 20,
                    background: 'rgba(16,185,129,0.12)',
                    color: '#059669',
                    border: '1px solid rgba(16,185,129,0.25)',
                    flexShrink: 0,
                  }}
                >
                  <Star size={10} fill="currentColor" />
                  Default
                </span>
              )}
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                marginTop: 8,
                fontSize: 12,
                fontWeight: 500,
                color: 'var(--text-muted)',
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <GitBranch size={13} />
                {stages.length} stages
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Briefcase size={13} />
                {jobCount} {jobCount === 1 ? 'job' : 'jobs'}
              </span>
            </div>
          </div>
        </div>

        {/* Stage flow */}
        <div
          style={{
            background: 'var(--bg-secondary)',
            border: '1px solid var(--divider)',
            borderRadius: 12,
            padding: '14px 12px',
          }}
        >
          <div
            style={{
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: '0.08em',
              color: 'var(--text-muted)',
              textTransform: 'uppercase',
              marginBottom: 12,
            }}
          >
            Hiring flow
          </div>
          {stages.length === 0 ? (
            <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>No stages configured</p>
          ) : (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 0,
                overflowX: 'auto',
                paddingBottom: 4,
                WebkitOverflowScrolling: 'touch',
              }}
            >
              {stages.map((st, i) => {
                const color = STAGE_COLORS[i % STAGE_COLORS.length];
                const isLast = i === stages.length - 1;
                return (
                  <div key={st._id || st.name || i} style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, minWidth: 72, maxWidth: 100 }}>
                      <div
                        className="kanbans-stage-dot"
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: '50%',
                          background: `${color}18`,
                          border: `2px solid ${color}`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 11,
                          fontWeight: 800,
                          color,
                        }}
                      >
                        {i + 1}
                      </div>
                      <span
                        style={{
                          fontSize: 10,
                          fontWeight: 600,
                          color: 'var(--text-secondary)',
                          textAlign: 'center',
                          lineHeight: 1.25,
                          maxWidth: 88,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                        }}
                        title={st.name}
                      >
                        {st.name}
                      </span>
                    </div>
                    {!isLast && (
                      <ChevronRight
                        size={14}
                        color="var(--text-disabled)"
                        style={{ flexShrink: 0, margin: '0 2px 18px' }}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Usage */}
        <div>
          <div
            style={{
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: '0.08em',
              color: 'var(--text-muted)',
              textTransform: 'uppercase',
              marginBottom: 10,
            }}
          >
            Linked jobs
          </div>
          {jobCount === 0 ? (
            <p
              style={{
                margin: 0,
                fontSize: 13,
                color: 'var(--text-secondary)',
                padding: '10px 12px',
                background: 'var(--bg-secondary)',
                borderRadius: 10,
                border: '1px dashed var(--border)',
              }}
            >
              Not assigned to any job yet
            </p>
          ) : (
            <>
              {chips.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
                  {chips.map((c) => (
                    <span
                      key={c.key}
                      style={{
                        padding: '4px 10px',
                        borderRadius: 20,
                        fontSize: 11,
                        fontWeight: 600,
                        background: 'rgba(124,58,237,0.1)',
                        color: 'var(--accent-purple-light)',
                        border: '1px solid rgba(124,58,237,0.2)',
                      }}
                    >
                      {c.label}
                    </span>
                  ))}
                </div>
              )}
              <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 6 }}>
                {jobs.map((job) => (
                  <li
                    key={job._id}
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/candidates?jobId=${job._id}`);
                    }}
                    style={{
                      fontSize: 13,
                      fontWeight: 500,
                      color: 'var(--text-primary)',
                      padding: '8px 10px',
                      background: 'var(--bg-card)',
                      border: '1px solid var(--divider)',
                      borderRadius: 8,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                    }}
                    title={job.title}
                  >
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{job.title}</span>
                    <ArrowRight size={14} style={{ flexShrink: 0, opacity: 0.5 }} />
                  </li>
                ))}
                {jobCount > 4 && (
                  <li
                    style={{ fontSize: 12, fontWeight: 600, color: 'var(--accent-purple)', paddingLeft: 10, cursor: 'pointer' }}
                    onClick={(e) => { e.stopPropagation(); openDetail(); }}
                  >
                    +{jobCount - 4} more — open pipeline
                  </li>
                )}
              </ul>
            </>
          )}
        </div>

        {/* Actions */}
        <div
          style={{
            display: 'flex',
            gap: 8,
            marginTop: 'auto',
            paddingTop: 14,
            borderTop: '1px solid var(--divider)',
          }}
        >
          <button
            type="button"
            className="kanbans-btn-ghost"
            disabled={isEditLocked}
            title={
              isEditLocked
                ? `Locked — ${kanban.applicationCount} candidate(s) in this pipeline`
                : 'Edit pipeline'
            }
            onClick={(e) => { e.stopPropagation(); if (!isEditLocked) onEdit(); }}
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              padding: '10px 14px',
              borderRadius: 10,
              fontSize: 13,
              fontWeight: 600,
              cursor: isEditLocked ? 'not-allowed' : 'pointer',
              opacity: isEditLocked ? 0.55 : 1,
              border: '1px solid var(--border)',
              background: 'var(--bg-secondary)',
              color: 'var(--text-primary)',
              transition: '0.2s ease',
            }}
          >
            <Pencil size={15} />
            {isEditLocked ? 'Locked' : 'Edit pipeline'}
          </button>
          {!kanban.isDefault ? (
          <button
            type="button"
            className="kanbans-btn-danger"
            disabled={isDeleting}
            onClick={(e) => { e.stopPropagation(); onDelete(); }}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              padding: '10px 14px',
              borderRadius: 10,
              fontSize: 13,
              fontWeight: 600,
              cursor: isDeleting ? 'wait' : 'pointer',
              border: '1px solid rgba(239,68,68,0.35)',
              background: 'rgba(239,68,68,0.06)',
              color: '#dc2626',
              minWidth: 100,
              transition: '0.2s ease',
            }}
          >
            {isDeleting ? <SaveSpinner size={15} /> : <Trash2 size={15} />}
            {isDeleting ? 'Deleting…' : 'Delete'}
          </button>
          ) : null}
        </div>
      </div>
    </article>
  );
}
