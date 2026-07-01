import { useState, useRef, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Plus, Search, ArrowLeft, Sparkles } from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import Header from '../../../components/shared/Header.jsx';
import KanbanModal from '../components/KanbanModal.jsx';
import KanbanPipelineCard from '../components/KanbanPipelineCard.jsx';
import KanbanDetailView from '../components/KanbanDetailView.jsx';
import KanbanCardSkeleton from '../components/KanbanCardSkeleton.jsx';
import { getMyKanbans, getJobs, deleteKanban, parseJobsList } from '../api/jobs.api.js';
import { buildKanbanUsageMap, isPipelineEditLocked } from '../utils/kanbanUsage.js';
import { useLayoutMobile, useMediaQuery } from '../../../hooks/useMediaQuery.js';
import { PAGE_FILL, PAGE_FILL_SCROLL, PAGE_FILL_SCROLL_COMPACT } from '@/lib/page-layout';
import { cn } from '@/lib/utils';
import '../styles/kanbans-dashboard.css';

const s = {
  toolbar: (stack) => ({
    display: 'flex',
    flexDirection: stack ? 'column' : 'row',
    alignItems: stack ? 'stretch' : 'center',
    gap: 12,
    minWidth: 0,
  }),
  searchBox: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 10,
    padding: '9px 14px',
    minWidth: 0,
  },
  searchInput: {
    flex: 1,
    border: 'none',
    outline: 'none',
    background: 'transparent',
    fontSize: 13,
    color: 'var(--text-primary)',
    minWidth: 0,
  },
  headerBtn: (primary) => ({
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    padding: '8px 16px',
    borderRadius: 10,
    border: primary ? 'none' : '1px solid var(--border)',
    background: primary ? 'var(--accent-purple)' : 'var(--bg-card)',
    color: primary ? '#fff' : 'var(--text-primary)',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  }),
  grid: (cols) => ({
    display: 'grid',
    gridTemplateColumns: cols,
    gap: 20,
    alignItems: 'stretch',
    minWidth: 0,
    width: '100%',
    maxWidth: 1600,
    margin: '0 auto',
  }),
  emptyWrap: {
    textAlign: 'center',
    padding: '56px 24px',
    background: 'var(--bg-card)',
    borderRadius: 16,
    border: '1px dashed var(--border)',
    maxWidth: 480,
    margin: '0 auto',
  },
  emptyIcon: {
    width: 80,
    height: 80,
    margin: '0 auto 20px',
    borderRadius: 20,
    background: 'linear-gradient(135deg, rgba(124,58,237,0.12) 0%, rgba(99,102,241,0.18) 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'var(--accent-purple)',
  },
};

export default function KanbanManage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const focusKanbanId = searchParams.get('kanbanId');
  const cardRefs = useRef({});
  const isMobile = useLayoutMobile();
  const isWide = useMediaQuery('(min-width: 1280px)');
  const gridCols = isWide
    ? 'repeat(3, minmax(0, 1fr))'
    : isMobile
      ? 'minmax(0, 1fr)'
      : 'repeat(2, minmax(0, 1fr))';
  const singleView = Boolean(focusKanbanId);
  const queryClient = useQueryClient();
  const [modal, setModal] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [search, setSearch] = useState('');

  const { data: kanbans = [], isLoading: loadingKanbans } = useQuery({
    queryKey: ['kanbans'],
    queryFn: () => getMyKanbans().then((r) => r.data?.data || []),
  });

  const { data: jobs = [], isLoading: loadingJobs } = useQuery({
    queryKey: ['jobs', 'list', { limit: 200 }],
    queryFn: () => getJobs({ limit: 200 }).then(parseJobsList),
  });

  const usageMap = buildKanbanUsageMap(jobs);
  const isLoading = loadingKanbans || loadingJobs;

  const focusedKanban = useMemo(
    () => (focusKanbanId ? kanbans.find((k) => String(k._id) === String(focusKanbanId)) : null),
    [kanbans, focusKanbanId],
  );

  const filteredKanbans = useMemo(() => {
    if (focusKanbanId) {
      return kanbans.filter((k) => String(k._id) === String(focusKanbanId));
    }
    const q = search.trim().toLowerCase();
    if (!q) return kanbans;
    return kanbans.filter((k) => {
      const names = (k.stages || []).map((st) => st.name).join(' ');
      return k.name?.toLowerCase().includes(q) || names.toLowerCase().includes(q);
    });
  }, [kanbans, search, focusKanbanId]);

  const clearPipelineFocus = () => setSearchParams({}, { replace: true });

  const invalidate = () => {
    queryClient.invalidateQueries(['kanbans']);
    queryClient.invalidateQueries(['jobs']);
  };

  const handleDelete = async (kanban) => {
    if (kanban.isDefault) return;
    const usage = usageMap[String(kanban._id)];
    const jobCount = usage?.jobs?.length || 0;
    if (jobCount > 0) {
      alert(
        `This pipeline is assigned to ${jobCount} job(s). Reassign or remove those jobs before deleting "${kanban.name}".`,
      );
      return;
    }
    if (!window.confirm(`Delete pipeline "${kanban.name}"? This cannot be undone.`)) return;
    setDeletingId(kanban._id);
    try {
      await deleteKanban(kanban._id);
      if (focusKanbanId === String(kanban._id)) {
        setSearchParams({}, { replace: true });
      }
      invalidate();
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to delete pipeline');
    } finally {
      setDeletingId(null);
    }
  };

  const openEdit = (kanban) => {
    if (isPipelineEditLocked(kanban)) {
      toast.error(
        `This pipeline has ${kanban.applicationCount} application(s). Create a new pipeline to change stages.`,
      );
      return;
    }
    setModal({ mode: 'edit', kanban });
  };

  const closeModal = () => setModal(null);

  return (
    <div className={cn('kanbans-page', PAGE_FILL)}>
      <Header
        title={singleView && focusedKanban ? focusedKanban.name : 'Hiring Pipelines'}
        subtitle={
          singleView && focusedKanban
            ? 'Pipeline details — stages and settings for this board'
            : 'Design stage flows, track which jobs use each board, and keep hiring consistent.'
        }
        showSearch={false}
        actions={
          <>
            <button type="button" className="kanbans-btn-ghost" style={s.headerBtn(false)} onClick={() => navigate('/jobs')}>
              <ArrowLeft size={14} />
              {!isMobile && 'Jobs'}
            </button>
            <button type="button" className="kanbans-btn-primary" style={s.headerBtn(true)} onClick={() => setModal({ mode: 'create' })}>
              <Plus size={14} />
              {isMobile ? 'New' : 'New pipeline'}
            </button>
          </>
        }
      />

      <div className={isMobile ? PAGE_FILL_SCROLL_COMPACT : PAGE_FILL_SCROLL}>
        {!isLoading && kanbans.length > 0 && !singleView && (
          <div style={s.toolbar(isMobile)}>
            <div className="kanbans-search" style={s.searchBox}>
              <Search size={15} color="var(--text-muted)" style={{ flexShrink: 0 }} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search pipelines or stage names…"
                style={s.searchInput}
                aria-label="Search pipelines"
              />
            </div>
            <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
              {filteredKanbans.length} of {kanbans.length}
            </span>
          </div>
        )}

        {isLoading ? (
          singleView ? (
            <div className="mx-auto w-full max-w-[1600px] animate-pulse space-y-5">
              <div className="h-32 rounded-2xl bg-muted" />
              <div className="grid grid-cols-4 gap-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-24 rounded-2xl bg-muted" />
                ))}
              </div>
              <div className="h-72 rounded-2xl bg-muted" />
            </div>
          ) : (
            <div style={s.grid(gridCols)}>
              {Array.from({ length: isMobile ? 2 : 3 }).map((_, i) => (
                <KanbanCardSkeleton key={i} index={i} />
              ))}
            </div>
          )
        ) : kanbans.length === 0 ? (
          <div style={s.emptyWrap}>
            <div style={s.emptyIcon}>
              <Sparkles size={36} strokeWidth={1.5} />
            </div>
            <h2 style={{ margin: '0 0 8px', fontSize: 18, fontWeight: 700, color: 'var(--text-primary)' }}>
              Create your first hiring pipeline
            </h2>
            <p style={{ margin: '0 0 24px', fontSize: 14, lineHeight: 1.6, color: 'var(--text-secondary)' }}>
              Pipelines define how candidates move from application to offer. Assign them when posting jobs.
            </p>
            <button type="button" className="kanbans-btn-primary" style={s.headerBtn(true)} onClick={() => setModal({ mode: 'create' })}>
              <Plus size={16} />
              Create pipeline
            </button>
          </div>
        ) : singleView && !focusedKanban ? (
          <div style={{ ...s.emptyWrap, padding: '40px 24px' }}>
            <p style={{ margin: '0 0 16px', fontSize: 14, color: 'var(--text-secondary)' }}>
              This pipeline could not be found. It may have been deleted.
            </p>
            <button type="button" style={s.headerBtn(false)} onClick={clearPipelineFocus}>
              View all pipelines
            </button>
          </div>
        ) : filteredKanbans.length === 0 ? (
          <div style={{ ...s.emptyWrap, padding: '40px 24px' }}>
            <p style={{ margin: 0, fontSize: 14, color: 'var(--text-secondary)' }}>
              No pipelines match &ldquo;{search}&rdquo;
            </p>
          </div>
        ) : singleView && focusedKanban ? (
          <KanbanDetailView
            kanban={focusedKanban}
            usage={usageMap[String(focusedKanban._id)]}
            isEditLocked={isPipelineEditLocked(focusedKanban)}
            onEdit={() => openEdit(focusedKanban)}
            onDelete={() => handleDelete(focusedKanban)}
            onViewAll={clearPipelineFocus}
            isDeleting={deletingId === focusedKanban._id}
          />
        ) : (
          <div style={s.grid(gridCols)}>
            {filteredKanbans.map((kanban, i) => (
              <KanbanPipelineCard
                key={kanban._id}
                kanban={kanban}
                usage={usageMap[String(kanban._id)]}
                isEditLocked={isPipelineEditLocked(kanban)}
                index={i}
                isFocused={focusKanbanId && String(kanban._id) === String(focusKanbanId)}
                isDeleting={deletingId === kanban._id}
                cardRef={(el) => {
                  if (el) cardRefs.current[String(kanban._id)] = el;
                }}
                onEdit={() => openEdit(kanban)}
                onDelete={() => handleDelete(kanban)}
              />
            ))}
          </div>
        )}
      </div>

      {modal && (
        <KanbanModal
          kanban={modal.mode === 'edit' ? modal.kanban : undefined}
          onClose={closeModal}
          onSaved={() => {
            invalidate();
            closeModal();
          }}
        />
      )}
    </div>
  );
}
