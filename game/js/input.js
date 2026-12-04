// Starlight Surveyor — input.js
// Keyboard + mouse, in one place. The game reads this, never the DOM events
// directly, so the playtest can drive the same controls by dispatching keys.

export function createInput() {
  return {
    keys: { up: false, down: false, left: false, right: false },
    surveyHeld: false,   // E held
    scanPressed: false,  // Space pressed this frame (edge-triggered)
    pausePressed: false, // P pressed this frame
    mutePressed: false,  // M pressed this frame
    restartPressed: false, // R pressed this frame
    enterPressed: false, // Enter pressed this frame
    click: null,         // {x, y} canvas coords of the last click, consumed per frame
    navTarget: null,     // planet/relic the player clicked (nav line target)
  };
}

const KEYMAP = {
  ArrowUp: 'up', KeyW: 'up',
  ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
};

export function attachInput(input, canvas) {
  window.addEventListener('keydown', (e) => {
    if (e.code in KEYMAP) {
      input.keys[KEYMAP[e.code]] = true;
      e.preventDefault();
    } else if (e.code === 'KeyE') {
      input.surveyHeld = true;
    } else if (e.code === 'Space') {
      input.scanPressed = true;
      e.preventDefault();
    } else if (e.code === 'KeyP') {
      input.pausePressed = true;
    } else if (e.code === 'KeyM') {
      input.mutePressed = true;
    } else if (e.code === 'KeyR') {
      input.restartPressed = true;
    } else if (e.code === 'Enter') {
      input.enterPressed = true;
    }
  });
  window.addEventListener('keyup', (e) => {
    if (e.code in KEYMAP) input.keys[KEYMAP[e.code]] = false;
    else if (e.code === 'KeyE') input.surveyHeld = false;
  });
  canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    input.click = { x, y };
  });
  // Losing focus must never leave a thrust key stuck on.
  window.addEventListener('blur', () => {
    input.keys.up = input.keys.down = input.keys.left = input.keys.right = false;
    input.surveyHeld = false;
  });
}

// Edge-triggered flags are consumed once per frame by the game loop.
export function consumeEdges(input) {
  const edges = {
    scan: input.scanPressed,
    pause: input.pausePressed,
    mute: input.mutePressed,
    restart: input.restartPressed,
    enter: input.enterPressed,
    click: input.click,
  };
  input.scanPressed = false;
  input.pausePressed = false;
  input.mutePressed = false;
  input.restartPressed = false;
  input.enterPressed = false;
  input.click = null;
  return edges;
}
