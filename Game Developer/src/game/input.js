// The mouse and the keys, turned into what the player means. The game is given intents, never results.
//
// Robin's keys (2026-12-22): Mouse 1 fire, Mouse 2 the gun's second way of shooting, R and Mouse 4 reload,
// E use, Space jump, Shift sneak, Ctrl crouch. Added by Wade, GD ("mine"): W A S D (or the arrows) to move,
// 1 2 3 and the wheel for the guns, Q for the gun before, C as a second crouch key.
//
// A browser has habits a shooter must stop: Mouse 4 means "back", Ctrl+S saves the page, Ctrl+R reloads it,
// and Ctrl+W shuts the tab (crouching while walking forward). The first ones are refused here. Ctrl+W cannot be
// refused in a tab, only in full screen with the keyboard held, so the game asks for full screen when it starts,
// main.js asks "leave the page?" as a last guard, and C crouches too.

const SENS = 0.0022; // radians a pixel at sensitivity 1

export function makeInput(canvas, settings, hooks = {}) {
  const keys = new Set();
  const st = { yaw: 0, pitch: 0, fire: false, alt: false, firePressed: false, altPressed: false, jump: false, reload: false, use: false, weapon: null, cycle: 0, locked: false };
  let zoom = 1;

  const onMove = (e) => {
    if (!st.locked) return;
    // Now and then a browser reports one wild jump of the mouse; a real hand does not move that far in a frame.
    if (Math.abs(e.movementX) > 500 || Math.abs(e.movementY) > 500) return;
    const k = SENS * settings.sensitivity * zoom;
    st.yaw -= e.movementX * k;
    st.pitch -= e.movementY * k * (settings.invertY ? -1 : 1);
    st.pitch = Math.max(-1.5, Math.min(1.5, st.pitch));
  };
  const onDown = (e) => {
    if (e.button >= 3) e.preventDefault();
    if (!st.locked) return;
    e.preventDefault();
    if (e.button === 0) {
      st.fire = true;
      st.firePressed = true;
    } else if (e.button === 2) {
      st.alt = true;
      st.altPressed = true;
    } else if (e.button === 3) st.reload = true;
  };
  const onUp = (e) => {
    if (e.button >= 3) e.preventDefault();
    if (e.button === 0) st.fire = false;
    else if (e.button === 2) st.alt = false;
  };
  const stop = (e) => {
    if (st.locked || e.button >= 3) e.preventDefault();
  };
  const onWheel = (e) => {
    if (!st.locked) return;
    e.preventDefault();
    if (e.deltaY) st.cycle = e.deltaY > 0 ? 1 : -1;
  };
  const onKey = (e) => {
    if (st.locked && !/^F\d+$/.test(e.code)) e.preventDefault();
    else if (e.ctrlKey && ['KeyS', 'KeyD', 'KeyR', 'KeyE', 'KeyA'].includes(e.code)) e.preventDefault();
    if (e.repeat) return;
    keys.add(e.code);
    if (!st.locked) return;
    if (e.code === 'Space') st.jump = true;
    else if (e.code === 'KeyR') st.reload = true;
    else if (e.code === 'KeyE') st.use = true;
    else if (e.code === 'Digit1') st.weapon = 'revolver';
    else if (e.code === 'Digit2') st.weapon = 'rifle';
    else if (e.code === 'Digit3') st.weapon = 'shotgun';
    else if (e.code === 'Digit4') st.weapon = 'sawnoff';
    else if (e.code === 'Digit5') st.weapon = 'longrifle';
    else if (e.code === 'Digit6') st.weapon = 'knife';
    else if (e.code === 'KeyQ') st.weapon = 'last';
    else if (e.code === 'KeyB') st.beat = true; // the beat test: the guns on the beat, or as before
  };
  const onKeyUp = (e) => keys.delete(e.code);
  const release = () => {
    keys.clear();
    st.fire = false;
    st.alt = false;
  };
  const onLock = () => {
    st.locked = document.pointerLockElement === canvas;
    if (!st.locked) release();
    hooks.onLock?.(st.locked);
  };

  document.addEventListener('mousemove', onMove);
  document.addEventListener('mousedown', onDown);
  document.addEventListener('mouseup', onUp);
  document.addEventListener('auxclick', stop);
  document.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('wheel', onWheel, { passive: false });
  document.addEventListener('keydown', onKey);
  document.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', release);
  document.addEventListener('pointerlockchange', onLock);
  document.addEventListener('pointerlockerror', () => hooks.onLockError?.());

  const down = (...codes) => codes.some((c) => keys.has(c));

  return {
    get locked() {
      return st.locked;
    },
    get yaw() {
      return st.yaw;
    },
    get pitch() {
      return st.pitch;
    },
    setLook(yaw, pitch = 0) {
      st.yaw = yaw;
      st.pitch = pitch;
    },
    /** The sights narrow the view; the mouse slows to match. */
    setZoom(z) {
      zoom = z;
    },
    /** Takes the mouse (and, when asked, the whole screen and the keyboard). Must be called from a click or a key. */
    lock(fullscreen) {
      if (fullscreen && !document.fullscreenElement) {
        document.documentElement
          .requestFullscreen({ navigationUI: 'hide' })
          .then(() => navigator.keyboard?.lock?.(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyR', 'KeyE', 'KeyC', 'KeyQ', 'KeyB', 'KeyF', 'KeyT', 'KeyN', 'Space', 'Tab']))
          .catch(() => {});
      }
      try {
        const p = canvas.requestPointerLock({ unadjustedMovement: true });
        if (p?.catch) p.catch(() => Promise.resolve(canvas.requestPointerLock()).catch(() => hooks.onLockError?.()));
      } catch {
        try {
          canvas.requestPointerLock();
        } catch {
          hooks.onLockError?.();
        }
      }
    },
    unlock() {
      if (document.pointerLockElement) document.exitPointerLock();
    },
    /** What the player means for one step of the game. Presses are handed over once. */
    take() {
      const out = {
        fwd: (down('KeyW', 'ArrowUp') ? 1 : 0) - (down('KeyS', 'ArrowDown') ? 1 : 0),
        strafe: (down('KeyD', 'ArrowRight') ? 1 : 0) - (down('KeyA', 'ArrowLeft') ? 1 : 0),
        yaw: st.yaw,
        pitch: st.pitch,
        jump: st.jump,
        crouch: down('ControlLeft', 'ControlRight', 'KeyC'),
        sneak: down('ShiftLeft', 'ShiftRight'),
        fire: st.fire || st.firePressed,
        firePressed: st.firePressed,
        alt: st.alt || st.altPressed,
        altPressed: st.altPressed,
        reload: st.reload,
        use: st.use,
        weapon: st.weapon,
        cycle: st.cycle,
        toggleBeat: !!st.beat,
      };
      st.beat = false;
      st.jump = false;
      st.firePressed = false;
      st.altPressed = false;
      st.reload = false;
      st.use = false;
      st.weapon = null;
      st.cycle = 0;
      return out;
    },
  };
}
