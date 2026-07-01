import { useState, useEffect } from 'react';
import CandidatePipelineCard from './CandidatePipelineCard.jsx';
import { getStageMeta } from './pipeline.constants.js';
import PipelineEmptyState from './PipelineEmptyState.jsx';

export default function MobilePipelineView({
  stages,
  grouped,
  onViewProfile,
  onSchedule,
  onMessage,
  onCreateOffer,
  showOfferForApp,
}) {
  const [mobileStage, setMobileStage] = useState(stages[0] || '');

  useEffect(() => {
    if (stages.length && !stages.includes(mobileStage)) {
      setMobileStage(stages[0]);
    }
  }, [stages, mobileStage]);

  const apps = grouped[mobileStage] || [];
  const meta = getStageMeta(mobileStage);

  return (
    <div className="pipeline-mobile">
      <select
        className="pipeline-mobile__stage-select"
        value={mobileStage}
        onChange={(e) => setMobileStage(e.target.value)}
        aria-label="Select pipeline stage"
      >
        {stages.map((st) => {
          const m = getStageMeta(st);
          const count = (grouped[st] || []).length;
          return (
            <option key={st} value={st}>
              {m.label || st} ({count})
            </option>
          );
        })}
      </select>

      <div className="pipeline-mobile__list admin-scroll">
        {apps.length === 0 ? (
          <PipelineEmptyState variant="column" stage={meta.label || mobileStage} />
        ) : (
          apps.map((app) => (
            <div key={app._id} style={{ marginBottom: 10 }}>
              <CandidatePipelineCard
                app={app}
                dragDisabled
                onViewProfile={onViewProfile}
                onSchedule={onSchedule}
                onMessage={onMessage}
                onCreateOffer={onCreateOffer}
                showOfferButton={showOfferForApp(app)}
              />
            </div>
          ))
        )}
      </div>
    </div>
  );
}
