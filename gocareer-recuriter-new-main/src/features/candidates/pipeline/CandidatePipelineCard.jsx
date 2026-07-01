import { memo, useCallback } from 'react';
import { Calendar, FileText, MessageSquare, MoreHorizontal, User } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { getStageMeta } from './pipeline.constants.js';
import { normalizeCandidateApp, avatarColor, initials } from './pipeline.utils.js';
import { setDragAppData } from './pipeline.dnd.js';

function scoreStyle(score) {
  if (!score) return { bg: 'rgba(161,168,184,0.12)', color: '#A1A8B8' };
  if (score >= 90) return { bg: 'rgba(16,185,129,0.15)', color: '#10B981' };
  if (score >= 75) return { bg: 'rgba(245,158,11,0.15)', color: '#F59E0B' };
  return { bg: 'rgba(239,68,68,0.12)', color: '#EF4444' };
}

function CandidatePipelineCard({
  app,
  isOverlay,
  isDragging,
  compact,
  dragDisabled,
  onDragStart,
  onDragEnd,
  onViewProfile,
  onSchedule,
  onMessage,
  showOfferButton,
  onCreateOffer,
  stages,
  onMove,
}) {
  const data = normalizeCandidateApp(app);
  const sc = scoreStyle(data.score);
  const statusLine =
    data.stageDateLabel ||
    (data.appliedDate ? `Applied on ${data.appliedDate}` : null);

  const draggable = !dragDisabled && !isOverlay;

  const handleDragStart = useCallback(
    (e) => {
      setDragAppData(e.dataTransfer, app._id, app.currentStage);
      if (e.dataTransfer.setDragImage) {
        const el = e.currentTarget;
        e.dataTransfer.setDragImage(el, el.offsetWidth / 2, 20);
      }
      onDragStart?.(app._id);
    },
    [app._id, app.currentStage, onDragStart],
  );

  const handleDragEnd = useCallback(() => {
    onDragEnd?.();
  }, [onDragEnd]);

  return (
    <article
      draggable={draggable}
      onDragStart={draggable ? handleDragStart : undefined}
      onDragEnd={draggable ? handleDragEnd : undefined}
      className={`pipeline-card ${compact ? 'pipeline-card--compact' : ''} ${isDragging ? 'pipeline-card--dragging' : ''} ${isOverlay ? 'pipeline-card--overlay' : ''}`}
    >
      <div className="pipeline-card__top">
        <div className="pipeline-card__profile">
          <div
            className="pipeline-card__avatar"
            style={{ background: avatarColor(data.id) }}
            aria-hidden
          >
            {initials(data.name)}
          </div>
          <div className="min-w-0">
            <h4 className="pipeline-card__name">{data.name}</h4>
            <p className="pipeline-card__email">{data.email}</p>
          </div>
        </div>
        {!isOverlay && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="grid size-7 shrink-0 place-items-center rounded-md text-[var(--pl-muted)] hover:bg-white/5"
                aria-label="More actions"
                onPointerDown={(e) => e.stopPropagation()}
              >
                <MoreHorizontal className="size-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-[10rem]">
              <DropdownMenuItem onClick={() => onViewProfile(app)}>View profile</DropdownMenuItem>
              <DropdownMenuItem onClick={() => onSchedule(app)}>Schedule interview</DropdownMenuItem>
              <DropdownMenuItem onClick={() => onMessage(app)}>Send message</DropdownMenuItem>
              {showOfferButton && (
                <DropdownMenuItem onClick={() => onCreateOffer(app)}>Create offer</DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {stages?.length > 0 && onMove && (
        <div className="pipeline-card__stage">
          <span className="pipeline-card__stage-label">Stage</span>
          <select
            className="pipeline-card__stage-select"
            value={app.currentStage}
            onChange={(e) => {
              if (e.target.value !== app.currentStage) {
                onMove(app, e.target.value);
              }
            }}
            onPointerDown={(e) => e.stopPropagation()}
            aria-label={`Move ${data.name} to stage`}
          >
            {stages.map((st) => (
              <option key={st} value={st}>
                {getStageMeta(st).label || st}
              </option>
            ))}
          </select>
        </div>
      )}

      {!compact && (data.experience || data.location) && (
        <p className="pipeline-card__meta-line">
          {[data.experience, data.location].filter(Boolean).join(' • ')}
        </p>
      )}

      {statusLine && <p className="pipeline-card__status">{statusLine}</p>}

      {data.stageFileUrl && (
        <a
          href={data.stageFileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="pipeline-card__file-link"
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
          title={data.stageFileName || 'View uploaded file'}
        >
          <FileText className="size-3.5 shrink-0" />
          <span className="truncate">{data.stageFileName || 'Stage file uploaded'}</span>
        </a>
      )}

      {compact && !isOverlay && (onViewProfile || onSchedule || onMessage) && (
        <div className="pipeline-card__compact-actions">
          {onViewProfile && (
            <button
              type="button"
              className="pipeline-card__compact-action-btn"
              onClick={() => onViewProfile(app)}
              onPointerDown={(e) => e.stopPropagation()}
              aria-label={`View ${data.name}`}
              title="View profile"
            >
              <User className="size-3.5" />
            </button>
          )}
          {onSchedule && (
            <button
              type="button"
              className="pipeline-card__compact-action-btn pipeline-card__compact-action-btn--primary"
              onClick={() => onSchedule(app)}
              onPointerDown={(e) => e.stopPropagation()}
              aria-label={`Schedule interview for ${data.name}`}
              title="Schedule interview"
            >
              <Calendar className="size-3.5" />
            </button>
          )}
          {onMessage && (
            <button
              type="button"
              className="pipeline-card__compact-action-btn"
              onClick={() => onMessage(app)}
              onPointerDown={(e) => e.stopPropagation()}
              aria-label={`Message ${data.name}`}
              title="Message"
            >
              <MessageSquare className="size-3.5" />
            </button>
          )}
        </div>
      )}

      {(data.skills.length > 0 || data.tags.length > 0) && (
        <div className="pipeline-card__tags">
          {(compact ? [...data.tags, ...data.skills] : [...data.skills, ...data.tags])
            .slice(0, compact ? 4 : 8)
            .map((t) => (
              <span key={t} className="pipeline-card__tag">
                {t}
              </span>
            ))}
        </div>
      )}

      {!compact && data.score != null && (
        <span className="pipeline-card__score" style={{ background: sc.bg, color: sc.color }}>
          Score: {data.score}%
        </span>
      )}

      {!compact && !isOverlay && (
        <div className="pipeline-card__actions">
          <button
            type="button"
            className="pipeline-card__action-btn"
            onClick={() => onViewProfile(app)}
            onPointerDown={(e) => e.stopPropagation()}
          >
            <User className="inline size-3" /> Profile
          </button>
          <button
            type="button"
            className="pipeline-card__action-btn pipeline-card__action-btn--primary"
            onClick={() => onSchedule(app)}
            onPointerDown={(e) => e.stopPropagation()}
          >
            <Calendar className="inline size-3" /> Schedule
          </button>
          <button
            type="button"
            className="pipeline-card__action-btn"
            onClick={() => onMessage(app)}
            onPointerDown={(e) => e.stopPropagation()}
          >
            <MessageSquare className="inline size-3" /> Message
          </button>
        </div>
      )}
    </article>
  );
}

export default memo(CandidatePipelineCard);
