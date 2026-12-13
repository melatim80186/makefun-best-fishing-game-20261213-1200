// input-controls.js — keyboard and mouse, translated into game actions.
// Hold-and-release is the core verb: charge the cast, strike the bite,
// reel against tension. Panel clicks are routed before scene presses.

export function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (1280 / rect.width),
    y: (event.clientY - rect.top) * (720 / rect.height),
  };
}

export function attachInput(canvas, state, actions) {
  canvas.addEventListener("mousemove", (event) => {
    const point = canvasPoint(canvas, event);
    state.mouse.x = point.x;
    state.mouse.y = point.y;
    actions.onAim(point);
  });

  canvas.addEventListener("mousedown", (event) => {
    const point = canvasPoint(canvas, event);
    state.mouse.x = point.x;
    state.mouse.y = point.y;
    actions.onPress(point);
  });

  window.addEventListener("mouseup", () => actions.onRelease());
  canvas.addEventListener("mouseleave", () => actions.onRelease());

  // touch mirrors mouse hold/release for completeness
  canvas.addEventListener("touchstart", (event) => {
    event.preventDefault();
    const touch = event.changedTouches[0];
    const point = canvasPoint(canvas, touch);
    state.mouse.x = point.x;
    state.mouse.y = point.y;
    actions.onAim(point);
    actions.onPress(point);
  }, { passive: false });
  canvas.addEventListener("touchend", (event) => {
    event.preventDefault();
    actions.onRelease();
  }, { passive: false });

  const held = new Set();
  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    if (key === " ") event.preventDefault();
    if (held.has(key)) return; // ignore auto-repeat for hold actions
    held.add(key);
    actions.onKey(key, true);
  });
  window.addEventListener("keyup", (event) => {
    const key = event.key.toLowerCase();
    held.delete(key);
    actions.onKey(key, false);
  });
}

export const KEY_HELP = "1-4 spot · Q/W/E bait · SPACE cast/strike/reel · S sell · G guide · H help · P pause · R restart";
