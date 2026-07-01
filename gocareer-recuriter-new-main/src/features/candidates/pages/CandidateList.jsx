import { useState, useMemo, useEffect, useDeferredValue, useCallback, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { PAGE_FILL } from '@/lib/page-layout';
import Loader from '@/components/shared/Loader.jsx';
import { getJobApplications, moveApplicationStage } from '../api/candidates.api.js';
import { getJobs, parseJobsList } from '../../jobs/api/jobs.api.js';
import ScheduleInterviewModal from '../../schedule/components/ScheduleInterviewModal.jsx';
import CreateOfferModal from '../components/CreateOfferModal.jsx';
import RejectReasonModal from '../components/RejectReasonModal.jsx';
import CandidateDetailModal from '../components/CandidateDetailModal.jsx';
import JobDetailModal from '../../jobs/components/JobDetailModal.jsx';

import JobSummaryBar from '../pipeline/JobSummaryBar.jsx';
import PipelineToolbar from '../pipeline/PipelineToolbar.jsx';
import PipelineBoard from '../pipeline/PipelineBoard.jsx';
import PipelineGridView from '../pipeline/PipelineGridView.jsx';
import PipelineListView from '../pipeline/PipelineListView.jsx';
import MobilePipelineView from '../pipeline/MobilePipelineView.jsx';
import PipelineEmptyState from '../pipeline/PipelineEmptyState.jsx';
import { filterAndSortApps } from '../pipeline/pipeline.utils.js';
import {
  DEFAULT_PIPELINE_FILTERS,
  hasActivePipelineFilters,
} from '../pipeline/pipeline.constants.js';
import { isOnlineMeetingActionStage } from '../../jobs/utils/kanbanDefaults.js';

import '../pipeline/pipeline.theme.css';

export default function CandidateList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [selectedJobId, setSelectedJobId] = useState(searchParams.get('jobId') || '');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('recent');
  const [pipelineFilters, setPipelineFilters] = useState(DEFAULT_PIPELINE_FILTERS);
  const deferredSearch = useDeferredValue(search);

  const [schedulingApp, setSchedulingApp] = useState(null);
  const [offerModal, setOfferModal] = useState(null);
  const [rejectModal, setRejectModal] = useState(null);
  const [detailApplicationId, setDetailApplicationId] = useState(null);
  const [showJobDetails, setShowJobDetails] = useState(false);
  const [viewMode, setViewMode] = useState('kanban');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const pipelineAreaRef = useRef(null);
  const movingAppsRef = useRef(new Set());

  useEffect(() => {
    setSelectedJobId(searchParams.get('jobId') || '');
  }, [searchParams]);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === pipelineAreaRef.current);
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    const el = pipelineAreaRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  }, []);

  const selectJob = useCallback(
    (jobId) => {
      setSelectedJobId(jobId);
      if (jobId) setSearchParams({ jobId }, { replace: true });
      else setSearchParams({}, { replace: true });
    },
    [setSearchParams],
  );

  const { data: jobs = [] } = useQuery({
    queryKey: ['jobs', 'list', { limit: 50 }],
    queryFn: () => getJobs({ limit: 50 }).then(parseJobsList),
  });
  const jobList = Array.isArray(jobs) ? jobs : [];

  const { data: appData, isLoading } = useQuery({
    queryKey: ['applications', selectedJobId],
    queryFn: () => getJobApplications(selectedJobId).then((r) => r.data),
    enabled: !!selectedJobId,
  });

  const { grouped: rawGrouped = {}, stages = [], kanban, job: activeJob } = appData?.data || {};
  const selectedJob = activeJob || jobList.find((j) => j._id === selectedJobId);

  const allStages = useMemo(() => {
    const list = [...stages];
    const grouped = { ...rawGrouped };
    const ensure = (name) => {
      if (!name) return;
      if (!list.some((s) => s.toLowerCase() === name.toLowerCase())) list.push(name);
      if (!grouped[name]) grouped[name] = [];
    };
    if (list.length > 0) {
      kanban?.stages?.forEach((st) => {
        if (st.isRejected || st.isHired) ensure(st.name);
      });
      ensure('Rejected');
      ensure('Hired');
    }
    return { list, grouped };
  }, [stages, rawGrouped, kanban]);

  const filteredGrouped = useMemo(() => {
    const out = {};
    allStages.list.forEach((st) => {
      out[st] = filterAndSortApps(allStages.grouped[st] || [], {
        search: deferredSearch,
        sort,
        filters: pipelineFilters,
      });
    });
    return out;
  }, [allStages, deferredSearch, sort, pipelineFilters]);

  const totalApplicants = useMemo(
    () => Object.values(filteredGrouped).flat().length,
    [filteredGrouped],
  );

  const flatApps = useMemo(() => {
    const all = allStages.list.flatMap((st) => allStages.grouped[st] || []);
    return filterAndSortApps(all, { search: deferredSearch, sort, filters: pipelineFilters });
  }, [allStages, deferredSearch, sort, pipelineFilters]);

  const offerEligibleStageName = useMemo(() => {
    if (!kanban?.stages?.length) return null;
    const sorted = [...kanban.stages].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    const finalIdx = sorted.findIndex((s) => s.isFinal);
    if (finalIdx <= 0) return null;
    return sorted[finalIdx - 1]?.name ?? null;
  }, [kanban]);

  const isOfferStage = useCallback(
    (stageName) => {
      const stage = kanban?.stages?.find((s) => s.name === stageName);
      if (!stage) return false;
      if (stage.isRejected || stage.isHired) return false;
      if (/^hired$/i.test(stage.name) && stage.isFinal) return false;
      return Boolean(stage.isFinal);
    },
    [kanban],
  );

  const isHiredStage = useCallback(
    (stageName) => {
      const stage = kanban?.stages?.find((s) => s.name === stageName);
      if (stage?.isHired) return true;
      if (
        stage &&
        /^hired$/i.test(stage.name) &&
        stage.isFinal &&
        !stage.isRejected &&
        !stage.isHired
      ) {
        return true;
      }
      return /^hired$/i.test(stageName);
    },
    [kanban],
  );

  const isRejectedStage = useCallback(
    (stageName) => {
      const stage = kanban?.stages?.find((s) => s.name === stageName);
      if (stage?.isRejected) return true;
      return /^rejected$/i.test(stageName);
    },
    [kanban],
  );

  const canMoveToHired = useCallback(
    (app) => app.offerLetterStatus === 'accepted',
    [],
  );

  const showOfferForApp = useCallback(
    (app) =>
      Boolean(offerEligibleStageName) &&
      app.currentStage === offerEligibleStageName &&
      !app.hasOfferLetter,
    [offerEligibleStageName],
  );

  const executeMove = async (app, targetStage, rejectReason) => {
    if (app.currentStage === targetStage) return;
    if (movingAppsRef.current.has(app._id)) return;

    const jobId = selectedJobId;
    movingAppsRef.current.add(app._id);

    queryClient.setQueryData(['applications', jobId], (old) => {
      if (!old?.data) return old;
      const prevGrouped = old.data.grouped || {};
      const newGrouped = {};
      allStages.list.forEach((st) => {
        newGrouped[st] = (prevGrouped[st] || []).filter((a) => a._id !== app._id);
      });
      newGrouped[targetStage] = [
        ...(newGrouped[targetStage] || []),
        { ...app, currentStage: targetStage, movedAt: new Date().toISOString() },
      ];
      return { ...old, data: { ...old.data, grouped: newGrouped } };
    });

    try {
      const payload = { targetStageName: targetStage };
      if (rejectReason) payload.rejectReason = rejectReason;

      const res = await moveApplicationStage(app._id, payload);
      const updatedApp = res.data?.data;

      const mergedApp = updatedApp
        ? {
            ...app,
            ...updatedApp,
            hasOfferLetter: app.hasOfferLetter,
            offerLetterId: app.offerLetterId,
            offerLetterStatus: app.offerLetterStatus,
          }
        : { ...app, currentStage: targetStage, movedAt: new Date().toISOString() };

      if (updatedApp) {
        queryClient.setQueryData(['applications', jobId], (old) => {
          if (!old?.data) return old;
          const stageNames = [...(old.data.stages || [])];
          const ensureStage = (name) => {
            if (name && !stageNames.some((s) => s.toLowerCase() === name.toLowerCase())) {
              stageNames.push(name);
            }
          };
          ensureStage(updatedApp.currentStage);

          const prevGrouped = old.data.grouped || {};
          const newGrouped = {};
          stageNames.forEach((st) => {
            newGrouped[st] = (prevGrouped[st] || []).filter((a) => a._id !== app._id);
          });

          const destStage = targetStage;
          ensureStage(destStage);
          if (!newGrouped[destStage]) newGrouped[destStage] = [];

          newGrouped[destStage] = [
            ...newGrouped[destStage],
            mergedApp,
          ];

          return {
            ...old,
            data: {
              ...old.data,
              stages: stageNames,
              grouped: newGrouped,
            },
          };
        });
      } else {
        await queryClient.invalidateQueries({ queryKey: ['applications', jobId] });
      }

      if (isOnlineMeetingActionStage(targetStage, kanban)) {
        setSchedulingApp(mergedApp);
      }
    } catch (err) {
      const code = err.response?.data?.meta?.code ?? err.response?.data?.data?.code;
      if (code === 'OFFER_REQUIRED' && isOfferStage(targetStage)) {
        setOfferModal({ application: app, targetStage });
      } else {
        toast.error(err.response?.data?.message || 'Failed to move candidate.');
      }
      await queryClient.invalidateQueries({ queryKey: ['applications', jobId] });
    } finally {
      movingAppsRef.current.delete(app._id);
    }
  };

  const handleMove = async (app, targetStage) => {
    if (app.currentStage === targetStage) return;
    if (movingAppsRef.current.has(app._id)) return;

    if (isOfferStage(targetStage) && !app.hasOfferLetter) {
      setOfferModal({ application: app, targetStage });
      return;
    }

    if (isHiredStage(targetStage) && !canMoveToHired(app)) {
      toast.error(
        app.hasOfferLetter
          ? 'The candidate must accept the offer before moving to Hired.'
          : 'Create an offer letter and wait for the candidate to accept before moving to Hired.',
      );
      return;
    }

    if (isRejectedStage(targetStage)) {
      setRejectModal({ application: app, targetStage });
      return;
    }

    await executeMove(app, targetStage);
  };

  const handleMessage = useCallback(
    (app) => {
      const cid = app.candidateId?._id || app.candidateId;
      navigate(cid ? `/messages?candidate=${cid}` : '/messages');
    },
    [navigate],
  );

  const handleCreateOffer = useCallback(
    (app) => {
      const finalStage = kanban?.stages?.find((st) => st.isFinal);
      setOfferModal({
        application: app,
        targetStage: finalStage?.name || app.currentStage || 'Offer',
      });
    },
    [kanban],
  );

  const handleViewProfile = useCallback((app) => {
    setDetailApplicationId(app._id);
  }, []);

  const hasFilters =
    Boolean(search.trim()) || sort !== 'recent' || hasActivePipelineFilters(pipelineFilters);

  return (
    <div className={`applications-pipeline ${PAGE_FILL}`}>
      <div className="applications-pipeline__sticky-top">
        <header className="applications-pipeline__page-head">
          <h1 className="applications-pipeline__title">Applications</h1>
          <p className="applications-pipeline__subtitle">
            Manage and move candidates across stages.
          </p>
        </header>

        <JobSummaryBar
          jobList={jobList}
          selectedJobId={selectedJobId}
          selectedJob={selectedJob}
          totalApplicants={totalApplicants}
          isLoading={isLoading}
          onSelectJob={selectJob}
          onJobDetails={() => {
            if (selectedJobId) setShowJobDetails(true);
          }}
        />

        {selectedJobId && (
          <PipelineToolbar
            search={search}
            onSearchChange={setSearch}
            sort={sort}
            onSortChange={setSort}
            filters={pipelineFilters}
            onFiltersChange={setPipelineFilters}
            stages={allStages.list}
            hasFilters={hasFilters}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            isFullscreen={isFullscreen}
            onToggleFullscreen={toggleFullscreen}
            onClearFilters={() => {
              setSearch('');
              setSort('recent');
              setPipelineFilters(DEFAULT_PIPELINE_FILTERS);
            }}
          />
        )}
      </div>

      {!selectedJobId ? (
        <PipelineEmptyState />
      ) : isLoading ? (
        <div className="pipeline-center-state">
          <Loader />
        </div>
      ) : allStages.list.length === 0 ? (
        <PipelineEmptyState stage="pipeline" />
      ) : (
        <div
          ref={pipelineAreaRef}
          className={`applications-pipeline__content${isFullscreen ? ' is-fullscreen' : ''}`}
        >
          {viewMode === 'kanban' && (
            <PipelineBoard
              stages={allStages.list}
              grouped={filteredGrouped}
              onMove={handleMove}
              onViewProfile={handleViewProfile}
              onSchedule={setSchedulingApp}
              onMessage={handleMessage}
              onCreateOffer={handleCreateOffer}
              offerEligibleStageName={offerEligibleStageName}
            />
          )}

          {viewMode === 'grid' && (
            <PipelineGridView
              apps={flatApps}
              stages={allStages.list}
              onMove={handleMove}
              onViewProfile={handleViewProfile}
              onSchedule={setSchedulingApp}
              onMessage={handleMessage}
              onCreateOffer={handleCreateOffer}
              showOfferForApp={showOfferForApp}
            />
          )}

          {viewMode === 'list' && (
            <PipelineListView
              apps={flatApps}
              stages={allStages.list}
              onMove={handleMove}
              onViewProfile={handleViewProfile}
              onSchedule={setSchedulingApp}
              onMessage={handleMessage}
              onCreateOffer={handleCreateOffer}
              showOfferForApp={showOfferForApp}
            />
          )}

          <footer className="pipeline-footer">
            <span>
              Showing {totalApplicants} candidate{totalApplicants === 1 ? '' : 's'}
            </span>
          </footer>
        </div>
      )}

      {schedulingApp && (
        <ScheduleInterviewModal
          application={schedulingApp}
          onClose={() => setSchedulingApp(null)}
          onScheduled={() => queryClient.invalidateQueries(['interviews'])}
        />
      )}

      {offerModal && (
        <CreateOfferModal
          application={offerModal.application}
          targetStageName={offerModal.targetStage}
          onClose={() => setOfferModal(null)}
          onCreated={() => {
            queryClient.invalidateQueries(['applications', selectedJobId]);
            queryClient.invalidateQueries(['offers']);
          }}
        />
      )}

      {rejectModal && (
        <RejectReasonModal
          application={rejectModal.application}
          targetStageName={rejectModal.targetStage}
          onClose={() => setRejectModal(null)}
          onSubmit={async (rejectReason) => {
            const { application: app, targetStage } = rejectModal;
            setRejectModal(null);
            await executeMove(app, targetStage, rejectReason);
          }}
        />
      )}

      {showJobDetails && selectedJobId && (
        <JobDetailModal
          jobId={selectedJobId}
          initialJob={selectedJob}
          onClose={() => setShowJobDetails(false)}
        />
      )}

      {detailApplicationId && (
        <CandidateDetailModal
          applicationId={detailApplicationId}
          onClose={() => setDetailApplicationId(null)}
        />
      )}
    </div>
  );
}
