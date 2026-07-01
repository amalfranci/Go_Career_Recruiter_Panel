import { memo, useCallback, useRef, useState } from 'react';
import { MoreHorizontal } from 'lucide-react';
import VirtualColumnList from './VirtualColumnList.jsx';
import {
  getStageMeta,
  VIRTUALIZE_THRESHOLD,
  CARD_ESTIMATE_HEIGHT,
  COLUMN_PREVIEW_LIMIT,
} from './pipeline.constants.js';
import { useElementSize } from './useElementSize.js';
import CandidatePipelineCard from './CandidatePipelineCard.jsx';
import PipelineEmptyState from './PipelineEmptyState.jsx';

function PipelineColumn({
  stage,
  apps,
  activeDropStage,
  draggingAppId,
  onDragStart,
  onDragEnd,
  onColumnDragOver,
  onColumnDragLeave,
  onColumnDrop,
  onViewProfile,
  onSchedule,
  onMessage,
  onCreateOffer,
  showOfferForApp,
}) {
  const meta = getStageMeta(stage);
  const bodyRef = useRef(null);
  const { height: bodyHeight } = useElementSize(bodyRef);
  const [expanded, setExpanded] = useState(false);

  const dropActive = activeDropStage === stage;
  const useVirtual = apps.length >= VIRTUALIZE_THRESHOLD;
  const usePreview = !useVirtual && apps.length > COLUMN_PREVIEW_LIMIT && !expanded;
  const visibleApps = usePreview ? apps.slice(0, COLUMN_PREVIEW_LIMIT) : apps;
  const hiddenCount = usePreview ? apps.length - COLUMN_PREVIEW_LIMIT : 0;

  const cardProps = {
    compact: true,
    onDragStart,
    onDragEnd,
    onViewProfile,
    onSchedule,
    onMessage,
    onCreateOffer,
  };

  const renderCard = useCallback(
    (app) => (
      <CandidatePipelineCard
        key={app._id}
        app={app}
        {...cardProps}
        isDragging={draggingAppId === app._id}
        showOfferButton={showOfferForApp(app)}
      />
    ),
    [onDragStart, onDragEnd, onViewProfile, onSchedule, onMessage, onCreateOffer, showOfferForApp, draggingAppId],
  );

  const listHeight = Math.max(bodyHeight, 120);

  return (
    <section
      className={`pipeline-column ${dropActive ? 'pipeline-column--drop-active' : ''}`}
      aria-label={`${meta.label || stage} column`}
      onDragOver={(e) => onColumnDragOver(stage, e)}
      onDragLeave={() => onColumnDragLeave(stage)}
      onDrop={(e) => onColumnDrop(stage, e)}
    >
      <header className="pipeline-column__header">
        <div className="pipeline-column__header-left">
          <span className="pipeline-column__dot" style={{ background: meta.color }} aria-hidden />
          <span className="pipeline-column__name">{meta.label || stage}</span>
          <span className="pipeline-column__count">{apps.length}</span>
        </div>
        <button
          type="button"
          className="pipeline-column__menu-btn"
          aria-label="Column options"
        >
          <MoreHorizontal className="size-4" />
        </button>
      </header>

      <div ref={bodyRef} className="pipeline-column__body admin-scroll">
        {apps.length === 0 ? (
          <PipelineEmptyState variant="column" stage={meta.label || stage} />
        ) : useVirtual ? (
          <VirtualColumnList
            items={apps}
            height={listHeight}
            itemHeight={CARD_ESTIMATE_HEIGHT}
            renderItem={(app) => (
              <CandidatePipelineCard
                app={app}
                compact
                onDragStart={onDragStart}
                onDragEnd={onDragEnd}
                isDragging={draggingAppId === app._id}
                onViewProfile={onViewProfile}
                onSchedule={onSchedule}
                onMessage={onMessage}
                onCreateOffer={onCreateOffer}
                showOfferButton={showOfferForApp(app)}
              />
            )}
          />
        ) : (
          <>
            {visibleApps.map((app) => renderCard(app))}
            {hiddenCount > 0 && (
              <button
                type="button"
                className="pipeline-column__more"
                onClick={() => setExpanded(true)}
              >
                + {hiddenCount} more candidate{hiddenCount === 1 ? '' : 's'}
              </button>
            )}
          </>
        )}
      </div>
    </section>
  );
}

export default memo(PipelineColumn);
