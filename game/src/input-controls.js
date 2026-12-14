// THE TIDE REMEMBERS — input: Space casts / strikes / hold-to-reels /
// KEEPS a landed fish, R releases it to stack Tide Favor, 1-4 pick the
// spot, Q/W/E pick the bait, S toggles the tackle shop. Mouse mirrors
// everything: click panel buttons, hold the action button to reel.
"use strict";

TL.handleButton = function (state, action) {
  TL.sound.unlock();
  if (action.indexOf("spot:") === 0) {
    if (state.mode === "idle" && !state.shopOpen) state.spot = parseInt(action.slice(5), 10);
  } else if (action.indexOf("bait:") === 0) {
    if (state.mode === "idle" && !state.shopOpen) state.bait = parseInt(action.slice(5), 10);
  } else if (action === "shop") {
    if (state.mode === "idle" || state.mode === "dayend") state.shopOpen = !state.shopOpen;
  } else if (action.indexOf("buy:") === 0) {
    TL.buyUpgrade(state, action.slice(4));
  } else if (action === "release") {
    TL.resolveCatch(state, false);
  } else if (action === "nextday") {
    TL.startNextDay(state);
  }
};

TL.initInput = function (canvas, state) {
  function press() {
    state.holding = true;
    TL.pressAction(state);
  }
  function release() {
    state.holding = false;
  }
  window.addEventListener("keydown", function (e) {
    if (e.code === "Space") {
      e.preventDefault();
      if (!e.repeat) press();
    } else if (e.key >= "1" && e.key <= "4") {
      TL.handleButton(state, "spot:" + (parseInt(e.key, 10) - 1));
    } else if (e.key === "q" || e.key === "Q") TL.handleButton(state, "bait:0");
    else if (e.key === "w" || e.key === "W") TL.handleButton(state, "bait:1");
    else if (e.key === "e" || e.key === "E") TL.handleButton(state, "bait:2");
    else if (e.key === "s" || e.key === "S") TL.handleButton(state, "shop");
    else if (e.key === "r" || e.key === "R" || e.key === "x" || e.key === "X") {
      if (state.mode === "landed" && !state.shopOpen) TL.resolveCatch(state, false);
    }
    else if (e.key === "Enter" && state.mode === "dayend" && !state.shopOpen) TL.startNextDay(state);
  });
  window.addEventListener("keyup", function (e) {
    if (e.code === "Space") release();
  });
  function canvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height),
    };
  }
  canvas.addEventListener("mousedown", function (e) {
    const pos = canvasPos(e);
    for (let i = TL.buttons.length - 1; i >= 0; i--) {
      const b = TL.buttons[i];
      if (pos.x >= b.x && pos.x <= b.x + b.w && pos.y >= b.y && pos.y <= b.y + b.h) {
        if (b.action === "action") press();
        else TL.handleButton(state, b.action);
        return;
      }
    }
    // Clicking the water also casts / strikes / reels.
    if (pos.x < TL.SCENE_W && !state.shopOpen) press();
  });
  window.addEventListener("mouseup", release);
  canvas.addEventListener("touchstart", function (e) {
    e.preventDefault();
    const touch = e.changedTouches[0];
    canvas.dispatchEvent(new MouseEvent("mousedown", { clientX: touch.clientX, clientY: touch.clientY }));
  }, { passive: false });
  canvas.addEventListener("touchend", function (e) {
    e.preventDefault();
    release();
  }, { passive: false });
};
