import { memo } from 'react';
import CandidatePipelineCard from './CandidatePipelineCard.jsx';
import PipelineEmptyState from './PipelineEmptyState.jsx';

function PipelineGridView({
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
    <div className="pipeline-view-panel pipeline-grid-view admin-scroll">
      {apps.map((app) => (
        <CandidatePipelineCard
          key={app._id}
          app={app}
          dragDisabled
          stages={stages}
          onMove={onMove}
          onViewProfile={onViewProfile}
          onSchedule={onSchedule}
          onMessage={onMessage}
          onCreateOffer={onCreateOffer}
          showOfferButton={showOfferForApp(app)}
        />
      ))}
    </div>
  );
}

export default memo(PipelineGridView);
