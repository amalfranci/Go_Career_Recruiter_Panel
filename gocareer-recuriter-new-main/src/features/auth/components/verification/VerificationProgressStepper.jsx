import { Award, Building2, Check, CreditCard, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';
import './verification.styles.css';

const STEPS = [
  { id: 'details', label: 'Company details', icon: Building2 },
  { id: 'registration', label: 'Registration proof', icon: FileText },
  { id: 'pan', label: 'PAN verification', icon: CreditCard },
  { id: 'approval', label: 'Final approval', icon: Award },
];

function stepState(stepId, status, statusData) {
  const hasWebsite = Boolean(statusData?.companyWebsite);
  const hasReg = Boolean(statusData?.registrationProofUrl);
  const hasPan = Boolean(statusData?.companyPanCardUrl);

  if (status === 'rejected') {
    if (stepId === 'approval') return { done: false, active: true, sub: 'Rejected' };
    if (stepId === 'details' && hasWebsite) return { done: true, active: false, sub: 'Submitted' };
    if (stepId === 'registration' && hasReg) return { done: true, active: false, sub: 'Uploaded' };
    if (stepId === 'pan' && hasPan) return { done: true, active: false, sub: 'Uploaded' };
    return { done: false, active: false, sub: 'Pending' };
  }

  if (status === 'approved' || status === 'expired') {
    return {
      done: status === 'approved',
      active: false,
      sub:
        stepId === 'details'
          ? 'Submitted'
          : stepId === 'approval'
            ? status === 'approved'
              ? 'Completed'
              : 'Expired'
            : 'Verified',
    };
  }

  if (status === 'pending') {
    if (stepId === 'details' && hasWebsite) return { done: true, active: false, sub: 'Submitted' };
    if (stepId === 'registration' && hasReg) return { done: true, active: false, sub: 'Uploaded' };
    if (stepId === 'pan' && hasPan) return { done: true, active: false, sub: 'Uploaded' };
    if (stepId === 'approval') return { done: false, active: true, sub: 'In review' };
    return { done: false, active: false, sub: 'Pending' };
  }

  if (stepId === 'details') {
    return { done: hasWebsite, active: !hasWebsite, sub: hasWebsite ? 'Ready' : 'Add website' };
  }
  if (stepId === 'registration') {
    return { done: hasReg, active: hasWebsite && !hasReg, sub: hasReg ? 'Uploaded' : 'Pending' };
  }
  if (stepId === 'pan') {
    return { done: hasPan, active: hasReg && !hasPan, sub: hasPan ? 'Uploaded' : 'Pending' };
  }
  return { done: false, active: false, sub: 'Waiting' };
}

export default function VerificationProgressStepper({ status, statusData }) {
  const steps = STEPS.map((step) => ({ ...step, ...stepState(step.id, status, statusData) }));
  const doneCount = steps.filter((s) => s.done).length;
  const progressPct = Math.round((doneCount / STEPS.length) * 100);

  return (
    <section className="verification-progress-card" aria-labelledby="verification-progress-heading">
      <div className="verification-progress-card__head">
        <div>
          <h3 id="verification-progress-heading" className="verification-progress-card__title">
            Verification progress
          </h3>
          <p className="verification-progress-card__subtitle">
            {doneCount} of {STEPS.length} steps complete
          </p>
        </div>
        <span className="verification-progress-card__pct">{progressPct}%</span>
      </div>

      <div className="verification-progress-bar" aria-hidden>
        <div className="verification-progress-bar__fill" style={{ width: `${progressPct}%` }} />
      </div>

      <ol className="verification-stepper">
        {steps.map((step, index) => {
          const Icon = step.icon;
          return (
            <li
              key={step.id}
              className={cn(
                'verification-stepper__item',
                step.done && 'is-done',
                step.active && 'is-active',
                index < steps.length - 1 && 'has-connector',
              )}
            >
              <div className="verification-stepper__track">
                <div
                  className={cn(
                    'verification-stepper__node',
                    step.done && 'is-done',
                    step.active && 'is-active',
                  )}
                >
                  {step.done ? (
                    <Check className="h-4 w-4" strokeWidth={2.5} />
                  ) : (
                    <Icon className="h-4 w-4" />
                  )}
                </div>
                {index < steps.length - 1 ? (
                  <div
                    className={cn('verification-stepper__connector', step.done && 'is-done')}
                    aria-hidden
                  />
                ) : null}
              </div>
              <div className="verification-stepper__copy">
                <p className="verification-stepper__label">{step.label}</p>
                <p
                  className={cn(
                    'verification-stepper__sub',
                    step.done && 'is-done',
                    step.active && 'is-active',
                  )}
                >
                  {step.sub}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
