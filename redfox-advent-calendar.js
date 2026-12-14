/* RED FOX — ADVENT CALENDAR
   Dedicated visual layer for the Advent Calendar game.
   Initial scaffold based on the RED FOX standalone game-script pattern.
   Visual design will be adapted after inspecting the actual game page.
   Does not change answer validation, timers, penalties or server-side game logic.
*/
(function (window, document) {
  'use strict';

  var PATH_RE = /^\/play\/safari\/?$/i;
  var STYLE_ID = 'rf-advent-calendar-style';
  var ROOT_CLASS = 'rf-advent-calendar';

  function isTargetPage() {
    var path = window.location && window.location.pathname
      ? window.location.pathname
      : '';
    return PATH_RE.test(path);
  }

  function addStyles() {
    if (document.getElementById(STYLE_ID)) return;

    var css = `
      html.rf-advent-calendar,
      body.rf-advent-calendar {
        min-height: 100%;
      }

      body.rf-advent-calendar {
        overflow-x: hidden;
      }

      @media (prefers-reduced-motion: reduce) {
        body.rf-advent-calendar *,
        body.rf-advent-calendar *::before,
        body.rf-advent-calendar *::after {
          scroll-behavior: auto !important;
          animation-duration: .01ms !important;
          animation-iteration-count: 1 !important;
          transition-duration: .01ms !important;
        }
      }
    `;

    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.type = 'text/css';
    style.appendChild(document.createTextNode(css));
    (document.head || document.documentElement).appendChild(style);
  }

  function init() {
    if (!document.body || !isTargetPage()) return;
    if (document.body.classList.contains(ROOT_CLASS)) return;

    addStyles();
    document.documentElement.classList.add(ROOT_CLASS);
    document.body.classList.add(ROOT_CLASS);

    if (window.console && console.info) {
      console.info('[RED FOX] Advent Calendar script initialized');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})(window, document);
