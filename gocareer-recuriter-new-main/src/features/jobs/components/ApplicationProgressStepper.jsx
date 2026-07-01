import { Check } from 'lucide-react';
import { getStatusColor } from '../../../utils/kanbanHelpers.js';

const styles = {
  stepper: {
    display: 'flex',
    alignItems: 'center',
    gap: 0,
    padding: '20px 0',
  },
  step: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    flex: 1,
    position: 'relative',
  },
  stepIcon: (status) => ({
    width: 40,
    height: 40,
    borderRadius: '50%',
    background: status === 'completed' ? getStatusColor('completed') : 
                status === 'in-progress' || status === 'action-required' ? getStatusColor(status) :
                'var(--bg-card)',
    border: `2px solid ${status === 'pending' ? 'var(--border)' : getStatusColor(status)}`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 14,
    fontWeight: 600,
    color: status === 'completed' || status === 'in-progress' || status === 'action-required' ? '#fff' : 'var(--text-muted)',
    zIndex: 2,
    position: 'relative',
  }),
  stepLabel: (status) => ({
    fontSize: 12,
    fontWeight: 500,
    color: status === 'completed' || status === 'in-progress' || status === 'action-required' ? 'var(--text-primary)' : 'var(--text-muted)',
    marginTop: 8,
    textAlign: 'center',
  }),
  connector: (isCompleted) => ({
    position: 'absolute',
    top: 20,
    left: '50%',
    right: '-50%',
    height: 2,
    background: isCompleted ? getStatusColor('completed') : 'var(--border)',
    zIndex: 1,
  }),
};

export default function ApplicationProgressStepper({ applicationStages }) {
  if (!applicationStages || applicationStages.length === 0) return null;
  
  return (
    <div style={styles.stepper}>
      {applicationStages.map((stage, index) => {
        const isLast = index === applicationStages.length - 1;
        const isCompleted = stage.status === 'completed';
        const nextStageCompleted = !isLast && applicationStages[index + 1]?.status === 'completed';
        
        return (
          <div key={stage.stageName} style={styles.step}>
            <div style={styles.stepIcon(stage.status)}>
              {isCompleted ? <Check size={20} /> : index + 1}
            </div>
            <div style={styles.stepLabel(stage.status)}>
              {stage.stageName}
            </div>
            {!isLast && (
              <div style={styles.connector(nextStageCompleted)} />
            )}
          </div>
        );
      })}
    </div>
  );
}
