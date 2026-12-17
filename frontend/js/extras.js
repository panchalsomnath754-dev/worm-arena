/**
 * WORM ARENA v1.2 – Tutorial, Score Share & minimal-UI helpers.
 * index.html madhe sarv scripts nanter load hoto.
 */
window.WormArena = window.WormArena || {};

(function (ns) {
  'use strict';

  const TUTORIAL_FLAG = 'worm_arena_tutorial_v1';

  const STEPS = [
    {
      icon: '🕹️',
      title: 'Worm halva',
      text: 'Screen var kunthehi thaav var finger thev ani halva — worm tya dishene jaail. Keyboard asel tar WASD kinva arrow keys vapra.'
    },
    {
      icon: '⚡',
      title: 'Boost vapra',
      text: 'Ujvi-khali aslela ⚡ Boost button daba ani thev — worm vegane dhaaval. Lakshyat theva: boost madhe tumchi length kami hot jate.'
    },
    {
      icon: '🍎',
      title: 'Kha ani vadha',
      text: 'Phale, candy ani gems kha — score vadhto ani worm lamb hoto. Power-ups ghetlyavar shield, speed ani magnet miltat.'
    },
    {
      icon: '🏆',
      title: 'Tika ani jink',
      text: 'Dusrya worm chya angala kinva arena chya halelala dhakalnyas tumi marun jata. Savdhan raha, sarvat motha worm zala ani #1 rank milva!'
    }
  ];

  let stepIndex = 0;

  function el(id) {
    return document.getElementById(id);
  }

  function renderStep() {
    const s = STEPS[stepIndex];
    const overlay = el('tutorial-overlay');
    if (!overlay) return;

    el('tut-icon').textContent = s.icon;
    el('tut-title').textContent = s.title;
    el('tut-text').textContent = s.text;
    el('tut-step-badge').textContent = 'Step ' + (stepIndex + 1) + ' / ' + STEPS.length;

    const dots = el('tut-dots');
    dots.innerHTML = STEPS.map(function (_, i) {
      return '<span class="tut-dot' + (i === stepIndex ? ' active' : '') + '"></span>';
    }).join('');

    el('tut-next').textContent = stepIndex === STEPS.length - 1 ? '▶ Khelayla suru kara' : 'Pudhe →';
  }

  function openTutorial() {
    const overlay = el('tutorial-overlay');
    if (!overlay) return;
    stepIndex = 0;
    renderStep();
    overlay.classList.remove('hidden');
  }

  function closeTutorial() {
    const overlay = el('tutorial-overlay');
    if (overlay) overlay.classList.add('hidden');
    try {
      window.localStorage.setItem(TUTORIAL_FLAG, '1');
    } catch (e) {}
  }

  function nextStep() {
    if (stepIndex < STEPS.length - 1) {
      stepIndex += 1;
      renderStep();
    } else {
      closeTutorial();
    }
  }

  function buildShareText() {
    const score = (el('go-final-score') || {}).textContent || '0';
    const mode = (el('go-mode-name') || {}).textContent || 'Classic Survival';
    const rank = (el('go-final-rank') || {}).textContent || '';
    const len = (el('go-max-length') || {}).textContent || '';
    const time = (el('go-survival-time') || {}).textContent || '';

    return '🐛 WORM ARENA\n' +
      'Score: ' + score + '\n' +
      'Mode: ' + mode + '\n' +
      (rank ? 'Rank: ' + rank + '\n' : '') +
      (len ? 'Length: ' + len + '\n' : '') +
      (time ? 'Survived: ' + time + '\n' : '') +
      '\nTu pan khel — maza score toda! 🏆';
  }

  function toast(msg) {
    if (ns.app && ns.app.ui && typeof ns.app.ui.showToast === 'function') {
      ns.app.ui.showToast(msg);
      return;
    }
    const t = el('toast-container');
    if (!t) return;
    const d = document.createElement('div');
    d.textContent = msg;
    d.style.cssText = 'padding:10px 14px;margin-top:8px;background:#0f172a;border:1px solid #34d399;color:#e2e8f0;border-radius:10px;font-weight:700;';
    t.appendChild(d);
    setTimeout(function () { d.remove(); }, 3200);
  }

  function shareScore() {
    const text = buildShareText();

    // 1. APK madhe Android cha khara share dialog
    if (window.AndroidShare && typeof window.AndroidShare.share === 'function') {
      try {
        window.AndroidShare.share(text);
        return;
      } catch (e) {}
    }

    // 2. Browser cha Web Share API
    if (navigator.share) {
      navigator.share({ title: 'Worm Arena', text: text }).catch(function () {});
      return;
    }

    // 3. Fallback: clipboard
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        toast('Score copy zala! WhatsApp madhe paste kara.');
      }).catch(function () {
        const score = (el('go-final-score') || {}).textContent || '0';
        toast('Share karta ala nahi. Tumcha score: ' + score);
      });
      return;
    }

    toast('Share karta ala nahi.');
  }

  function wire() {
    const overlay = el('tutorial-overlay');
    if (!overlay) return;

    el('tut-next').addEventListener('click', nextStep);
    el('tut-skip').addEventListener('click', closeTutorial);
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) closeTutorial();
    });

    const howto = el('btn-menu-howto');
    if (howto) {
      howto.addEventListener('click', function () {
        if (ns.app && ns.app.audio) ns.app.audio.playButton();
        openTutorial();
      });
    }

    const shareBtn = el('btn-gameover-share');
    if (shareBtn) {
      shareBtn.addEventListener('click', function () {
        if (ns.app && ns.app.audio) ns.app.audio.playButton();
        shareScore();
      });
    }

    // Pahilya khelasathi tutorial svatah dakhavne
    let seen = null;
    try {
      seen = window.localStorage.getItem(TUTORIAL_FLAG);
    } catch (e) {}

    if (!seen) {
      // Loading screen visibility/opacity ne chhupta hai (class ne nahi),
      // mhanun computed style check karto.
      function loadingFinished() {
        const l = el('loading-screen-overlay');
        if (!l) return true;
        if (l.classList.contains('hidden')) return true;
        const s = window.getComputedStyle(l);
        return s.display === 'none' || s.visibility === 'hidden' || parseFloat(s.opacity || '1') === 0;
      }

      let waited = 0;
      const wait = setInterval(function () {
        waited += 300;
        if (loadingFinished() || waited > 12000) {
          clearInterval(wait);
          openTutorial();
        }
      }, 300);
    }
  }

  function start() {
    if (el('tutorial-overlay')) {
      wire();
      return;
    }
    // UI ready zalyavar punha try kara
    let tries = 0;
    const iv = setInterval(function () {
      tries += 1;
      if (el('tutorial-overlay')) {
        clearInterval(iv);
        wire();
      } else if (tries > 40) {
        clearInterval(iv);
      }
    }, 250);
  }

  ns.tutorial = { open: openTutorial, close: closeTutorial, share: shareScore };

  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})(window.WormArena);
