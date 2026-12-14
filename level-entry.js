/* RED FOX — LEVEL ENTRY LOADER
 * Paste this loader into the Safari level HTML editor.
 * It loads the standalone level.js interface layer.
 */
(function (window, document) {
  'use strict';

  var VERSION = '1.0.0';
  var SCRIPT_ID = 'rf-level-module';
  var SRC = 'https://cdn.jsdelivr.net/gh/RedLine142/redfox-task-engine@1b50c7e3dd5bbf7167a97e3ae44701fea6a03354/level.js?v=' + VERSION;

  if (window.RedFoxLevel && window.RedFoxLevel.version === VERSION) {
    if (typeof window.RedFoxLevel.refresh === 'function') window.RedFoxLevel.refresh();
    return;
  }

  if (document.getElementById(SCRIPT_ID)) return;

  var script = document.createElement('script');
  script.id = SCRIPT_ID;
  script.src = SRC;
  script.async = false;
  script.onload = function () {
    if (window.console && console.info) console.info('[RED FOX] Level interface loaded ' + VERSION);
  };
  script.onerror = function () {
    if (window.console && console.error) console.error('[RED FOX] Failed to load level.js: ' + SRC);
  };
  (document.head || document.documentElement).appendChild(script);
})(window, document);
