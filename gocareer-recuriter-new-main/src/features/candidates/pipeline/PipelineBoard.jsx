import { useState, useMemo, useRef, useCallback } from 'react';
import PipelineColumn from './PipelineColumn.jsx';
import CandidatePipelineCard from './CandidatePipelineCard.jsx';
import { readDragAppId } from './pipeline.dnd.js';

const SCROLL_EDGE = 72;
const SCROLL_STEP = 14;

export default function PipelineBoard({
  stages,
  grouped,
  onMove,
  onViewProfile,
  onSchedule,
  onMessage,
  onCreateOffer,
  offerEligibleStageName,
}) {
  const [draggingAppId, setDraggingAppId] = useState(null);
  const [activeDropStage, setActiveDropStage] = useState(null);
  const scrollRef = useRef(null);

  const allApps = useMemo(() => Object.values(grouped).flat(), [grouped]);
  const appsById = useMemo(() => {
    const map = new Map();
    allApps.forEach((a) => map.set(a._id, a));
    return map;
  }, [allApps]);

  const draggingApp = draggingAppId ? appsById.get(draggingAppId) : null;

  const showOfferForApp = (app) =>
    Boolean(offerEligibleStageName) &&
    app.currentStage === offerEligibleStageName &&
    !app.hasOfferLetter;

  const autoScrollBoard = useCallback((clientX) => {
    const el = scrollRef.current;
    if (!el || clientX == null) return;
    const rect = el.getBoundingClientRect();
    if (clientX < rect.left + SCROLL_EDGE) {
      el.scrollLeft = Math.max(0, el.scrollLeft - SCROLL_STEP);
    } else if (clientX > rect.right - SCROLL_EDGE) {
      el.scrollLeft = Math.min(el.scrollWidth - el.clientWidth, el.scrollLeft + SCROLL_STEP);
    }
  }, []);

  const handleDragStart = useCallback((appId) => {
    setDraggingAppId(appId);
  }, []);

  const handleDragEnd = useCallback(() => {
    setDraggingAppId(null);
    setActiveDropStage(null);
  }, []);

  const handleColumnDragOver = useCallback(
    (stage, e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      setActiveDropStage(stage);
      autoScrollBoard(e.clientX);
    },
    [autoScrollBoard],
  );

  const handleColumnDragLeave = useCallback((stage) => {
    setActiveDropStage((prev) => (prev === stage ? null : prev));
  }, []);

  const handleColumnDrop = useCallback(
    (targetStage, e) => {
      e.preventDefault();
      const appId = readDragAppId(e.dataTransfer);
      setDraggingAppId(null);
      setActiveDropStage(null);
      if (!appId) return;
      const app = appsById.get(appId);
      if (app && app.currentStage !== targetStage) {
        onMove(app, targetStage);
      }
    },
    [appsById, onMove],
  );

  return (
    <div className="pipeline-board-wrap">
      <div ref={scrollRef} className="pipeline-board-scroll admin-scroll">
        <div className="pipeline-board-track">
          {stages.map((stage) => (
            <PipelineColumn
              key={stage}
              stage={stage}
              apps={grouped[stage] || []}
              activeDropStage={activeDropStage}
              draggingAppId={draggingAppId}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              onColumnDragOver={handleColumnDragOver}
              onColumnDragLeave={handleColumnDragLeave}
              onColumnDrop={handleColumnDrop}
              onViewProfile={onViewProfile}
              onSchedule={onSchedule}
              onMessage={onMessage}
              onCreateOffer={onCreateOffer}
              showOfferForApp={showOfferForApp}
            />
          ))}
        </div>
      </div>

      {draggingApp && (
        <div className="pipeline-drag-ghost" aria-hidden>
          <CandidatePipelineCard
            app={draggingApp}
            isOverlay
            compact
            dragDisabled
            onViewProfile={onViewProfile}
            onSchedule={onSchedule}
            onMessage={onMessage}
            onCreateOffer={onCreateOffer}
            showOfferButton={showOfferForApp(draggingApp)}
          />
        </div>
      )}
    </div>
  );
}
