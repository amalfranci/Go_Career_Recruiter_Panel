import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Plus,
  Mail,
  Phone,
  Trash2,
  UserPlus,
  AlertCircle,
  CheckCircle,
  Users,
  X,
  Layers,
  Search,
  Check,
  Building2,
  ShieldCheck,
  Globe,
  Plug,
} from 'lucide-react';
import GoogleCalendarConnect from '../../../components/GoogleCalendarConnect.jsx';
// import ZoomConnect from '../../../components/ZoomConnect.jsx';
import TimezoneSelector from '../../../components/TimezoneSelector.jsx';
import { updateUserTimezone, getMe } from '../../auth/api/auth.api.js';
import { getUserTimezone } from '../../../utils/timezoneUtils.js';
import Header from '../../../components/shared/Header.jsx';
import { useLayoutMobile } from '../../../hooks/useMediaQuery.js';
import { useAuthStore } from '../../../app/store/auth.store.js';
import { APP_BASE_URL } from '../../../config/env.js';
import {
  createInterviewPanel,
  deleteInterviewPanel,
  deleteTeamMember,
  getSettingsData,
  inviteTeamMember,
} from '../api/settings.api.js';
import { getRecruiterVerificationStatus } from '../../auth/api/auth.api.js';
import DocumentPreview from '../../auth/components/DocumentPreview.jsx';
import CompanyProfilePanel from '../components/CompanyProfilePanel.jsx';
import { PAGE_FILL } from '@/lib/page-layout';
import SaveSpinner from '@/components/shared/SaveSpinner.jsx';
import FormSavingOverlay from '@/components/shared/FormSavingOverlay.jsx';

const s = {
  mainContent: (stack) => ({
    display: 'flex',
    flexDirection: stack ? 'column' : 'row',
    flex: 1,
    overflow: 'hidden',
    minWidth: 0,
  }),
  sidebar: (stack) => ({
    width: stack ? '100%' : 280,
    background: 'var(--bg-card)',
    borderRight: stack ? 'none' : '1px solid var(--border)',
    borderBottom: stack ? '1px solid var(--border)' : 'none',
    padding: stack ? '12px 16px' : '24px 16px',
    overflowX: stack ? 'auto' : 'hidden',
    overflowY: stack ? 'hidden' : 'auto',
    display: stack ? 'flex' : 'block',
    flexDirection: stack ? 'row' : 'column',
    flexShrink: 0,
    gap: stack ? 8 : 0,
    WebkitOverflowScrolling: 'touch',
  }),
  sidebarTitle: (stack, spaced) => ({
    fontSize: 12,
    fontWeight: 700,
    color: 'var(--text-muted)',
    letterSpacing: 1,
    marginBottom: stack ? 0 : 12,
    marginTop: spaced ? (stack ? 8 : 20) : 0,
    paddingLeft: stack ? 0 : 12,
    flexShrink: 0,
    alignSelf: 'center',
  }),
  navItem: (active, stack) => ({
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '12px 16px',
    borderRadius: 10,
    marginBottom: stack ? 0 : 6,
    whiteSpace: stack ? 'nowrap' : 'normal',
    cursor: 'pointer',
    background: active ? 'rgba(124,58,237,0.15)' : 'transparent',
    border: active ? '1px solid rgba(124,58,237,0.3)' : '1px solid transparent',
    color: active ? '#a78bfa' : 'var(--text-secondary)',
    fontSize: 14,
    fontWeight: active ? 600 : 500,
    transition: 'all 0.2s ease',
    flexShrink: 0,
  }),
  content: (compact) => ({
    flex: 1,
    overflowY: 'auto',
    padding: compact ? '16px' : '24px 32px',
    minWidth: 0,
    WebkitOverflowScrolling: 'touch',
  }),
  section: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 16,
    padding: 'clamp(16px, 4vw, 24px)',
    marginBottom: 24,
  },
  verifyCard: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 16,
    padding: '16px 18px',
    marginBottom: 16,
  },
  verifyTitle: { display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' },
  verifySub: { marginTop: 6, fontSize: 12, color: 'var(--text-secondary)' },
  verifyStatusBox: (status) => ({
    display: 'flex',
    alignItems: 'flex-start',
    gap: 12,
    padding: '14px 16px',
    borderRadius: 12,
    marginBottom: 20,
    border: `1px solid ${
      status === 'approved'
        ? 'rgba(16,185,129,0.28)'
        : status === 'pending'
          ? 'rgba(59,130,246,0.28)'
          : status === 'rejected'
            ? 'rgba(239,68,68,0.28)'
            : 'var(--border)'
    }`,
    background:
      status === 'approved'
        ? 'rgba(16,185,129,0.08)'
        : status === 'pending'
          ? 'rgba(59,130,246,0.08)'
          : status === 'rejected'
            ? 'rgba(239,68,68,0.08)'
            : 'var(--bg-secondary)',
  }),
  verifyStatusText: { fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.45 },
  verifyRejectionBox: {
    marginBottom: 20,
    padding: '14px 16px',
    borderRadius: 12,
    border: '1px solid rgba(239,68,68,0.35)',
    background: 'rgba(239,68,68,0.08)',
  },
  verifyRejectionTitle: {
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
    color: '#dc2626',
    marginBottom: 8,
  },
  verifyRejectionReason: {
    fontSize: 14,
    fontWeight: 500,
    color: 'var(--text-primary)',
    lineHeight: 1.55,
    whiteSpace: 'pre-wrap',
  },
  verifyReviewedAt: {
    marginTop: 10,
    fontSize: 12,
    color: 'var(--text-muted)',
  },
  verifyDocsGrid: (stack) => ({
    display: 'grid',
    gridTemplateColumns: stack ? '1fr' : 'repeat(2, minmax(0, 1fr))',
    gap: 16,
    marginTop: 4,
  }),
  verifyDocCard: {
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border)',
    borderRadius: 12,
    padding: '12px 14px',
    minWidth: 0,
  },
  verifyDocLabel: {
    fontSize: 11,
    fontWeight: 700,
    color: 'var(--text-muted)',
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
    marginBottom: 10,
  },
  verifyBadge: (status) => ({
    marginLeft: 8,
    display: 'inline-flex',
    alignItems: 'center',
    padding: '3px 8px',
    borderRadius: 999,
    fontSize: 11,
    fontWeight: 700,
    background:
      status === 'approved'
        ? 'rgba(16,185,129,0.15)'
        : status === 'pending'
          ? 'rgba(59,130,246,0.15)'
          : status === 'rejected'
            ? 'rgba(239,68,68,0.15)'
            : 'rgba(245,158,11,0.15)',
    color:
      status === 'approved'
        ? '#10b981'
        : status === 'pending'
          ? '#3b82f6'
          : status === 'rejected'
            ? '#ef4444'
            : '#f59e0b',
  }),
  verifyLink: { marginTop: 8, display: 'inline-block', fontSize: 12, color: 'var(--accent-purple-light)', textDecoration: 'underline' },
  sectionHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 },
  sectionTitle: { fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' },
  sectionDesc: { fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 },
  addBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    padding: '8px 16px',
    borderRadius: 10,
    border: 'none',
    background: 'var(--accent-purple)',
    color: '#fff',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0,0,0,0.7)',
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'center',
    zIndex: 1000,
    backdropFilter: 'blur(4px)',
    padding: 'max(16px, env(safe-area-inset-top), 5dvh) 16px max(24px, env(safe-area-inset-bottom))',
    overflowY: 'auto',
    WebkitOverflowScrolling: 'touch',
    overscrollBehavior: 'contain',
  },
  modal: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 16,
    padding: '24px',
    width: 'min(600px, 92vw)',
    maxHeight: '90vh',
    overflowY: 'auto',
    boxShadow: 'var(--shadow-lg)',
  },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  modalTitle: { fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 10 },
  closeBtn: {
    background: 'transparent',
    border: 'none',
    color: 'var(--text-secondary)',
    cursor: 'pointer',
    padding: 8,
    borderRadius: 8,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBody: { marginBottom: 24 },
  inputGroup: { display: 'flex', flexDirection: 'column', marginBottom: 20 },
  label: { fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: 1, marginBottom: 8 },
  input: {
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border)',
    borderRadius: 10,
    padding: '12px 16px',
    color: 'var(--text-primary)',
    fontSize: 14,
    outline: 'none',
    boxSizing: 'border-box',
  },
  modalActions: { display: 'flex', gap: 12, justifyContent: 'flex-end' },
  submitBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    padding: '12px 24px',
    borderRadius: 10,
    border: 'none',
    background: 'var(--accent-purple)',
    color: '#fff',
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
  },
  cancelBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    padding: '12px 24px',
    borderRadius: 10,
    border: '1px solid var(--border)',
    background: 'transparent',
    color: 'var(--text-secondary)',
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
  },
  memberCard: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    flexWrap: 'wrap',
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border)',
    borderRadius: 12,
    padding: '16px',
    marginBottom: 12,
  },
  memberInfo: { flex: '1 1 200px', minWidth: 0 },
  memberName: { fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4, wordBreak: 'break-word' },
  memberEmail: {
    fontSize: 13,
    color: 'var(--text-secondary)',
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
    rowGap: 6,
  },
  memberRole: {
    fontSize: 12,
    fontWeight: 600,
    padding: '4px 12px',
    borderRadius: 20,
    background: 'rgba(124,58,237,0.15)',
    color: '#a78bfa',
    marginLeft: 0,
  },
  statusBadge: (status) => ({
    fontSize: 11,
    fontWeight: 700,
    padding: '4px 10px',
    borderRadius: 20,
    background: status === 'pending' ? 'rgba(251,191,36,0.15)' : 'rgba(16,185,129,0.15)',
    color: status === 'pending' ? '#fbbf24' : '#10b981',
    marginLeft: 12,
  }),
  deleteBtn: {
    padding: '8px',
    borderRadius: 8,
    border: '1px solid rgba(239,68,68,0.3)',
    background: 'rgba(239,68,68,0.1)',
    color: '#ef4444',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  panelCard: {
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border)',
    borderRadius: 12,
    padding: '20px',
    marginBottom: 16,
  },
  panelHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12, gap: 12, flexWrap: 'wrap' },
  panelName: { fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 },
  panelType: {
    fontSize: 12,
    fontWeight: 600,
    padding: '4px 12px',
    borderRadius: 20,
    background: 'rgba(124,58,237,0.15)',
    color: '#a78bfa',
  },
  panelDesc: { fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12, lineHeight: 1.5 },
  panelMembers: { display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  panelMemberTag: {
    fontSize: 12,
    fontWeight: 500,
    padding: '6px 12px',
    borderRadius: 8,
    background: 'rgba(16,185,129,0.15)',
    color: '#10b981',
    display: 'flex',
    alignItems: 'center',
    gap: 6,
  },
  panelActions: { display: 'flex', gap: 8, flexWrap: 'wrap', flexShrink: 0 },
  empty: { textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: '50%',
    background: 'rgba(124,58,237,0.1)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 16px',
  },
  emptyText: { fontSize: 14, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8 },
  emptyDesc: { fontSize: 13, color: 'var(--text-muted)' },
  alert: (type) => ({
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    background: type === 'success' ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
    border: `1px solid ${type === 'success' ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}`,
    borderRadius: 10,
    padding: '12px 16px',
    marginBottom: 16,
    fontSize: 13,
    color: type === 'success' ? '#10b981' : '#fca5a5',
  }),
  toast: (type) => ({
    position: 'fixed',
    top: 20,
    right: 20,
    zIndex: 2000,
    minWidth: 280,
    maxWidth: 420,
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    background: type === 'success' ? 'rgba(16,185,129,0.95)' : 'rgba(239,68,68,0.95)',
    border: `1px solid ${type === 'success' ? 'rgba(16,185,129,1)' : 'rgba(239,68,68,1)'}`,
    borderRadius: 10,
    padding: '12px 14px',
    color: '#fff',
    fontSize: 13,
    fontWeight: 600,
    boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
  }),
  panelModal: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 20,
    padding: 'clamp(20px, 4vw, 28px)',
    width: 'min(680px, 96vw)',
    maxWidth: '100%',
    maxHeight: 'min(calc(100dvh - 48px), 760px)',
    marginTop: 'max(12px, env(safe-area-inset-top))',
    marginBottom: 'max(12px, env(safe-area-inset-bottom))',
    display: 'flex',
    flexDirection: 'column',
    minHeight: 0,
    overflow: 'hidden',
    boxShadow: '0 24px 64px rgba(0,0,0,0.4)',
    flexShrink: 0,
  },
  panelModalHeader: { flexShrink: 0, marginBottom: 16 },
  panelModalForm: {
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    minHeight: 0,
    overflow: 'hidden',
  },
  panelModalBodyScroll: {
    flex: 1,
    minHeight: 0,
    overflowY: 'auto',
    overflowX: 'hidden',
    WebkitOverflowScrolling: 'touch',
    overscrollBehavior: 'contain',
    paddingRight: 2,
    marginRight: -2,
  },
  panelModalFooter: {
    flexShrink: 0,
    display: 'flex',
    gap: 12,
    justifyContent: 'flex-end',
    flexWrap: 'wrap',
    paddingTop: 16,
    marginTop: 8,
    borderTop: '1px solid var(--border)',
  },
  memberPickerLabelRow: {
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 12,
    flexWrap: 'wrap',
    marginBottom: 10,
  },
  memberPickerHint: { fontSize: 12, color: 'var(--text-muted)', fontWeight: 500, maxWidth: '100%' },
  memberPickerCount: {
    fontSize: 12,
    fontWeight: 700,
    color: '#a78bfa',
    background: 'rgba(124,58,237,0.12)',
    padding: '4px 10px',
    borderRadius: 20,
    border: '1px solid rgba(124,58,237,0.25)',
  },
  memberSearchWrap: {
    position: 'relative',
    marginBottom: 14,
  },
  memberSearchIcon: {
    position: 'absolute',
    left: 14,
    top: '50%',
    transform: 'translateY(-50%)',
    color: 'var(--text-muted)',
    pointerEvents: 'none',
  },
  memberSearchInput: {
    width: '100%',
    boxSizing: 'border-box',
    padding: '12px 14px 12px 42px',
    borderRadius: 12,
    border: '1px solid var(--border)',
    background: 'var(--bg-secondary)',
    color: 'var(--text-primary)',
    fontSize: 14,
    outline: 'none',
  },
  selectedChipsWrap: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 8,
    minHeight: 36,
    marginBottom: 14,
    padding: '10px 12px',
    borderRadius: 12,
    background: 'rgba(124,58,237,0.06)',
    border: '1px dashed rgba(124,58,237,0.28)',
  },
  selectedChip: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    padding: '6px 10px 6px 12px',
    borderRadius: 999,
    background: 'var(--bg-card)',
    border: '1px solid rgba(124,58,237,0.35)',
    fontSize: 12,
    fontWeight: 600,
    color: 'var(--text-primary)',
    maxWidth: '100%',
  },
  selectedChipName: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 160 },
  chipRemove: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 22,
    height: 22,
    borderRadius: '50%',
    border: 'none',
    background: 'rgba(239,68,68,0.12)',
    color: '#f87171',
    cursor: 'pointer',
    flexShrink: 0,
  },
  pickerShell: {
    borderRadius: 16,
    border: '1px solid var(--border)',
    background: 'linear-gradient(165deg, rgba(124,58,237,0.07) 0%, var(--bg-secondary) 42%, var(--bg-secondary) 100%)',
    overflow: 'hidden',
    minHeight: 0,
  },
  pickerSectionHead: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '10px 14px',
    fontSize: 10,
    fontWeight: 800,
    letterSpacing: 1.2,
    color: 'var(--text-muted)',
    background: 'rgba(0,0,0,0.12)',
    borderBottom: '1px solid var(--border)',
  },
  memberPickRow: (selected) => ({
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    width: '100%',
    textAlign: 'left',
    padding: '12px 14px',
    border: 'none',
    borderBottom: '1px solid var(--border)',
    background: selected ? 'rgba(124,58,237,0.12)' : 'transparent',
    cursor: 'pointer',
    transition: 'background 0.15s ease',
    boxSizing: 'border-box',
  }),
  memberPickAvatar: (gradient) => ({
    width: 44,
    height: 44,
    borderRadius: '50%',
    flexShrink: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 14,
    fontWeight: 800,
    color: '#fff',
    background: gradient,
    letterSpacing: '-0.02em',
  }),
  memberPickBody: { flex: 1, minWidth: 0 },
  memberPickName: {
    fontSize: 15,
    fontWeight: 700,
    color: 'var(--text-primary)',
    marginBottom: 4,
    lineHeight: 1.25,
    wordBreak: 'break-word',
  },
  memberPickMeta: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    fontSize: 12,
    color: 'var(--text-muted)',
  },
  memberPickMetaItem: { display: 'flex', alignItems: 'center', gap: 4, minWidth: 0 },
  memberPickRole: {
    fontSize: 11,
    fontWeight: 700,
    padding: '4px 10px',
    borderRadius: 8,
    background: 'rgba(124,58,237,0.18)',
    color: '#c4b5fd',
    flexShrink: 0,
  },
  memberPickRoleAlt: {
    fontSize: 11,
    fontWeight: 700,
    padding: '4px 10px',
    borderRadius: 8,
    background: 'rgba(6,182,212,0.15)',
    color: '#67e8f9',
    flexShrink: 0,
  },
  memberPickCheck: (on) => ({
    width: 26,
    height: 26,
    borderRadius: '50%',
    flexShrink: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: on ? 'none' : '2px solid var(--border)',
    background: on ? 'linear-gradient(135deg,#7c3aed,#a855f7)' : 'transparent',
    color: '#fff',
  }),
  pickerEmpty: {
    padding: '28px 16px',
    textAlign: 'center',
    fontSize: 13,
    color: 'var(--text-muted)',
    lineHeight: 1.5,
  },
};

const SETTINGS_TABS = ['team', 'panels', 'preferences', 'integrations', 'verification', 'company'];

export default function Settings() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const isMobile = useLayoutMobile();
  const tabFromUrl = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState(
    SETTINGS_TABS.includes(tabFromUrl) ? tabFromUrl : 'team',
  );
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showPanelModal, setShowPanelModal] = useState(false);
  const [inviteForm, setInviteForm] = useState({ name: '', email: '', phone: '', role: '' });
  const [panelForm, setPanelForm] = useState({ name: '', type: '', description: '', members: [] });
  const [teamMembers, setTeamMembers] = useState([]);
  const [panels, setPanels] = useState([]);
  const [alert, setAlert] = useState(null);
  const [toast, setToast] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmittingInvite, setIsSubmittingInvite] = useState(false);
  const [isSubmittingPanel, setIsSubmittingPanel] = useState(false);
  const [inviteError, setInviteError] = useState('');
  const user = useAuthStore((st) => st.user);
  const accessToken = useAuthStore((st) => st.accessToken);
  const setAuth = useAuthStore((st) => st.setAuth);
  const [timezone, setTimezone] = useState(user?.timezone || getUserTimezone());
  const [timezoneSaving, setTimezoneSaving] = useState(false);
  const [timezoneMsg, setTimezoneMsg] = useState('');

  useEffect(() => {
    if (user?.timezone) setTimezone(user.timezone);
  }, [user?.timezone]);
  const [colleagueRecruiters, setColleagueRecruiters] = useState([]);
  const [memberSearch, setMemberSearch] = useState('');
  const [verification, setVerification] = useState(null);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    const load = async () => {
      try {
        const [res, vr] = await Promise.all([
          getSettingsData(),
          getRecruiterVerificationStatus().catch(() => null),
        ]);
        setTeamMembers(res.data?.data?.teamMembers || []);
        setPanels(res.data?.data?.panels || []);
        setColleagueRecruiters(res.data?.data?.colleagueRecruiters || []);
        if (vr?.data?.data) setVerification(vr.data.data);
      } catch (e) {
        const msg = e?.response?.data?.message || 'Failed to load settings';
        setAlert({ type: 'error', message: msg });
        showToast('error', msg);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab && SETTINGS_TABS.includes(tab)) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  useEffect(() => {
    const google = searchParams.get('google');
    if (google === 'connected') {
      showToast('success', 'Google Calendar connected successfully');
      setActiveTab('integrations');
      searchParams.delete('google');
      searchParams.delete('message');
      setSearchParams(searchParams, { replace: true });
    } else if (google === 'error') {
      const msg = searchParams.get('message') || 'Google connection failed';
      showToast('error', decodeURIComponent(msg));
      setActiveTab('integrations');
      searchParams.delete('google');
      searchParams.delete('message');
      setSearchParams(searchParams, { replace: true });
    }

    // const zoom = searchParams.get('zoom');
    // if (zoom === 'connected') {
    //   showToast('success', 'Zoom connected successfully');
    //   setActiveTab('integrations');
    //   searchParams.delete('zoom');
    //   searchParams.delete('message');
    //   setSearchParams(searchParams, { replace: true });
    // } else if (zoom === 'error') {
    //   const msg = searchParams.get('message') || 'Zoom connection failed';
    //   showToast('error', decodeURIComponent(msg));
    //   setActiveTab('integrations');
    //   searchParams.delete('zoom');
    //   searchParams.delete('message');
    //   setSearchParams(searchParams, { replace: true });
    // }
  }, []);

  const handleInviteSubmit = async (e) => {
    e.preventDefault();
    if (isSubmittingInvite) return;

    const payload = {
      name: inviteForm.name.trim(),
      email: inviteForm.email.trim(),
      phone: inviteForm.phone.trim(),
      role: inviteForm.role.trim(),
      appBaseUrl: APP_BASE_URL,
    };

    if (!payload.name || !payload.email || !payload.phone || !payload.role) {
      setInviteError('Please fill in all fields (use international phone, e.g. +919876543210).');
      return;
    }

    try {
      setIsSubmittingInvite(true);
      setInviteError('');
      const res = await inviteTeamMember(payload);
      const created = res.data?.data;
      if (created) setTeamMembers((prev) => [created, ...prev]);
      const ok = `Invitation sent to ${payload.email}`;
      setAlert({ type: 'success', message: ok });
      showToast('success', ok);
      setInviteForm({ name: '', email: '', phone: '', role: '' });
      setShowInviteModal(false);
      setTimeout(() => setAlert(null), 3000);
    } catch (err) {
      const msg = err?.response?.data?.message || 'Failed to send invitation';
      setInviteError(msg);
    } finally {
      setIsSubmittingInvite(false);
    }
  };

  const handleCloseModal = () => {
    setShowInviteModal(false);
    setInviteForm({ name: '', email: '', phone: '', role: '' });
    setInviteError('');
    setAlert(null);
  };

  const handlePanelSubmit = async (e) => {
    e.preventDefault();
    if (!panelForm.name || !panelForm.type || panelForm.members.length === 0) {
      const msg = 'Please fill panel name, type, and select at least one member.';
      setAlert({ type: 'error', message: msg });
      showToast('error', msg);
      return;
    }
    try {
      setIsSubmittingPanel(true);
      await createInterviewPanel({
        ...panelForm,
        members: panelForm.members.map((id) => String(id)),
      });
      const refreshed = await getSettingsData();
      setPanels(refreshed.data?.data?.panels || []);
      setColleagueRecruiters(refreshed.data?.data?.colleagueRecruiters || []);
      const ok = `Panel "${panelForm.name}" created`;
      setAlert({ type: 'success', message: ok });
      showToast('success', ok);
      setPanelForm({ name: '', type: '', description: '', members: [] });
      setShowPanelModal(false);
      setTimeout(() => setAlert(null), 3000);
    } catch (err) {
      const msg = err?.response?.data?.message || 'Failed to create panel';
      setAlert({ type: 'error', message: msg });
      showToast('error', msg);
    } finally {
      setIsSubmittingPanel(false);
    }
  };

  const handleClosePanelModal = () => {
    setShowPanelModal(false);
    setPanelForm({ name: '', type: '', description: '', members: [] });
    setMemberSearch('');
    setAlert(null);
  };

  const handleDeletePanel = async (id) => {
    try {
      await deleteInterviewPanel(id);
      setPanels((prev) => prev.filter((p) => p._id !== id));
      showToast('success', 'Panel deleted');
      setAlert({ type: 'success', message: 'Panel deleted' });
      setTimeout(() => setAlert(null), 3000);
    } catch (err) {
      const msg = err?.response?.data?.message || 'Failed to delete panel';
      showToast('error', msg);
      setAlert({ type: 'error', message: msg });
    }
  };

  const toggleMemberSelection = (memberId) => {
    const id = String(memberId);
    setPanelForm((prev) => ({
      ...prev,
      members: prev.members.map(String).includes(id)
        ? prev.members.filter((x) => String(x) !== id)
        : [...prev.members, id],
    }));
  };

  const digitsOnly = (v) => String(v || '').replace(/\D/g, '');
  const teamPanelPool = useMemo(() => {
    // Filter out current user and only include ACTIVE members
    const activeMembers = teamMembers.filter((m) => m.status === 'active');
    
    if (!user?.email && !user?.phone) return activeMembers;
    const uEmail = (user.email || '').toLowerCase().trim();
    const uDig = digitsOnly(user.phone);
    return activeMembers.filter((m) => {
      const me = (m.email || '').toLowerCase().trim();
      if (uEmail && me && uEmail === me) return false;
      const md = digitsOnly(m.phone);
      if (uDig && md && uDig === md) return false;
      return true;
    });
  }, [teamMembers, user]);

  const filteredTeamPool = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    if (!q) return teamPanelPool;
    return teamPanelPool.filter((m) =>
      [m.name, m.email, m.phone, m.role].some((f) => String(f || '').toLowerCase().includes(q)),
    );
  }, [teamPanelPool, memberSearch]);

  const filteredColleagues = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    if (!q) return colleagueRecruiters;
    return colleagueRecruiters.filter((c) =>
      [c.name, c.email, c.phone].some((f) => String(f || '').toLowerCase().includes(q)),
    );
  }, [colleagueRecruiters, memberSearch]);

  const hasPanelSources = teamPanelPool.length + colleagueRecruiters.length > 0;
  const hasFilteredPickList = filteredTeamPool.length + filteredColleagues.length > 0;

  const initialsFromName = (name) => {
    const parts = String(name || '')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    const a = (parts[0]?.[0] || '?').toUpperCase();
    const b = (parts.length > 1 ? parts[parts.length - 1]?.[0] : parts[0]?.[1] || '').toUpperCase();
    return (a + b).slice(0, 2);
  };

  const resolveMemberMeta = (id) => {
    const sid = String(id);
    const t = teamMembers.find((m) => String(m._id) === sid);
    if (t) return { name: t.name, kind: 'team' };
    const c = colleagueRecruiters.find((x) => String(x._id) === sid);
    if (c) return { name: c.name, kind: 'recruiter' };
    return { name: 'Member', kind: 'team' };
  };

  const handleDelete = async (id) => {
    try {
      await deleteTeamMember(id);
      setTeamMembers((prev) => prev.filter((m) => m._id !== id));
      showToast('success', 'Team member removed');
      setAlert({ type: 'success', message: 'Team member removed' });
      setTimeout(() => setAlert(null), 3000);
    } catch (err) {
      const msg = err?.response?.data?.message || 'Failed to remove member';
      showToast('error', msg);
      setAlert({ type: 'error', message: msg });
    }
  };

  const getRoleLabel = (role) => {
    const labels = {
      interviewer: 'Interviewer',
      'hiring-manager': 'Hiring Manager',
      recruiter: 'Recruiter',
      admin: 'Admin',
    };
    return labels[role] || role;
  };

  const memberIdFromPanelEntry = (panelMember) => {
    if (panelMember && typeof panelMember === 'object' && panelMember._id) return String(panelMember._id);
    return String(panelMember);
  };

  return (
    <div className={PAGE_FILL}>
      {toast && (
        <div style={s.toast(toast.type)} role="status">
          {toast.type === 'success' ? <CheckCircle size={15} /> : <AlertCircle size={15} />}
          {toast.message}
        </div>
      )}
      <Header title="Settings" subtitle="Manage your account and team members." showSearch={false} />

      <div style={s.mainContent(isMobile)}>
        <div style={s.sidebar(isMobile)}>
          <div style={s.sidebarTitle(isMobile)}>SETTINGS</div>
          <div style={s.navItem(activeTab === 'team', isMobile)} onClick={() => setActiveTab('team')}>
            <Users size={18} />
            Team Members
          </div>
          <div style={s.navItem(activeTab === 'panels', isMobile)} onClick={() => setActiveTab('panels')}>
            <Layers size={18} />
            Interview Panels
          </div>
          <div style={s.navItem(activeTab === 'preferences', isMobile)} onClick={() => setActiveTab('preferences')}>
            <Globe size={18} />
            Preferences
          </div>
          <div style={s.navItem(activeTab === 'integrations', isMobile)} onClick={() => setActiveTab('integrations')}>
            <Plug size={18} />
            Integrations
          </div>

          <div style={s.sidebarTitle(isMobile, true)}>COMPANY</div>
          <div style={s.navItem(activeTab === 'company', isMobile)} onClick={() => setActiveTab('company')}>
            <Building2 size={18} />
            Company Profile
          </div>

          <div style={s.sidebarTitle(isMobile, true)}>VERIFICATION</div>
          <div style={s.navItem(activeTab === 'verification', isMobile)} onClick={() => setActiveTab('verification')}>
            <ShieldCheck size={18} />
            Company Verification
          </div>
        </div>

        <div style={s.content(isMobile)}>
          {activeTab === 'company' && <CompanyProfilePanel onToast={showToast} />}

          {activeTab === 'verification' && (
            <div style={s.section}>
              <div style={s.sectionHeader}>
                <div>
                  <div style={s.sectionTitle}>Company Verification</div>
                  <div style={s.sectionDesc}>
                    KYC status and documents for your recruiting company
                  </div>
                </div>
                <span style={s.verifyBadge(verification?.status)}>
                  {verification?.status === 'approved'
                    ? 'APPROVED'
                    : verification?.status === 'pending'
                      ? 'PENDING'
                      : verification?.status === 'expired'
                        ? 'EXPIRED'
                      : verification?.status === 'rejected'
                        ? 'REJECTED'
                        : 'NOT SUBMITTED'}
                </span>
              </div>

              <div style={s.verifyStatusBox(verification?.status)}>
                {verification?.status === 'approved' ? (
                  <CheckCircle size={20} color="#059669" style={{ flexShrink: 0, marginTop: 1 }} />
                ) : verification?.status === 'rejected' ? (
                  <AlertCircle size={20} color="#dc2626" style={{ flexShrink: 0, marginTop: 1 }} />
                ) : (
                  <ShieldCheck size={20} color="#7c3aed" style={{ flexShrink: 0, marginTop: 1 }} />
                )}
                <p style={s.verifyStatusText}>
                  {verification?.status === 'approved'
                    ? `Your company is verified${verification?.verificationExpiresAt ? ` until ${new Date(verification.verificationExpiresAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}` : ''}. You can post jobs and use all recruiter features.`
                    : verification?.status === 'pending'
                      ? 'Submitted and pending admin approval. You will receive an email when reviewed.'
                      : verification?.status === 'expired'
                        ? 'Your verification has expired. Resubmit updated documents to restore access.'
                      : verification?.status === 'rejected'
                        ? 'Your verification was rejected. Update your documents and submit again.'
                        : 'Please submit verification documents to unlock job posting.'}
                </p>
              </div>

              {verification?.status === 'rejected' && (
                <div style={s.verifyRejectionBox} role="alert">
                  <div style={s.verifyRejectionTitle}>Admin rejection reason</div>
                  <p style={s.verifyRejectionReason}>
                    {verification?.rejectionReason?.trim()
                      || 'No reason was provided. Contact support or re-submit with clearer documents.'}
                  </p>
                  {verification?.reviewedAt ? (
                    <p style={s.verifyReviewedAt}>
                      Reviewed on{' '}
                      {new Date(verification.reviewedAt).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </p>
                  ) : null}
                </div>
              )}

              {(verification?.registrationProofUrl || verification?.companyPanCardUrl) && (
                <div style={s.verifyDocsGrid(isMobile)}>
                  {verification?.registrationProofUrl ? (
                    <div style={s.verifyDocCard}>
                      <div style={s.verifyDocLabel}>Registration proof</div>
                      <DocumentPreview
                        compact
                        url={verification.registrationProofUrl}
                        mime={verification.registrationProofMime}
                        label="Registration proof"
                      />
                    </div>
                  ) : null}
                  {verification?.companyPanCardUrl ? (
                    <div style={s.verifyDocCard}>
                      <div style={s.verifyDocLabel}>PAN card</div>
                      <DocumentPreview
                        compact
                        url={verification.companyPanCardUrl}
                        mime={verification.companyPanCardMime}
                        label="PAN card"
                      />
                    </div>
                  ) : null}
                </div>
              )}

              {verification?.status !== 'approved' && (
                <button
                  type="button"
                  style={{ ...s.addBtn, marginTop: 16 }}
                  onClick={() => navigate('/verification')}
                >
                  <ShieldCheck size={14} />
                  {verification?.status === 'pending' ? 'View verification' : 'Submit or update verification'}
                </button>
              )}
            </div>
          )}

          {activeTab === 'integrations' && (
            <div style={s.section}>
              <div style={s.sectionHeader}>
                <div>
                  <div style={s.sectionTitle}>Integrations</div>
                  <div style={s.sectionDesc}>
                    Connect external services to automate interview scheduling and calendar sync.
                  </div>
                </div>
              </div>
              <GoogleCalendarConnect onToast={showToast} />
              {/* Zoom integration disabled for now
              <div style={{ height: 12 }} />
              <ZoomConnect onToast={showToast} />
              */}
            </div>
          )}

          {activeTab === 'preferences' && (
            <div style={s.section}>
              <div style={s.sectionHeader}>
                <div>
                  <div style={s.sectionTitle}>My Timezone</div>
                  <div style={s.sectionDesc}>
                    Interview times are scheduled and displayed in your timezone. Candidates and panel members see times in their own zones.
                  </div>
                </div>
              </div>
              <TimezoneSelector
                label="Your timezone"
                value={timezone}
                onChange={setTimezone}
                required
              />
              {timezoneMsg && (
                <p style={{ fontSize: 13, color: timezoneMsg.includes('saved') ? '#10b981' : 'var(--error)', marginBottom: 12 }}>
                  {timezoneMsg}
                </p>
              )}
              <button
                type="button"
                style={{ ...s.addBtn, display: 'inline-flex', alignItems: 'center', gap: 8 }}
                disabled={timezoneSaving}
                onClick={async () => {
                  setTimezoneSaving(true);
                  setTimezoneMsg('');
                  try {
                    await updateUserTimezone(timezone);
                    const meRes = await getMe();
                    setAuth(meRes.data?.data, accessToken);
                    setTimezoneMsg('Timezone saved.');
                    showToast('success', 'Timezone updated');
                  } catch (err) {
                    setTimezoneMsg(err.response?.data?.message || 'Failed to save timezone');
                  } finally {
                    setTimezoneSaving(false);
                  }
                }}
              >
                {timezoneSaving ? <SaveSpinner size={14} /> : null}
                {timezoneSaving ? 'Saving...' : 'Save timezone'}
              </button>
            </div>
          )}

          {activeTab === 'team' && (
            <div style={s.section}>
              <div style={s.sectionHeader}>
                <div>
                  <div style={s.sectionTitle}>Team Members</div>
                  <div style={s.sectionDesc}>
                    Invite team members to collaborate on interviews and hiring decisions
                  </div>
                </div>
                <button
                  type="button"
                  style={s.addBtn}
                  onClick={() => {
                    setInviteError('');
                    setShowInviteModal(true);
                  }}
                >
                  <Plus size={14} /> Invite Member
                </button>
              </div>

              {alert && (
                <div style={s.alert(alert.type)}>
                  {alert.type === 'success' ? <CheckCircle size={15} /> : <AlertCircle size={15} />}
                  {alert.message}
                </div>
              )}

              {isLoading ? (
                <div style={s.empty}>
                  <div style={s.emptyText}>Loading…</div>
                </div>
              ) : teamMembers.length === 0 ? (
                <div style={s.empty}>
                  <div style={s.emptyIcon}>
                    <UserPlus size={28} color="#7c3aed" />
                  </div>
                  <div style={s.emptyText}>No team members yet</div>
                  <div style={s.emptyDesc}>Invite team members to help with interviews and hiring</div>
                </div>
              ) : (
                <div>
                  {teamMembers.map((member) => (
                    <div key={member._id} style={s.memberCard}>
                      <div style={s.memberInfo}>
                        <div style={s.memberName}>{member.name}</div>
                        <div style={s.memberEmail}>
                          <Mail size={13} />
                          {member.email}
                          <Phone size={13} />
                          {member.phone}
                          <span style={s.memberRole}>{getRoleLabel(member.role)}</span>
                          <span style={s.statusBadge(member.status)}>
                            {member.status === 'pending' ? 'PENDING' : 'ACTIVE'}
                          </span>
                        </div>
                      </div>
                      <button type="button" style={s.deleteBtn} onClick={() => handleDelete(member._id)} title="Remove member">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'panels' && (
            <div style={s.section}>
              <div style={s.sectionHeader}>
                <div>
                  <div style={s.sectionTitle}>Interview Panels</div>
                  <div style={s.sectionDesc}>Create pre-configured interview panels for quick scheduling</div>
                </div>
                <button
                  type="button"
                  style={s.addBtn}
                  onClick={() => {
                    setMemberSearch('');
                    setShowPanelModal(true);
                  }}
                >
                  <Plus size={14} /> Create Panel
                </button>
              </div>

              {alert && (
                <div style={s.alert(alert.type)}>
                  {alert.type === 'success' ? <CheckCircle size={15} /> : <AlertCircle size={15} />}
                  {alert.message}
                </div>
              )}

              {isLoading ? (
                <div style={s.empty}>
                  <div style={s.emptyText}>Loading…</div>
                </div>
              ) : panels.length === 0 ? (
                <div style={s.empty}>
                  <div style={s.emptyIcon}>
                    <Layers size={28} color="#7c3aed" />
                  </div>
                  <div style={s.emptyText}>No interview panels yet</div>
                  <div style={s.emptyDesc}>Create panels to quickly assign multiple interviewers at once</div>
                </div>
              ) : (
                <div>
                  {panels.map((panel) => (
                    <div key={panel._id} style={s.panelCard}>
                      <div style={s.panelHeader}>
                        <div>
                          <div style={s.panelName}>{panel.name}</div>
                          <span style={s.panelType}>{panel.type}</span>
                        </div>
                        <div style={s.panelActions}>
                          <button type="button" style={s.deleteBtn} onClick={() => handleDeletePanel(panel._id)} title="Delete panel">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                      {panel.description && <div style={s.panelDesc}>{panel.description}</div>}
                      <div style={s.panelMembers}>
                        {(panel.members || []).map((panelMember) => {
                          const mid = memberIdFromPanelEntry(panelMember);
                          const member =
                            panelMember && typeof panelMember === 'object' && panelMember.name
                              ? panelMember
                              : teamMembers.find((m) => String(m._id) === mid);
                          return member ? (
                            <div key={mid} style={s.panelMemberTag}>
                              <Users size={12} />
                              {member.name}
                            </div>
                          ) : null;
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {showInviteModal && (
        <div style={s.modalOverlay} role="presentation">
          <div style={{ ...s.modal, position: 'relative' }} role="dialog" aria-modal="true" aria-labelledby="invite-title">
            <FormSavingOverlay show={isSubmittingInvite} label="Sending invitation…" />
            <div style={s.modalHeader}>
              <div style={s.modalTitle} id="invite-title">
                <UserPlus size={20} color="#a78bfa" />
                Invite Team Member
              </div>
              <button type="button" style={s.closeBtn} onClick={handleCloseModal} aria-label="Close">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleInviteSubmit} noValidate>
              <div style={s.modalBody}>
                {inviteError ? (
                  <div style={s.alert('error')} role="alert">
                    <AlertCircle size={15} />
                    {inviteError}
                  </div>
                ) : null}
                <div style={s.inputGroup}>
                  <label style={s.label}>FULL NAME</label>
                  <input
                    style={s.input}
                    type="text"
                    placeholder="Enter full name"
                    value={inviteForm.name}
                    onChange={(ev) => {
                      setInviteError('');
                      setInviteForm({ ...inviteForm, name: ev.target.value });
                    }}
                    autoFocus
                  />
                </div>
                <div style={s.inputGroup}>
                  <label style={s.label}>EMAIL ADDRESS</label>
                  <input
                    style={s.input}
                    type="email"
                    placeholder="name@company.com"
                    value={inviteForm.email}
                    onChange={(ev) => {
                      setInviteError('');
                      setInviteForm({ ...inviteForm, email: ev.target.value });
                    }}
                  />
                </div>
                <div style={s.inputGroup}>
                  <label style={s.label}>PHONE (E.164)</label>
                  <input
                    style={s.input}
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="+919876543210"
                    value={inviteForm.phone}
                    onChange={(ev) => {
                      setInviteError('');
                      setInviteForm({ ...inviteForm, phone: ev.target.value });
                    }}
                  />
                </div>
                <div style={s.inputGroup}>
                  <label style={s.label}>ROLE</label>
                  <input
                    style={s.input}
                    type="text"
                    placeholder="e.g. Interviewer"
                    value={inviteForm.role}
                    onChange={(ev) => {
                      setInviteError('');
                      setInviteForm({ ...inviteForm, role: ev.target.value });
                    }}
                  />
                </div>
              </div>
              <div style={s.modalActions}>
                <button type="button" style={s.cancelBtn} onClick={handleCloseModal}>
                  Cancel
                </button>
                <button type="submit" style={{ ...s.submitBtn, display: 'inline-flex', alignItems: 'center', gap: 8 }} disabled={isSubmittingInvite}>
                  {isSubmittingInvite ? <SaveSpinner size={16} /> : <Mail size={16} />}
                  {isSubmittingInvite ? 'Sending…' : 'Send Invitation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showPanelModal && (
        <div style={s.modalOverlay} role="presentation">
          <div style={{ ...s.panelModal, position: 'relative' }} role="dialog" aria-modal="true">
            <FormSavingOverlay show={isSubmittingPanel} label="Creating panel…" />
            <div style={{ ...s.modalHeader, ...s.panelModalHeader }}>
              <div style={s.modalTitle}>
                <Layers size={20} color="#a78bfa" />
                Create Interview Panel
              </div>
              <button type="button" style={s.closeBtn} onClick={handleClosePanelModal} aria-label="Close">
                <X size={20} />
              </button>
            </div>

            <form style={s.panelModalForm} onSubmit={handlePanelSubmit}>
              <div style={s.panelModalBodyScroll}>
                <div style={{ ...s.modalBody, marginBottom: 0 }}>
                  <div style={s.inputGroup}>
                  <label style={s.label}>PANEL NAME</label>
                  <input
                    style={s.input}
                    type="text"
                    value={panelForm.name}
                    onChange={(ev) => setPanelForm({ ...panelForm, name: ev.target.value })}
                    required
                    autoFocus
                  />
                  </div>
                  <div style={s.inputGroup}>
                  <label style={s.label}>PANEL TYPE</label>
                  <input
                    style={s.input}
                    type="text"
                    value={panelForm.type}
                    onChange={(ev) => setPanelForm({ ...panelForm, type: ev.target.value })}
                    required
                  />
                  </div>
                  <div style={s.inputGroup}>
                  <label style={s.label}>DESCRIPTION (OPTIONAL)</label>
                  <input
                    style={s.input}
                    type="text"
                    value={panelForm.description}
                    onChange={(ev) => setPanelForm({ ...panelForm, description: ev.target.value })}
                  />
                  </div>
                  <div style={s.inputGroup}>
                  <div style={s.memberPickerLabelRow}>
                    <label style={{ ...s.label, marginBottom: 0 }}>SELECT MEMBERS</label>
                    {panelForm.members.length > 0 ? (
                      <span style={s.memberPickerCount}>{panelForm.members.length} selected</span>
                    ) : null}
                  </div>
                  <p style={s.memberPickerHint}>
                    Choose teammates for this panel. Tap a row to select or clear. Your account is not listed.
                  </p>
                  {!hasPanelSources ? (
                    <div style={{ ...s.input, color: 'var(--text-muted)', fontStyle: 'italic', borderRadius: 12 }}>
                      No collaborators yet. Invite team members or add company accounts first.
                    </div>
                  ) : (
                    <>
                      <div style={s.memberSearchWrap}>
                        <span style={s.memberSearchIcon}>
                          <Search size={18} />
                        </span>
                        <input
                          type="search"
                          style={s.memberSearchInput}
                          placeholder="Search by name, email, phone, or role…"
                          value={memberSearch}
                          onChange={(ev) => setMemberSearch(ev.target.value)}
                          aria-label="Filter members"
                        />
                      </div>
                      {panelForm.members.length > 0 ? (
                        <div style={s.selectedChipsWrap}>
                          {panelForm.members.map((mid) => {
                            const meta = resolveMemberMeta(mid);
                            return (
                              <span key={String(mid)} style={s.selectedChip}>
                                <span style={s.selectedChipName}>{meta.name}</span>
                                <button
                                  type="button"
                                  style={s.chipRemove}
                                  onClick={() => toggleMemberSelection(mid)}
                                  aria-label={`Remove ${meta.name}`}
                                >
                                  <X size={14} />
                                </button>
                              </span>
                            );
                          })}
                        </div>
                      ) : null}
                      <div style={s.pickerShell}>
                        {!hasFilteredPickList ? (
                          <div style={s.pickerEmpty}>No one matches that search. Try another keyword.</div>
                        ) : (
                          <>
                            {filteredTeamPool.length > 0 ? (
                              <>
                                <div style={s.pickerSectionHead}>
                                  <Users size={14} />
                                  TEAM MEMBERS
                                </div>
                                {filteredTeamPool.map((member) => {
                                  const selected = panelForm.members.map(String).includes(String(member._id));
                                  const grad = 'linear-gradient(135deg,#6d28d9,#a855f7)';
                                  return (
                                    <button
                                      key={member._id}
                                      type="button"
                                      style={s.memberPickRow(selected)}
                                      onClick={() => toggleMemberSelection(member._id)}
                                      aria-pressed={selected}
                                    >
                                      <div style={s.memberPickAvatar(grad)}>{initialsFromName(member.name)}</div>
                                      <div style={s.memberPickBody}>
                                        <div style={s.memberPickName}>{member.name}</div>
                                        <div style={s.memberPickMeta}>
                                          {member.email ? (
                                            <span style={s.memberPickMetaItem}>
                                              <Mail size={12} />
                                              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{member.email}</span>
                                            </span>
                                          ) : null}
                                          {member.phone ? (
                                            <span style={s.memberPickMetaItem}>
                                              <Phone size={12} />
                                              {member.phone}
                                            </span>
                                          ) : null}
                                        </div>
                                      </div>
                                      <span style={s.memberPickRole}>{getRoleLabel(member.role)}</span>
                                      <div style={s.memberPickCheck(selected)} aria-hidden>
                                        {selected ? <Check size={14} strokeWidth={3} /> : null}
                                      </div>
                                    </button>
                                  );
                                })}
                              </>
                            ) : null}
                            {filteredColleagues.length > 0 ? (
                              <>
                                <div style={s.pickerSectionHead}>
                                  <Building2 size={14} />
                                  COMPANY RECRUITERS
                                </div>
                                {filteredColleagues.map((col) => {
                                  const selected = panelForm.members.map(String).includes(String(col._id));
                                  const grad = 'linear-gradient(135deg,#0e7490,#6366f1)';
                                  return (
                                    <button
                                      key={col._id}
                                      type="button"
                                      style={s.memberPickRow(selected)}
                                      onClick={() => toggleMemberSelection(col._id)}
                                      aria-pressed={selected}
                                    >
                                      <div style={s.memberPickAvatar(grad)}>{initialsFromName(col.name)}</div>
                                      <div style={s.memberPickBody}>
                                        <div style={s.memberPickName}>{col.name}</div>
                                        <div style={s.memberPickMeta}>
                                          {col.email ? (
                                            <span style={s.memberPickMetaItem}>
                                              <Mail size={12} />
                                              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{col.email}</span>
                                            </span>
                                          ) : null}
                                          {col.phone ? (
                                            <span style={s.memberPickMetaItem}>
                                              <Phone size={12} />
                                              {col.phone}
                                            </span>
                                          ) : null}
                                        </div>
                                      </div>
                                      <span style={s.memberPickRoleAlt}>Recruiter</span>
                                      <div style={s.memberPickCheck(selected)} aria-hidden>
                                        {selected ? <Check size={14} strokeWidth={3} /> : null}
                                      </div>
                                    </button>
                                  );
                                })}
                              </>
                            ) : null}
                          </>
                        )}
                      </div>
                    </>
                  )}
                </div>
                </div>
              </div>
              <div style={s.panelModalFooter}>
                <button type="button" style={s.cancelBtn} onClick={handleClosePanelModal}>
                  Cancel
                </button>
                <button type="submit" style={{ ...s.submitBtn, display: 'inline-flex', alignItems: 'center', gap: 8 }} disabled={!hasPanelSources || isSubmittingPanel}>
                  {isSubmittingPanel ? <SaveSpinner size={16} /> : <Layers size={16} />}
                  {isSubmittingPanel ? 'Creating…' : 'Create Panel'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
