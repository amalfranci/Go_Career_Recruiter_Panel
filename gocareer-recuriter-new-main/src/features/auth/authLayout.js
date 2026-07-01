/**
 * Shared layout for /login, /signup, /otp — one viewport-tall shell, inner scroll only when needed.
 * Prevents horizontal bleed from the glow and avoids extra page scroll from padding + min-height.
 */

export function authPageOuter({ compact }) {
  const padY = compact ? 16 : 24;
  const padX = compact ? 16 : 32;
  return {
    position: 'relative',
    boxSizing: 'border-box',
    width: '100%',
    maxWidth: '100vw',
    minHeight: '100dvh',
    maxHeight: '100dvh',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    padding: `${padY}px ${padX}px`,
  };
}

export const authScrollBody = {
  position: 'relative',
  zIndex: 1,
  flex: 1,
  minHeight: 0,
  minWidth: 0,
  width: '100%',
  overflowX: 'hidden',
  overflowY: 'auto',
  WebkitOverflowScrolling: 'touch',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

export const authGlow = {
  position: 'absolute',
  left: '50%',
  top: '42%',
  transform: 'translate(-50%, -50%)',
  width: 'min(560px, 100vw)',
  height: 'min(560px, 100vh)',
  maxWidth: '100%',
  background: 'radial-gradient(circle, rgba(109,40,217,0.11) 0%, transparent 70%)',
  pointerEvents: 'none',
  zIndex: 0,
};

export const authInner = {
  position: 'relative',
  zIndex: 1,
  width: '100%',
  maxWidth: 1040,
  margin: '0 auto',
};

/** /otp — one scrollable column (no maxHeight lock). Better with mobile keyboard + short viewports. */
export function authOtpPage({ compact }) {
  const padY = compact ? 20 : 28;
  const padX = compact ? 16 : 28;
  return {
    position: 'relative',
    isolation: 'isolate',
    boxSizing: 'border-box',
    width: '100%',
    maxWidth: '100vw',
    minHeight: '100dvh',
    overflowX: 'hidden',
    overflowY: 'auto',
    WebkitOverflowScrolling: 'touch',
    padding: `${padY}px ${padX}px`,
    paddingBottom: `max(${padY}px, env(safe-area-inset-bottom, 0px))`,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
  };
}

/** Decorative glow for OTP — fixed so it does not affect scroll height. */
export const authGlowFixed = {
  position: 'fixed',
  left: '50%',
  top: '42%',
  transform: 'translate(-50%, -50%)',
  width: 'min(560px, 100vw)',
  height: 'min(560px, 100vh)',
  maxWidth: '100%',
  background: 'radial-gradient(circle, rgba(109,40,217,0.11) 0%, transparent 70%)',
  pointerEvents: 'none',
  zIndex: 0,
};
