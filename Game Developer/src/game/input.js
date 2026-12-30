// The mouse and the keys, turned into what the player means. The game is given intents, never results. Which key does
// what is the player's own (src/game/keys.js has Robin's keys, the ones a new player gets).
//
// A browser has habits a shooter must stop: Mouse 4 means "back", Ctrl+S saves the page, Ctrl+R reloads it,
// and Ctrl+W shuts the tab (crouching while walking forward). The first ones are refused here. Ctrl+W cannot be
// refused in a tab, only in full screen with the keyboard held, so the game asks for full screen when it starts,
// main.js asks "leave the page?" as a last guard, and C crouches too.

import { actionFor, sameKey } from './keys.js';

const SENS = 0.0022; // radians a pixel at sensitivity 1
/** What a gun key asks the rules for: the place in the belt, or 'last'. */
const gunOf = (id) => (id === 'last' ? id : /^slot\d+$/.test(id) ? Number(id.slice(4)) : null);

export function makeInput(canvas, settings, hooks = {}) {
  const keys = new Set(); // the keys and buttons down now
  const st = { yaw: 0, pitch: 0, firePressed: false, altPressed: false, jump: false, reload: false, use: false, beat: false, weapon: null, cycle: 0, locked: false };
  // What one press switches on and the next one off, where the player has asked for that.
  const stays = { sprint: false, crouch: false, alt: false };
  let zoom = 1;
  let sights = false; // the gun in the hand has sights that are held up (main.js says so)

  const down = (id) => {
    for (const c of keys) if (actionFor(settings.keys, c) === id) return true;
    return false;
  };

  /** A key or a button went down. */
  function press(code) {
    keys.add(code);
    if (!st.locked) return;
    const id = actionFor(settings.keys, code);
    if (id === 'fire') st.firePressed = true;
    else if (id === 'alt') {
      st.altPressed = true;
      if (settings.aimToggle && sights) stays.alt = !stays.alt;
    } else if (id === 'sprint') stays.sprint = settings.sprintToggle && !stays.sprint;
    else if (id === 'crouch') stays.crouch = settings.crouchToggle && !stays.crouch;
    else if (id === 'jump' || id === 'reload' || id === 'use' || id === 'lantern' || id === 'beat') st[id] = true;
    else if (gunOf(id) !== null) st.weapon = gunOf(id);
  }

  const onMove = (e) => {
    if (!st.locked) return;
    // Now and then a browser reports one wild jump of the mouse; a real hand does not move that far in a frame.
    if (Math.abs(e.movementX) > 500 || Math.abs(e.movementY) > 500) return;
    const k = SENS * settings.sensitivity * zoom * (zoom < 0.97 ? settings.aimSpeed : 1);
    st.yaw -= e.movementX * k;
    st.pitch -= e.movementY * k * (settings.invertY ? -1 : 1);
    st.pitch = Math.max(-1.5, Math.min(1.5, st.pitch));
  };
  const onDown = (e) => {
    if (e.button >= 3) e.preventDefault();
    if (!st.locked) return;
    e.preventDefault();
    press(`Mouse${e.button}`);
  };
  const onUp = (e) => {
    if (e.button >= 3) e.preventDefault();
    keys.delete(`Mouse${e.button}`);
  };
  const stop = (e) => {
    if (st.locked || e.button >= 3) e.preventDefault();
  };
  const onWheel = (e) => {
    if (!st.locked) return;
    e.preventDefault();
    if (e.deltaY && settings.wheel) st.cycle = e.deltaY > 0 ? 1 : -1;
  };
  const onKey = (e) => {
    if (st.locked && !/^F\d+$/.test(e.code)) e.preventDefault();
    else if (e.ctrlKey && ['KeyS', 'KeyD', 'KeyR', 'KeyE', 'KeyA'].includes(e.code)) e.preventDefault();
    if (e.repeat) return;
    press(sameKey(e.code));
  };
  const onKeyUp = (e) => keys.delete(sameKey(e.code));
  const release = () => {
    keys.clear();
    stays.sprint = stays.crouch = stays.alt = false;
  };
  const onLock = () => {
    st.locked = document.pointerLockElement === canvas;
    if (!st.locked) release();
    hooks.onLock?.(st.locked);
  };

  let asked = 0; // when the mouse was last asked for; 0: it is not wanted
  let again = 0;
  /** Asks the browser for the mouse, and once more a little later when it says no. */
  const take = () => {
    clearTimeout(again);
    if (!asked || st.locked) return;
    const no = () => {
      if (asked && performance.now() - asked < 4000) again = setTimeout(take, 350); // (after that the page says "Click to play")
    };
    try {
      const wish = canvas.requestPointerLock({ unadjustedMovement: true });
      if (wish?.catch) wish.catch(() => Promise.resolve(canvas.requestPointerLock()).catch(no));
    } catch {
      no();
    }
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
    /** Does the gun in the hand have sights to hold up? A gun put away lets them down. */
    setSights(on) {
      if (sights === on) return;
      sights = on;
      stays.alt = false;
    },
    /** The sights narrow the view; the mouse slows to match. */
    setZoom(z) {
      zoom = z;
    },
    /**
     * Takes the mouse (and, when asked, the whole screen and the keyboard). Must be called from a click or a key. The mouse comes
     * first: asking for the whole screen uses the click up. A browser refuses the mouse for a second after Esc gave it back, so it is
     * asked again for a few seconds, as long as the click still counts.
     */
    lock(fullscreen) {
      asked = performance.now();
      take();
      if (fullscreen && !document.fullscreenElement) {
        document.documentElement
          .requestFullscreen({ navigationUI: 'hide' })
          .then(() => {
            if (!st.locked && asked) take(); // in the whole screen no click is needed
            return navigator.keyboard?.lock?.([...new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyR', 'KeyT', 'KeyN', 'Tab', ...Object.values(settings.keys).flat()])].filter((c) => c && !/^(Mouse|Shift|Control|Alt)/.test(c)));
          })
          .catch(() => {});
      }
    },
    unlock() {
      asked = 0;
      if (document.pointerLockElement) document.exitPointerLock();
    },
    /** What the player means for one step of the game. Presses are handed over once. */
    take() {
      const out = {
        fwd: (down('fwd') ? 1 : 0) - (down('back') ? 1 : 0),
        strafe: (down('right') ? 1 : 0) - (down('left') ? 1 : 0),
        yaw: st.yaw,
        pitch: st.pitch,
        jump: st.jump,
        crouch: settings.crouchToggle ? stays.crouch : down('crouch'),
        sprint: settings.sprintToggle ? stays.sprint : down('sprint'),
        fire: down('fire') || st.firePressed,
        firePressed: st.firePressed,
        alt: (settings.aimToggle && sights ? stays.alt : down('alt')) || st.altPressed,
        altPressed: st.altPressed,
        reload: down('reload') || st.reload, // held; a press shorter than a step still counts
        use: st.use,
        lantern: !!st.lantern,
        weapon: st.weapon,
        cycle: st.cycle,
        toggleBeat: !!st.beat,
      };
      st.beat = false;
      st.lantern = false;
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
