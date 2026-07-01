import { memo } from 'react';
import { Calendar, MessageSquare, MoreHorizontal, User } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { getStageMeta } from './pipeline.constants.js';
import { normalizeCandidateApp, avatarColor, initials } from './pipeline.utils.js';
import PipelineEmptyState from './PipelineEmptyState.jsx';

function scoreStyle(score) {
  if (!score) return { bg: 'rgba(161,168,184,0.12)', color: '#A1A8B8' };
  if (score >= 90) return { bg: 'rgba(16,185,129,0.15)', color: '#10B981' };
  if (score >= 75) return { bg: 'rgba(245,158,11,0.15)', color: '#F59E0B' };
  return { bg: 'rgba(239,68,68,0.12)', color: '#EF4444' };
}

function PipelineListView({
  apps,
  stages,
  onMove,
  onViewProfile,
  onSchedule,
  onMessage,
  onCreateOffer,
  showOfferForApp,
}) {
  if (apps.length === 0) {
    return (
      <div className="pipeline-view-panel">
        <PipelineEmptyState stage="candidates" />
      </div>
    );
  }

  return (
    <div className="pipeline-view-panel pipeline-list-view admin-scroll">
      <table className="pipeline-list-table">
        <thead>
          <tr>
            <th>Candidate</th>
            <th>Stage</th>
            <th>Experience</th>
            <th>Score</th>
            <th>Applied</th>
            <th aria-label="Actions" />
          </tr>
        </thead>
        <tbody>
          {apps.map((app) => {
            const data = normalizeCandidateApp(app);
            const stageMeta = getStageMeta(app.currentStage);
            const sc = scoreStyle(data.score);

            return (
              <tr key={app._id} className="pipeline-list-row">
                <td>
                  <div className="pipeline-list-candidate">
                    <div
                      className="pipeline-card__avatar"
                      style={{ background: avatarColor(data.id) }}
                      aria-hidden
                    >
                      {initials(data.name)}
                    </div>
                    <div className="min-w-0">
                      <p className="pipeline-list-name">{data.name}</p>
                      <p className="pipeline-list-email">{data.email}</p>
                    </div>
                  </div>
                </td>
                <td>
                  <select
                    className="pipeline-list-stage-select"
                    value={app.currentStage}
                    onChange={(e) => {
                      if (e.target.value !== app.currentStage) {
                        onMove(app, e.target.value);
                      }
                    }}
                    aria-label={`Move ${data.name} to stage`}
                  >
                    {stages.map((st) => (
                      <option key={st} value={st}>
                        {getStageMeta(st).label || st}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="pipeline-list-muted">
                  {[data.experience, data.location].filter(Boolean).join(' • ') || '—'}
                </td>
                <td>
                  {data.score != null ? (
                    <span
                      className="pipeline-list-score"
                      style={{ background: sc.bg, color: sc.color }}
                    >
                      {data.score}%
                    </span>
                  ) : (
                    <span className="pipeline-list-muted">—</span>
                  )}
                </td>
                <td className="pipeline-list-muted">{data.appliedDate || '—'}</td>
                <td>
                  <div className="pipeline-list-actions">
                    <button
                      type="button"
                      className="pipeline-list-action-btn"
                      onClick={() => onViewProfile(app)}
                      aria-label={`View ${data.name}`}
                    >
                      <User className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      className="pipeline-list-action-btn"
                      onClick={() => onSchedule(app)}
                      aria-label={`Schedule ${data.name}`}
                    >
                      <Calendar className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      className="pipeline-list-action-btn"
                      onClick={() => onMessage(app)}
                      aria-label={`Message ${data.name}`}
                    >
                      <MessageSquare className="size-3.5" />
                    </button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button
                          type="button"
                          className="pipeline-list-action-btn"
                          aria-label={`More actions for ${data.name}`}
                        >
                          <MoreHorizontal className="size-3.5" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => onViewProfile(app)}>
                          View profile
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onSchedule(app)}>
                          Schedule interview
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onMessage(app)}>
                          Send message
                        </DropdownMenuItem>
                        {showOfferForApp(app) && (
                          <DropdownMenuItem onClick={() => onCreateOffer(app)}>
                            Create offer
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default memo(PipelineListView);
