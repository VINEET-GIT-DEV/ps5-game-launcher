import { useEffect, useRef } from 'react';

interface NavigationHandlers {
  enabled: boolean;
  hasModalOpen: boolean;
  onMove: (dir: -1 | 1) => void;
  onMoveVertical?: (dir: -1 | 1) => void;
  onConfirm: () => void;
  onBack: () => void;
  onOpenSearch: () => void;
  onSwitchTab: (dir: -1 | 1) => void;
  onOpenOptions: () => void;
  onOpenQuickMenu?: () => void;
  onOpenKeymap?: () => void;
}

function moveFocusInActiveModal(dx: -1 | 0 | 1, dy: -1 | 0 | 1) {
  const dialog = document.querySelector<HTMLElement>('[role="dialog"]');
  if (!dialog) return;

  const focusables = Array.from(
    dialog.querySelectorAll<HTMLElement>(
      'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  ).filter((el) => el.offsetParent !== null);

  if (focusables.length === 0) return;

  const active = document.activeElement as HTMLElement | null;
  const currentIdx = active ? focusables.indexOf(active) : -1;
  if (currentIdx === -1) {
    focusables[0].focus();
    return;
  }

  const step = dx !== 0 ? dx : dy;
  const nextIdx = (currentIdx + step + focusables.length) % focusables.length;
  focusables[nextIdx].focus();
}

function confirmInActiveModal() {
  const dialog = document.querySelector<HTMLElement>('[role="dialog"]');
  if (!dialog) return;
  const active = document.activeElement as HTMLElement | null;
  if (active && dialog.contains(active) && active.tagName !== 'INPUT') {
    active.click();
    return;
  }
  const primary = dialog.querySelector<HTMLElement>(
    'button:not([disabled]), a[href]'
  );
  primary?.click();
}

export function useNavigation({
  enabled,
  hasModalOpen,
  onMove,
  onMoveVertical,
  onConfirm,
  onBack,
  onOpenSearch,
  onSwitchTab,
  onOpenOptions,
  onOpenQuickMenu,
  onOpenKeymap,
}: NavigationHandlers) {
  const handlersRef = useRef({
    enabled,
    hasModalOpen,
    onMove,
    onMoveVertical,
    onConfirm,
    onBack,
    onOpenSearch,
    onSwitchTab,
    onOpenOptions,
    onOpenQuickMenu,
    onOpenKeymap,
  });
  handlersRef.current = {
    enabled,
    hasModalOpen,
    onMove,
    onMoveVertical,
    onConfirm,
    onBack,
    onOpenSearch,
    onSwitchTab,
    onOpenOptions,
    onOpenQuickMenu,
    onOpenKeymap,
  };

  // Keyboard + Numpad / Keypad navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      const h = handlersRef.current;
      if (!h.enabled) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        h.onBack();
        return;
      }

      if (isInput) return;

      // Full keyboard & keypad navigation inside open modals
      if (h.hasModalOpen) {
        if (e.key === 'ArrowLeft' || e.code === 'Numpad4') {
          e.preventDefault();
          moveFocusInActiveModal(-1, 0);
        } else if (e.key === 'ArrowRight' || e.code === 'Numpad6') {
          e.preventDefault();
          moveFocusInActiveModal(1, 0);
        } else if (e.key === 'ArrowUp' || e.code === 'Numpad8') {
          e.preventDefault();
          moveFocusInActiveModal(0, -1);
        } else if (e.key === 'ArrowDown' || e.code === 'Numpad2') {
          e.preventDefault();
          moveFocusInActiveModal(0, 1);
        } else if (e.key === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Numpad5') {
          e.preventDefault();
          confirmInActiveModal();
        } else if (e.key === 'Backspace' || e.code === 'Numpad0') {
          e.preventDefault();
          h.onBack();
        }
        return;
      }

      if (e.code === 'Numpad4') {
        e.preventDefault();
        h.onMove(-1);
        return;
      }
      if (e.code === 'Numpad6') {
        e.preventDefault();
        h.onMove(1);
        return;
      }
      if (e.code === 'Numpad8' && h.onMoveVertical) {
        e.preventDefault();
        h.onMoveVertical(-1);
        return;
      }
      if (e.code === 'Numpad2' && h.onMoveVertical) {
        e.preventDefault();
        h.onMoveVertical(1);
        return;
      }
      if (e.code === 'Numpad5' || e.code === 'NumpadEnter') {
        e.preventDefault();
        h.onConfirm();
        return;
      }
      if (e.code === 'Numpad0' || e.key === 'Backspace') {
        e.preventDefault();
        h.onBack();
        return;
      }
      if (e.code === 'Numpad7') {
        e.preventDefault();
        h.onSwitchTab(-1);
        return;
      }
      if (e.code === 'Numpad9') {
        e.preventDefault();
        h.onSwitchTab(1);
        return;
      }

      switch (e.key) {
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          h.onMove(-1);
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          h.onMove(1);
          break;
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (h.onMoveVertical) {
            e.preventDefault();
            h.onMoveVertical(-1);
          }
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (h.onMoveVertical) {
            e.preventDefault();
            h.onMoveVertical(1);
          }
          break;
        case 'Enter':
        case ' ':
          e.preventDefault();
          h.onConfirm();
          break;
        case '/':
          e.preventDefault();
          h.onOpenSearch();
          break;
        case '[':
        case 'q':
        case 'Q':
          e.preventDefault();
          h.onSwitchTab(-1);
          break;
        case ']':
        case 'e':
        case 'E':
          e.preventDefault();
          h.onSwitchTab(1);
          break;
        case 'o':
        case 'O':
          e.preventDefault();
          h.onOpenOptions();
          break;
        case 'Home':
          if (h.onOpenQuickMenu) {
            e.preventDefault();
            h.onOpenQuickMenu();
          }
          break;
        case '?':
          if (h.onOpenKeymap) {
            e.preventDefault();
            h.onOpenKeymap();
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Gamepad API polling (DualSense, Xbox, and generic USB/Bluetooth controllers)
  useEffect(() => {
    let rafId = 0;
    let lastMoveTime = 0;
    const prevButtons: Record<number, boolean> = {};

    const poll = (now: number) => {
      const h = handlersRef.current;
      if (h.enabled && typeof navigator.getGamepads === 'function') {
        const pads = Array.from(navigator.getGamepads() || []);
        const pad = pads.find((p) => p && p.connected);
        if (pad) {
          const btnPressed = (idx: number) => {
            const pressed = !!pad.buttons[idx]?.pressed;
            const was = !!prevButtons[idx];
            prevButtons[idx] = pressed;
            return pressed && !was;
          };

          if (btnPressed(1)) h.onBack(); // Circle / B

          const axisX = pad.axes[0] ?? 0;
          const axisY = pad.axes[1] ?? 0;
          const dpadUp = !!pad.buttons[12]?.pressed;
          const dpadDown = !!pad.buttons[13]?.pressed;
          const dpadLeft = !!pad.buttons[14]?.pressed;
          const dpadRight = !!pad.buttons[15]?.pressed;

          if (h.hasModalOpen) {
            if (btnPressed(0)) confirmInActiveModal(); // Cross / A
            if (now - lastMoveTime > 190) {
              if (dpadLeft || axisX < -0.55) {
                moveFocusInActiveModal(-1, 0);
                lastMoveTime = now;
              } else if (dpadRight || axisX > 0.55) {
                moveFocusInActiveModal(1, 0);
                lastMoveTime = now;
              } else if (dpadUp || axisY < -0.55) {
                moveFocusInActiveModal(0, -1);
                lastMoveTime = now;
              } else if (dpadDown || axisY > 0.55) {
                moveFocusInActiveModal(0, 1);
                lastMoveTime = now;
              }
            }
          } else {
            if (btnPressed(0)) h.onConfirm(); // Cross / A
            if (btnPressed(2)) h.onOpenOptions(); // Square / X
            if (btnPressed(3)) h.onOpenSearch(); // Triangle / Y
            if (btnPressed(4)) h.onSwitchTab(-1); // L1 / LB
            if (btnPressed(5)) h.onSwitchTab(1); // R1 / RB
            if (btnPressed(8)) h.onOpenKeymap?.(); // Share / Select
            if (btnPressed(9)) h.onOpenOptions(); // Start / Options
            if (btnPressed(16)) h.onOpenQuickMenu?.(); // PS / Guide button

            if (now - lastMoveTime > 180) {
              if (dpadLeft || axisX < -0.55) {
                h.onMove(-1);
                lastMoveTime = now;
              } else if (dpadRight || axisX > 0.55) {
                h.onMove(1);
                lastMoveTime = now;
              } else if (dpadUp || axisY < -0.55) {
                h.onMoveVertical?.(-1);
                lastMoveTime = now;
              } else if (dpadDown || axisY > 0.55) {
                h.onMoveVertical?.(1);
                lastMoveTime = now;
              }
            }
          }
        }
      }
      rafId = requestAnimationFrame(poll);
    };

    rafId = requestAnimationFrame(poll);
    return () => cancelAnimationFrame(rafId);
  }, []);
}
