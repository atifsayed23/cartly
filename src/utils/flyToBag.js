export const HEADER_BAG_TARGET_ID = 'header-bag-target';

/**
 * Launch a thumbnail clone of the product image along a smooth curved arc
 * into the header Bag button. Guarantees `onArrive` runs even when reduced
 * motion is enabled or animation APIs are unavailable.
 */
export function flyImageToBag({ sourceEl, imageSrc, onArrive }) {
  const finish = () => {
    if (typeof onArrive === 'function') onArrive();
  };

  if (typeof window === 'undefined' || typeof document === 'undefined') {
    finish();
    return;
  }

  const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const targetEl = document.getElementById(HEADER_BAG_TARGET_ID);

  if (prefersReduced || !sourceEl || !targetEl || !imageSrc || typeof Element.prototype.animate !== 'function') {
    finish();
    return;
  }

  const srcRect = sourceEl.getBoundingClientRect();
  const dstRect = targetEl.getBoundingClientRect();

  if (srcRect.width === 0 || srcRect.height === 0 || dstRect.width === 0 || dstRect.height === 0) {
    finish();
    return;
  }

  const startSize = Math.min(Math.max(srcRect.width * 0.45, 72), 120);
  const startLeft = srcRect.left + srcRect.width / 2 - startSize / 2;
  const startTop = srcRect.top + srcRect.height / 2 - startSize / 2;

  const endCenterX = dstRect.left + dstRect.width / 2;
  const endCenterY = dstRect.top + dstRect.height / 2;
  const deltaX = endCenterX - (startLeft + startSize / 2);
  const deltaY = endCenterY - (startTop + startSize / 2);

  // Arc apex rises cleanly above both points for a crisp toss trajectory.
  const arcX = deltaX * 0.45;
  const arcY = Math.min(deltaY * 0.35, -90);

  const flyer = document.createElement('img');
  flyer.src = imageSrc;
  flyer.alt = '';
  flyer.setAttribute('aria-hidden', 'true');
  Object.assign(flyer.style, {
    position: 'fixed',
    left: `${startLeft}px`,
    top: `${startTop}px`,
    width: `${startSize}px`,
    height: `${startSize}px`,
    objectFit: 'cover',
    borderRadius: '10px',
    border: '2px solid #111317',
    boxShadow: '4px 4px 0px #1ea7e1',
    pointerEvents: 'none',
    zIndex: '80',
    willChange: 'transform, opacity, border-radius',
  });

  document.body.appendChild(flyer);

  let settled = false;
  const cleanupAndArrive = () => {
    if (settled) return;
    settled = true;
    flyer.remove();
    finish();
  };

  // Fallback timer ensures the item is always added even in backgrounded tabs.
  const fallbackTimer = window.setTimeout(cleanupAndArrive, 1150);

  const animation = flyer.animate(
    [
      {
        transform: 'translate3d(0px, 0px, 0) scale(1) rotate(0deg)',
        borderRadius: '10px',
        opacity: 1,
      },
      {
        transform: `translate3d(${arcX}px, ${arcY}px, 0) scale(0.72) rotate(-10deg)`,
        borderRadius: '18px',
        opacity: 0.96,
        offset: 0.45,
      },
      {
        transform: `translate3d(${deltaX}px, ${deltaY}px, 0) scale(0.18) rotate(12deg)`,
        borderRadius: '999px',
        opacity: 0.25,
      },
    ],
    {
      duration: 980,
      easing: 'cubic-bezier(0.22, 0.85, 0.35, 1)',
      fill: 'forwards',
    }
  );

  animation.onfinish = () => {
    window.clearTimeout(fallbackTimer);
    cleanupAndArrive();
  };
  animation.oncancel = () => {
    window.clearTimeout(fallbackTimer);
    cleanupAndArrive();
  };
}
