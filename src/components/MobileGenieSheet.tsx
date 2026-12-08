import React, { useEffect, useRef, useState } from 'react';

export type GenieDockOrigin = 'left' | 'center';

interface MobileGenieSheetProps {
  open: boolean;
  isMobileGenie: boolean;
  side: 'left' | 'right';
  dockOrigin: GenieDockOrigin;
  ariaLabel: string;
  onClose: () => void;
  children: (ctx: { isCenteredMobile: boolean }) => React.ReactNode;
}

const EXIT_DURATION_MS = 250;
const DISMISS_DISTANCE_PX = 88;
const DISMISS_VELOCITY_PX_MS = 0.45;

/**
 * Renders a fluid, iOS-inspired workspace overlay panel:
 * - On Mobile Portrait (above bottom Floating Thumb Dock): gentle spring emergence
 *   into a centered floating card with a top grabber handle and live drag-to-dismiss
 *   gesture (1:1 pull-down tracking, soft rubber-band resistance upward, velocity/distance dismiss).
 * - On Tablet / Compact Desktop overlay: smooth spring-eased left/right side drawer
 *   with animated backdrop & slide-out exit before unmount.
 */
export default function MobileGenieSheet({
  open,
  isMobileGenie,
  side,
  dockOrigin,
  ariaLabel,
  onClose,
  children,
}: MobileGenieSheetProps) {
  const [rendered, setRendered] = useState(open);
  const [closing, setClosing] = useState(false);

  // Interactive drag-to-dismiss state (mobile floating sheet only)
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isSnappingBack, setIsSnappingBack] = useState(false);
  const [exitStartY, setExitStartY] = useState(0);

  const dragMetaRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startY: number;
    lastY: number;
    lastTime: number;
    velocityY: number;
  }>({
    active: false,
    pointerId: null,
    startY: 0,
    lastY: 0,
    lastTime: 0,
    velocityY: 0,
  });

  useEffect(() => {
    if (open) {
      setRendered(true);
      setClosing(false);
      setDragY(0);
      setIsDragging(false);
      setIsSnappingBack(false);
      setExitStartY(0);
      return;
    }
    if (!rendered) return;
    setClosing(true);
    setIsDragging(false);
    setIsSnappingBack(false);
    const timer = window.setTimeout(() => {
      setRendered(false);
      setClosing(false);
      setDragY(0);
      setExitStartY(0);
    }, EXIT_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [open, rendered]);

  useEffect(() => {
    if (!rendered) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [rendered, onClose]);

  const handleGrabberPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isMobileGenie || closing) return;
    // Ignore non-primary mouse buttons
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const now = performance.now();
    dragMetaRef.current = {
      active: true,
      pointerId: e.pointerId,
      startY: e.clientY,
      lastY: e.clientY,
      lastTime: now,
      velocityY: 0,
    };
    setIsSnappingBack(false);
    setIsDragging(true);
  };

  const handleGrabberPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const meta = dragMetaRef.current;
    if (!meta.active || meta.pointerId !== e.pointerId) return;

    const now = performance.now();
    const dt = Math.max(1, now - meta.lastTime);
    const rawDelta = e.clientY - meta.startY;
    meta.velocityY = (e.clientY - meta.lastY) / dt;
    meta.lastY = e.clientY;
    meta.lastTime = now;

    // 1:1 follow downward; soft iOS rubber-band damping upward
    const nextY = rawDelta >= 0 ? rawDelta : -Math.pow(Math.abs(rawDelta), 0.72) * 1.4;
    setDragY(nextY);
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>, cancelled = false) => {
    const meta = dragMetaRef.current;
    if (!meta.active || meta.pointerId !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    meta.active = false;
    meta.pointerId = null;
    setIsDragging(false);

    const shouldDismiss =
      !cancelled &&
      dragY > 18 &&
      (dragY >= DISMISS_DISTANCE_PX || meta.velocityY >= DISMISS_VELOCITY_PX_MS);

    if (shouldDismiss) {
      setExitStartY(dragY);
      setDragY(0);
      onClose();
    } else {
      setIsSnappingBack(true);
      setDragY(0);
    }
  };

  if (!rendered) return null;

  if (isMobileGenie) {
    // Subtle directional horizontal anchor matching the tapped Floating Thumb Dock button
    const dx = dockOrigin === 'left' ? '-16px' : '12px';
    const clampedDown = Math.max(0, dragY);
    const dragScale = isDragging ? 1 - Math.min(clampedDown / 2400, 0.032) : 1;
    const exitScale = 1 - Math.min(Math.max(0, exitStartY) / 2400, 0.032);
    const liveBackdropOpacity = isDragging ? Math.max(0.18, 1 - clampedDown / 340) : undefined;

    const panelInteractiveStyle: React.CSSProperties =
      isDragging
        ? {
            transform: `translate3d(0, ${dragY.toFixed(1)}px, 0) scale(${dragScale.toFixed(4)})`,
            transition: 'none',
          }
        : isSnappingBack
        ? {
            transform: 'translate3d(0, 0, 0) scale(1)',
            transition: 'transform 360ms cubic-bezier(0.22, 1.12, 0.36, 1)',
          }
        : {};

    const panelAnimClass =
      isDragging || isSnappingBack
        ? ''
        : closing
        ? 'mobile-sheet-panel-out'
        : 'mobile-sheet-panel-in';

    return (
      <div
        className="fixed inset-0 z-40 flex items-end sm:items-center justify-center px-3 pt-12 pb-[max(14px,env(safe-area-inset-bottom))]"
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
      >
        <div
          style={
            liveBackdropOpacity !== undefined
              ? { opacity: liveBackdropOpacity, transition: 'none' }
              : undefined
          }
          className={`absolute inset-0 bg-[var(--backdrop)] backdrop-blur-[2.5px] ${
            isDragging
              ? ''
              : closing
              ? 'mobile-sheet-backdrop-out'
              : 'mobile-sheet-backdrop-in'
          }`}
          onClick={onClose}
          aria-hidden="true"
        />

        <div
          style={
            {
              '--sheet-dx': dx,
              '--sheet-exit-y': `${exitStartY.toFixed(1)}px`,
              '--sheet-exit-scale': `${exitScale.toFixed(4)}`,
              ...panelInteractiveStyle,
            } as React.CSSProperties
          }
          onTransitionEnd={() => {
            if (isSnappingBack) setIsSnappingBack(false);
          }}
          className={`relative z-10 w-[min(380px,calc(100vw-24px))] h-[min(85dvh,700px)] rounded-[var(--radius-feature)] overflow-hidden border-[0.5px] border-[var(--line)] shadow-[var(--shadow-modal)] bg-[var(--ground)] flex flex-col ${panelAnimClass}`}
        >
          {/* iOS-Style Top Grabber Zone (Swipe Down to Dismiss) */}
          <div
            onPointerDown={handleGrabberPointerDown}
            onPointerMove={handleGrabberPointerMove}
            onPointerUp={(e) => finishDrag(e, false)}
            onPointerCancel={(e) => finishDrag(e, true)}
            role="presentation"
            aria-label="Geser ke bawah untuk menutup panel"
            title="Geser ke bawah untuk menutup"
            className="shrink-0 h-[22px] w-full flex items-center justify-center bg-[var(--ground)] touch-none select-none cursor-grab active:cursor-grabbing"
          >
            <span
              className={`h-[4px] rounded-full transition-[width,background-color] duration-150 ${
                isDragging ? 'w-11 bg-[var(--ink-9)]' : 'w-9 bg-[var(--ink-6)]'
              }`}
            />
          </div>

          <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
            {children({ isCenteredMobile: true })}
          </div>
        </div>
      </div>
    );
  }

  const drawerAnimClass =
    side === 'right'
      ? closing
        ? 'drawer-right-out'
        : 'drawer-right-in'
      : closing
      ? 'drawer-left-out'
      : 'drawer-left-in';

  return (
    <div
      className={`fixed inset-0 z-40 flex ${side === 'right' ? 'justify-end' : 'justify-start'}`}
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
    >
      <div
        className={`absolute inset-0 bg-[var(--backdrop)] backdrop-blur-[2px] ${
          closing ? 'mobile-sheet-backdrop-out' : 'mobile-sheet-backdrop-in'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />
      <div className={`relative z-10 h-full flex ${drawerAnimClass}`}>
        {children({ isCenteredMobile: false })}
      </div>
    </div>
  );
}
