/* Antiquation: screen router, path fork, lamp test and quiz.
   Each section in index.html is one screen; the URL hash picks which one shows. */

(function () {
  "use strict";

  const screens = Array.from(document.querySelectorAll(".screen"));
  const screenIds = screens.map((s) => s.id);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- Router ---------- */

  function show(id, { focus = true } = {}) {
    if (!screenIds.includes(id)) id = "start";

    screens.forEach((screen) => {
      const active = screen.id === id;
      screen.hidden = !active;
      if (active) {
        // Restart CSS entrance animations each time a screen is shown
        screen.style.animation = "none";
        void screen.offsetWidth;
        screen.style.animation = "";
      }
    });

    const current = document.getElementById(id);
    document.title = current.querySelector("h1, h2").textContent.trim() + " · Antiquation";

    if (id === "test") resetTest();
    if (id === "quiz") resetQuiz();
    if (id === "answer") resetAnswer();

    if (focus) {
      const heading = current.querySelector("[tabindex='-1']");
      if (heading) heading.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }

  function route() {
    show(location.hash.replace("#", "") || "start", { focus: location.hash !== "" });
  }

  window.addEventListener("hashchange", route);

  /* Pressed state for the light buttons (Figma: Default → Variant2, Smart Animate 300ms) */
  document.querySelectorAll(".btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      btn.classList.add("is-pressed");
      setTimeout(() => btn.classList.remove("is-pressed"), 300);
    });
  });

  /* ---------- Desktop 2 → 3: the definition card collapses before the fork ---------- */

  const collapseTrigger = document.querySelector("[data-collapse-trigger]");
  const collapseCard = document.querySelector("[data-collapse]");

  collapseTrigger.addEventListener("click", (event) => {
    if (reduceMotion.matches) return;
    event.preventDefault();
    collapseCard.classList.add("is-collapsing");
    collapseCard.addEventListener(
      "animationend",
      () => {
        collapseCard.classList.remove("is-collapsing");
        location.hash = "choose";
      },
      { once: true }
    );
  });

  /* ---------- Desktop 7: the lamp test ---------- */

  const LAMP_VARIANTS = 28;   // Figma component set "Lamp" (102:1663)
  const SWITCH_VARIANTS = 18; // Figma component set "OFF · O pressed — Desktop 7 sequence" (143:838)
  const FLIPS_UNTIL_DEAD = 20; // 10 times turned on, then the bulb stops working

  const testScreen = document.getElementById("test");
  const lampOn = document.getElementById("lamp-on");
  const lampOff = document.getElementById("lamp-off");
  const switchBtn = document.getElementById("switch");
  const switchImg = document.getElementById("switch-img");
  const status = document.getElementById("switch-status");
  const testNext = document.getElementById("test-next");

  let flips = 0;
  let busy = false;

  const pad = (n) => String(n).padStart(2, "0");

  // Each variant alternates off (even) / on (odd); later variants are more worn.
  function variantIndex(count, total) {
    if (count < total) return count;
    return total - 2 + (count % 2); // keep alternating between the last two
  }

  function describeBulb(count) {
    if (count < 2) return "the bulb looks intact";
    if (count < 4) return "the bulb has a small crack";
    if (count < 8) return "cracks are spreading across the bulb";
    return "the bulb is badly cracked";
  }

  function describeLight(count) {
    if (count >= 17) return "The light is on, but very dim";
    if (count >= 11) return "The light is on, but dimmer than before";
    return "The light is on";
  }

  function renderTest() {
    const dead = flips >= FLIPS_UNTIL_DEAD;
    const lit = flips % 2 === 1 && !dead;
    const lampIndex = dead
      ? FLIPS_UNTIL_DEAD - 2 // last cracked "off" frame
      : variantIndex(flips, LAMP_VARIANTS);
    const switchIndex = variantIndex(flips, SWITCH_VARIANTS);

    // Load the matching Figma variant for both states so the swap is instant
    const offIndex = lit ? lampIndex - 1 : lampIndex;
    const onIndex = lit ? lampIndex : Math.min(lampIndex + 1, LAMP_VARIANTS - 1);
    lampOff.src = `assets/lamp/lamp-${pad(offIndex)}.svg`;
    lampOn.src = `assets/lamp/lamp-${pad(onIndex)}.svg`;
    switchImg.src = `assets/switch/switch-${pad(switchIndex)}.svg`;

    testScreen.classList.toggle("is-lit", lit);
    switchBtn.setAttribute("aria-pressed", String(flips % 2 === 1));

    const bulb = describeBulb(flips);
    if (dead) {
      lampOff.alt = "A hanging ceiling lamp. The bulb is badly cracked and dark.";
      status.textContent = flips % 2 === 1
        ? "Nothing happens. The bulb no longer lights up."
        : "The light is off. The bulb has stopped working.";
      testNext.hidden = false;
    } else if (lit) {
      lampOff.alt = "";
      lampOn.alt = `A hanging ceiling lamp, switched on. ${describeLight(flips)}, and ${bulb}.`;
      status.textContent = `${describeLight(flips)}.`;
    } else {
      lampOn.alt = "";
      lampOff.alt = `A hanging ceiling lamp. The light is off, and ${bulb}.`;
      status.textContent = flips === 0 ? "The light is off. Press the switch." : "The light is off.";
    }
  }

  function resetTest() {
    flips = 0;
    busy = false;
    testScreen.classList.remove("is-flicker");
    testNext.hidden = true;
    switchBtn.removeAttribute("aria-disabled");
    renderTest();
  }

  switchBtn.addEventListener("click", () => {
    if (busy) return;
    busy = true;
    switchBtn.setAttribute("aria-disabled", "true");

    // The switch gets slower to respond the more it is used
    const lag = Math.min(flips * 55, 1000);

    setTimeout(() => {
      flips += 1;
      renderTest();

      const nearlyDead = flips % 2 === 1 && flips >= FLIPS_UNTIL_DEAD - 6 && flips < FLIPS_UNTIL_DEAD;
      if (nearlyDead && !reduceMotion.matches) {
        testScreen.classList.remove("is-flicker");
        void testScreen.offsetWidth;
        testScreen.classList.add("is-flicker");
        setTimeout(() => testScreen.classList.remove("is-flicker"), 650);
      }

      busy = false;
      switchBtn.removeAttribute("aria-disabled");
    }, lag);
  });

  /* ---------- Desktop 8: quiz ---------- */

  const quizNext = document.getElementById("quiz-next");
  const quizError = document.getElementById("quiz-error");
  let picked = null;

  function resetQuiz() {
    quizError.textContent = "";
  }

  document.querySelectorAll('input[name="count"]').forEach((input) => {
    input.addEventListener("change", () => {
      picked = Number(input.value);
      quizError.textContent = "";
    });
  });

  quizNext.addEventListener("click", (event) => {
    if (picked === null) {
      event.preventDefault();
      quizError.textContent = "Pick a number first.";
      document.querySelector('input[name="count"]').focus();
    }
  });

  /* ---------- Desktop 9: reveal (answer stays hidden until tapped) ---------- */

  const CORRECT = 2; // the bulb burned out, and the switch wore down
  const reveal = document.getElementById("reveal");
  const revealValue = document.getElementById("reveal-value");
  const revealLabel = document.getElementById("reveal-label");
  const revealFeedback = document.getElementById("reveal-feedback");
  const answerNext = document.getElementById("answer-next");

  function resetAnswer() {
    reveal.classList.remove("is-revealed");
    reveal.disabled = false;
    revealValue.textContent = "?";
    revealLabel.textContent = "Reveal the answer";
    revealFeedback.textContent = "Tap to Reveal";
    revealFeedback.classList.remove("is-feedback");
    answerNext.hidden = true;
  }

  reveal.addEventListener("click", () => {
    if (reveal.classList.contains("is-revealed")) return;
    reveal.classList.add("is-revealed");
    revealValue.textContent = String(CORRECT);
    revealLabel.textContent = "The answer is " + CORRECT;

    const verdict = picked === CORRECT
      ? `You said ${picked}. That's right!`
      : picked === null
        ? "You didn't pick a number."
        : `You said ${picked}. Not quite.`;
    revealFeedback.textContent =
      `${verdict} The bulb was built to burn out, and the switch was built to wear down.`;
    revealFeedback.classList.add("is-feedback");
    answerNext.hidden = false;
  });

  /* ---------- Desktop 10: start over ---------- */

  document.getElementById("restart").addEventListener("click", () => {
    picked = null;
    document.querySelectorAll('input[name="count"]').forEach((i) => (i.checked = false));
  });

  route();
})();
