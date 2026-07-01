import { getActionButtonText, getStatusColor, getStatusLabel } from '../../../utils/kanbanHelpers.js';
import * as Icons from 'lucide-react';

const styles = {
  card: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 16,
    padding: 24,
    marginBottom: 16,
  },
  header: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 16,
    marginBottom: 16,
  },
  iconWrapper: (status) => ({
    width: 56,
    height: 56,
    borderRadius: 12,
    background: `${getStatusColor(status)}20`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  }),
  content: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: 600,
    color: 'var(--text-primary)',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: 'var(--text-secondary)',
    marginBottom: 8,
  },
  statusBadge: (status) => ({
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    padding: '4px 10px',
    borderRadius: 6,
    background: `${getStatusColor(status)}20`,
    color: getStatusColor(status),
    fontSize: 12,
    fontWeight: 500,
  }),
  description: {
    fontSize: 14,
    color: 'var(--text-secondary)',
    lineHeight: 1.6,
    marginTop: 12,
  },
  actionCard: {
    marginTop: 16,
    padding: 16,
    background: 'var(--bg-secondary)',
    borderRadius: 12,
    border: '1px solid var(--border)',
  },
  actionTitle: {
    fontSize: 15,
    fontWeight: 600,
    color: 'var(--text-primary)',
    marginBottom: 8,
  },
  actionDescription: {
    fontSize: 13,
    color: 'var(--text-secondary)',
    lineHeight: 1.5,
    marginBottom: 12,
  },
  actionButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
    padding: '12px 20px',
    borderRadius: 10,
    border: 'none',
    background: 'var(--accent-purple)',
    color: '#fff',
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background 0.15s',
  },
};

const getIcon = (iconName) => {
  const iconMap = {
    'check-circle': Icons.CheckCircle,
    'file-text': Icons.FileText,
    'video': Icons.Video,
    'phone': Icons.Phone,
    'briefcase': Icons.Briefcase,
    'award': Icons.Award,
    'code': Icons.Code,
    'users': Icons.Users,
    'calendar': Icons.Calendar,
    'star': Icons.Star,
    'trophy': Icons.Trophy,
    'presentation': Icons.Presentation,
    'file-search': Icons.FileSearch,
  };
  return iconMap[iconName] || Icons.Circle;
};

export default function ApplicationStageCard({ currentStageData, onAction }) {
  const { icon, title, subtitle, description, status, hasAction, action } = currentStageData;
  
  const IconComponent = getIcon(icon);
  const ActionIconComponent = action?.actionIcon ? getIcon(action.actionIcon) : null;
  
  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <div style={styles.iconWrapper(status)}>
          <IconComponent size={28} color={getStatusColor(status)} />
        </div>
        <div style={styles.content}>
          <div style={styles.title}>{title}</div>
          <div style={styles.subtitle}>{subtitle}</div>
          <div style={styles.statusBadge(status)}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: getStatusColor(status) }} />
            {getStatusLabel(status)}
          </div>
        </div>
      </div>
      
      {description && (
        <div style={styles.description}>{description}</div>
      )}
      
      {hasAction && action && (
        <div style={styles.actionCard}>
          <div style={styles.actionTitle}>{action.actionTitle}</div>
          {action.actionDescription && (
            <div style={styles.actionDescription}>{action.actionDescription}</div>
          )}
          <button
            style={styles.actionButton}
            onClick={() => onAction?.(action.actionName)}
            onMouseEnter={(e) => e.currentTarget.style.background = 'var(--accent-purple-light)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'var(--accent-purple)'}
          >
            {ActionIconComponent && <ActionIconComponent size={18} />}
            {getActionButtonText(action.actionName)}
          </button>
        </div>
      )}
    </div>
  );
}
