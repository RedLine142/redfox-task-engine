/* RED FOX — NEW YEAR ADVENT CALENDAR
 * Calendar overlay for the Safari game page.
 * Unlocks are calculated from the game's own remaining-time display (#time_left).
 * Keeps the original RED FOX time panel directly below the calendar.
 */
(function (window, document) {
  'use strict';

  var CONFIG = {
    GAME_DURATION_MS: 126 * 60 * 60 * 1000,
    INTERVAL_MS: 2 * 60 * 60 * 1000,
    OPEN_AFTER_HOURS: [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40, 42, 44, 46, 48, 50, 52, 54, 56, 58, 60],
    IMAGE_URL: 'https://kemerovo.redfoxkrsk.ru/static/up/images/snow.png',
    OPEN_IMAGE_URL: 'https://kemerovo.redfoxkrsk.ru/static/up/images/oko.png',
    LINKS: {
      1: '/play/safari/9115',
      2: '/play/safari/9116',
      3: '/play/safari/9117',
      4: '/play/safari/9118',
      5: '/play/safari/9119',
      6: '/play/safari/9120',
      7: '/play/safari/9121',
      8: '/play/safari/9122',
      9: '/play/safari/9123',
      10: '/play/safari/9124',
      11: '/play/safari/9125',
      12: '/play/safari/9126',
      13: '/play/safari/9127',
      14: '/play/safari/9128',
      15: '/play/safari/9129',
      16: '/play/safari/9130',
      17: '/play/safari/9131',
      18: '/play/safari/9132',
      19: '/play/safari/9133',
      20: '/play/safari/9134',
      21: '/play/safari/9135',
      22: '/play/safari/9136',
      23: '/play/safari/9137',
      24: '/play/safari/9138',
      25: '/play/safari/9139',
      26: '/play/safari/9140',
      27: '/play/safari/9141',
      28: '/play/safari/9142',
      29: '/play/safari/9143',
      30: '/play/safari/9144',
      31: '/play/safari/9145'
    }
  };

  var PATH_RE = /^\/play\/safari\/?$/i;
  var ROOT_ID = 'rf-advent-calendar';
  var STYLE_ID = 'rf-advent-calendar-style';
  var cells = [];
  var timePanel = null;
  var progressByPath = Object.create(null);
  var taskProgressValues = [];
  var tooltip = null;
  var globalProgress = null;
  var snowLayer = null;
  var lastTouchedDay = 0;
  var lastTouchAt = 0;
  var timeProgress = null;

  function isTargetPage() {
    return PATH_RE.test((window.location && window.location.pathname) || '');
  }

  function addStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var css = [
      'html.rfac-page,body.rfac-page{min-height:100%;background:#071526!important;}',
      'body.rfac-page{overflow-x:hidden;color:#f8e8c6;}',
      'body.rfac-page .container{width:100%!important;max-width:none!important;box-sizing:border-box;padding:12px!important;margin:0 auto!important;}',
      'body.rfac-page .container>.team_name,body.rfac-page .container>h1,body.rfac-page .container .item,body.rfac-page .container .locations{display:none!important;}',
      'body.rfac-page .time{display:block!important;position:relative!important;inset:auto!important;float:none!important;width:min(100%,760px)!important;margin:12px auto 24px!important;padding:10px 14px!important;box-sizing:border-box!important;border:1px solid rgba(255,199,91,.35)!important;border-radius:10px!important;background:rgba(17,35,54,.96)!important;color:#ffe8b0!important;text-align:center!important;z-index:1;}',
      '#'+ROOT_ID+'{width:min(100%,760px);margin:0 auto;position:relative;color:#fff4d8;font-family:Georgia,"Times New Roman",serif;}',
      '#'+ROOT_ID+' *{box-sizing:border-box;}',
      '#'+ROOT_ID+' .rfac-stage{position:relative;width:100%;overflow:hidden;border-radius:12px;box-shadow:0 18px 55px rgba(0,0,0,.55),0 0 35px rgba(255,176,46,.13);background:#10233a;}',
      '#'+ROOT_ID+' .rfac-art{display:block;width:100%;height:auto;user-select:none;-webkit-user-drag:none;}',
      '#'+ROOT_ID+' .rfac-cell{position:absolute;display:flex;align-items:flex-end;justify-content:center;padding:0;border:0;background:transparent;color:#fff;cursor:pointer;z-index:2;border-radius:12%;-webkit-tap-highlight-color:transparent;}',
      '#'+ROOT_ID+' .rfac-cell{transition:filter .18s ease,transform .18s ease;}',
      '#'+ROOT_ID+' .rfac-cell:hover:before,#'+ROOT_ID+' .rfac-cell:focus-visible:before{border-color:rgba(255,224,132,.98);background:rgba(255,190,55,.16);box-shadow:inset 0 0 18px rgba(255,194,65,.28),0 0 20px rgba(255,190,65,.72);}',
      '#'+ROOT_ID+' .rfac-cell.is-near-open:before{border-color:rgba(255,204,91,.9);background:rgba(255,178,42,.13);box-shadow:inset 0 0 14px rgba(255,188,54,.22),0 0 14px rgba(255,177,49,.55);animation:rfac-near-pulse 1.8s ease-in-out infinite;}',
      '@keyframes rfac-near-pulse{0%,100%{opacity:.55;filter:brightness(1);}50%{opacity:1;filter:brightness(1.45);}}',
      '#'+ROOT_ID+' .rfac-cell:active{transform:scale(.97);filter:brightness(1.25);}',
      '#'+ROOT_ID+' .rfac-cell:focus-visible{outline:2px solid #fff2a6;outline-offset:2px;}',
      '#'+ROOT_ID+' .rfac-cell.is-open:hover .rfac-open-art,#'+ROOT_ID+' .rfac-cell.is-open:focus-visible .rfac-open-art{filter:brightness(1.16) drop-shadow(0 0 8px rgba(255,204,89,.9));}',
      '#'+ROOT_ID+' .rfac-cell:before{content:"";position:absolute;inset:2% 2% 5%;border-radius:13%;border:2px solid transparent;transition:border-color .2s,box-shadow .2s,background .2s;}',
      '#'+ROOT_ID+' .rfac-cell.is-locked:before{background:rgba(5,12,22,.05);}',
      '#'+ROOT_ID+' .rfac-cell.is-open:before{border-color:rgba(255,205,91,.9);background:rgba(255,176,40,.09);box-shadow:inset 0 0 20px rgba(255,188,54,.22),0 0 17px rgba(255,177,49,.55);}',
      '#'+ROOT_ID+' .rfac-open-art{display:none;position:absolute;inset:0;width:100%;height:100%;object-fit:fill;pointer-events:none;z-index:3;}',
      '#'+ROOT_ID+' .rfac-cell.is-open:before{display:none;}',
      '#'+ROOT_ID+' .rfac-cell.is-open .rfac-open-art{display:block;}',
      '#'+ROOT_ID+' .rfac-cell.is-open .rfac-timer{display:none;}',
      '#'+ROOT_ID+' .rfac-number{display:none;position:absolute;z-index:5;top:3%;left:50%;transform:translateX(-50%);min-width:17px;height:17px;padding:0 4px;border:1px solid rgba(255,232,169,.95);border-radius:50%;background:rgba(31,16,5,.88);color:#fff0bd;font:800 10px/15px Arial,sans-serif;text-align:center;text-shadow:0 1px 2px #000;box-shadow:0 0 9px rgba(255,190,67,.7);pointer-events:none;}',
      '#'+ROOT_ID+' .rfac-cell.is-open .rfac-number{display:block;}',
      '#'+ROOT_ID+' .rfac-tooltip{position:fixed;z-index:100000;display:none;width:min(270px,calc(100vw - 24px));padding:12px 14px;border:1px solid rgba(255,211,119,.72);border-radius:9px;background:rgba(13,23,34,.97);color:#fff0c8;box-shadow:0 12px 32px rgba(0,0,0,.58),0 0 18px rgba(255,183,58,.16);font:12px/1.45 Arial,sans-serif;pointer-events:none;}',
      '#'+ROOT_ID+' .rfac-tooltip.is-visible{display:block;}',
      '#'+ROOT_ID+' .rfac-tooltip-title{margin:0 0 7px;color:#ffe4a0;font-size:13px;font-weight:800;}',
      '#'+ROOT_ID+' .rfac-tooltip-count{margin:0 0 7px;color:#e8e1d3;font-variant-numeric:tabular-nums;}',
      '#'+ROOT_ID+' .rfac-tooltip-track{height:7px;overflow:hidden;border:1px solid rgba(255,255,255,.12);border-radius:20px;background:#080e15;}',
      '#'+ROOT_ID+' .rfac-tooltip-fill{height:100%;width:0;border-radius:inherit;background:linear-gradient(90deg,#9a5a13,#ffd36c);box-shadow:0 0 10px rgba(255,190,67,.45);}',
      '#'+ROOT_ID+' .rfac-tooltip-empty{color:#c6b99f;font-size:11px;}',
      '#'+ROOT_ID+' .rfac-timer{position:relative;display:block;max-width:94%;margin:0 0 5%;padding:2px 5px;border:1px solid rgba(255,222,145,.7);border-radius:5px;background:rgba(20,10,3,.84);color:#ffe7a2;font:700 clamp(7px,1.35vw,11px)/1.2 Arial,sans-serif;letter-spacing:.02em;text-shadow:0 1px 2px #000;white-space:nowrap;box-shadow:0 1px 5px rgba(0,0,0,.5);}',
      '#'+ROOT_ID+' .rfac-cell.is-open .rfac-timer{background:rgba(116,48,5,.9);color:#fff3c1;border-color:#ffd36c;}',
      '#'+ROOT_ID+' .rfac-cell.is-pending{cursor:default;}',
      '#'+ROOT_ID+' .rfac-cell.rfac-day31{left:39%!important;width:22%!important;}',
      '#'+ROOT_ID+' .rfac-status{margin:12px auto 0;padding:11px 14px;max-width:620px;border:1px solid rgba(255,199,91,.35);border-radius:10px;background:linear-gradient(135deg,rgba(17,35,54,.96),rgba(53,26,13,.94));text-align:center;color:#ffe8b0;font:600 13px/1.5 Arial,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.25);}',
      'body.rfac-page .rfac-global-progress{width:100%;max-width:760px;margin:12px auto 20px;padding:13px 15px;border:1px solid rgba(255,199,91,.35);border-radius:11px;background:linear-gradient(135deg,rgba(17,35,54,.97),rgba(42,25,17,.96));color:#ffe8b0;font:12px/1.45 Arial,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.24);}',
      'body.rfac-page .rfac-global-head{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:9px;font-weight:700;}',
      'body.rfac-page .rfac-global-track{height:9px;border-radius:20px;overflow:hidden;background:rgba(255,255,255,.13);border:1px solid rgba(255,255,255,.12);}',
      'body.rfac-page .rfac-global-fill{height:100%;width:0;border-radius:inherit;background:linear-gradient(90deg,#9a5a13,#ffd36c);box-shadow:0 0 12px rgba(255,190,67,.48);transition:width .35s ease;}',
      '.rfac-snow-layer{position:fixed;inset:0;z-index:0;overflow:hidden;pointer-events:none;contain:strict;}',
      '.rfac-snowflake{position:absolute;top:-12px;color:rgba(255,255,255,.75);text-shadow:0 0 7px rgba(210,230,255,.55);font:12px/1 Arial,sans-serif;animation:rfac-snow-fall linear infinite;will-change:transform;}',
      '@keyframes rfac-snow-fall{to{transform:translate3d(35px,110vh,0) rotate(240deg);}}',
      '#'+ROOT_ID+' .rfac-toast{position:fixed;z-index:99999;left:50%;bottom:22px;transform:translate(-50%,18px);width:min(92vw,420px);padding:13px 16px;border:1px solid rgba(255,211,119,.7);border-radius:10px;background:rgba(20,20,23,.96);color:#fff0c8;text-align:center;font:600 14px/1.45 Arial,sans-serif;box-shadow:0 10px 35px rgba(0,0,0,.5);opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;}',
      '#'+ROOT_ID+' .rfac-toast.is-visible{opacity:1;transform:translate(-50%,0);}',
      '@media(max-width:520px){body.rfac-page .container{padding:5px!important;}body.rfac-page .time{margin:8px auto 10px!important;padding:8px!important;font-size:13px;}#'+ROOT_ID+'{width:100%;}#'+ROOT_ID+' .rfac-stage{border-radius:5px;}#'+ROOT_ID+' .rfac-timer{padding:1px 2px;margin-bottom:4%;font-size:clamp(6px,1.65vw,8px);border-radius:3px;}#'+ROOT_ID+' .rfac-cell:before{border-width:1px;}#'+ROOT_ID+' .rfac-number{min-width:15px;height:15px;font-size:9px;line-height:13px;}#'+ROOT_ID+' .rfac-status{margin:8px 4px 0;padding:9px;font-size:11px;}#'+ROOT_ID+' .rfac-global-progress{margin:8px auto 14px;padding:10px 11px;}#'+ROOT_ID+' .rfac-tooltip{width:min(250px,calc(100vw - 20px));font-size:12px;}}',
      '@media(prefers-reduced-motion:reduce){#'+ROOT_ID+' *,#'+ROOT_ID+' *:before,.rfac-snowflake{transition:none!important;animation:none!important;}}',
      '@media(hover:none){#'+ROOT_ID+' .rfac-cell:hover:before{border-color:transparent;background:transparent;box-shadow:none;}#'+ROOT_ID+' .rfac-cell:active:before{border-color:rgba(255,224,132,.98);background:rgba(255,190,55,.16);box-shadow:inset 0 0 18px rgba(255,194,65,.28),0 0 20px rgba(255,190,65,.72);}}'
    ].join('');
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = css;
    (document.head || document.documentElement).appendChild(style);
  }

  function addProgressStyles() {
    if (document.getElementById('rfac-progress-style')) return;
    var style = document.createElement('style');
    style.id = 'rfac-progress-style';
    style.textContent =
      'body.rfac-page .rfac-global-progress{width:100%;max-width:760px;margin:14px auto 24px;padding:16px 18px;border:1px solid rgba(255,199,91,.42);border-radius:13px;background:radial-gradient(ellipse at 8% 0%,rgba(160,105,38,.19),transparent 48%),linear-gradient(135deg,rgba(17,35,54,.98),rgba(42,25,17,.98));color:#ffe8b0;font:12px/1.45 Arial,sans-serif;box-shadow:0 12px 30px rgba(0,0,0,.28),inset 0 1px rgba(255,255,255,.05);}' +
      'body.rfac-page .rfac-global-head{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:9px;}' +
      'body.rfac-page .rfac-global-kicker{color:rgba(235,214,177,.7);font-size:10px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;}' +
      'body.rfac-page .rfac-global-percent{color:#ffe2a1;font-size:21px;font-weight:800;font-variant-numeric:tabular-nums;text-shadow:0 0 12px rgba(255,191,79,.25);}' +
      'body.rfac-page .rfac-global-track{height:11px;padding:2px;border-radius:20px;overflow:hidden;background:rgba(0,0,0,.35);border:1px solid rgba(255,220,157,.19);box-shadow:inset 0 2px 4px rgba(0,0,0,.35);}' +
      'body.rfac-page .rfac-global-fill{height:100%;width:0;border-radius:20px;background:linear-gradient(90deg,#98601e,#d69b43 58%,#ffe29a);box-shadow:0 0 13px rgba(255,190,67,.48);transition:width .45s ease;}' +
      '#'+ROOT_ID+' .rfac-time-track{display:flex;align-items:stretch;height:30px;padding:3px;gap:0;border:3px solid rgba(239,231,211,.88);border-radius:5px;overflow:hidden;background:#11151b;box-shadow:0 0 0 1px rgba(0,0,0,.8),0 0 13px rgba(255,173,60,.13),inset 0 1px 5px rgba(0,0,0,.8);}' +
      '#'+ROOT_ID+' .rfac-time-elapsed,#'+ROOT_ID+' .rfac-time-remaining{display:flex;align-items:center;justify-content:center;min-width:0;overflow:hidden;white-space:nowrap;transition:width .5s ease;}' +
      '#'+ROOT_ID+' .rfac-time-elapsed{background:linear-gradient(180deg,#f8c64f,#d98c12);color:#241707;font:bold 13px/1 Arial,sans-serif;text-shadow:0 1px rgba(255,255,255,.25);}' +
      '#'+ROOT_ID+' .rfac-time-remaining{background:repeating-linear-gradient(115deg,rgba(255,103,34,.95) 0 3px,rgba(54,24,17,.95) 3px 11px);color:#ff6b2e;font:bold 18px/1 Arial,sans-serif;text-shadow:0 0 7px rgba(255,92,28,.5);}' +
      'body.rfac-page .rfac-global-foot,#'+ROOT_ID+' .rfac-time-caption{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:9px;color:rgba(235,220,190,.66);font-size:10px;}' +
      'body.rfac-page .rfac-global-count{color:#ffe6b4;font-size:12px;font-weight:700;font-variant-numeric:tabular-nums;}' +
      'body.rfac-page .time{width:min(100%,760px)!important;margin:12px auto 10px!important;padding:13px 16px!important;border:1px solid rgba(255,199,91,.42)!important;border-radius:12px!important;background:linear-gradient(135deg,rgba(17,35,54,.98),rgba(42,25,17,.97))!important;color:#ffe8b0!important;box-shadow:0 10px 28px rgba(0,0,0,.28)!important;text-align:left!important;}' +
      'body.rfac-page .time .wrapper{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;}' +
      'body.rfac-page .time .level_time,body.rfac-page .time .timer{color:#ffe8b0!important;font:600 14px/1.4 Arial,sans-serif!important;}' +
      'body.rfac-page .rfac-time-progress{display:block;width:100%;clear:both;margin-top:12px;padding-top:10px;border-top:1px solid rgba(255,214,140,.16);}' +
      'body.rfac-page .rfac-time-head{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:7px;color:#d7c7a6;font:700 10px/1.3 Arial,sans-serif;letter-spacing:.11em;text-transform:uppercase;}' +
      'body.rfac-page .rfac-time-percent{color:#ffe1a0;font-size:11px;letter-spacing:.03em;}' +
      '#'+ROOT_ID+' .rfac-time-track-wrap{position:relative;display:grid;grid-template-columns:minmax(115px,170px) minmax(0,1fr) minmax(100px,125px);align-items:center;gap:12px;}' +
      '#'+ROOT_ID+' .rfac-time-side{color:rgba(241,226,197,.8);font:800 9px/1.3 Arial,sans-serif;letter-spacing:.1em;text-transform:uppercase;}' +
      '#'+ROOT_ID+' .rfac-time-side.right{text-align:right;letter-spacing:.02em;}' +
      '@media(max-width:520px){#'+ROOT_ID+' .rfac-time-track-wrap{grid-template-columns:1fr;gap:6px;}#'+ROOT_ID+' .rfac-time-side.right{text-align:left;}#'+ROOT_ID+' .rfac-time-track{height:26px;}#'+ROOT_ID+' .rfac-time-remaining{font-size:15px;}#'+ROOT_ID+' .rfac-time-elapsed{font-size:11px;}}' +
      'body.rfac-page .rfac-time-caption{margin-top:7px;}' +
      '@media(max-width:520px){body.rfac-page .time{padding:10px 11px!important;}body.rfac-page .time .level_time,body.rfac-page .time .timer{font-size:12px!important;}#'+ROOT_ID+' .rfac-global-progress{margin:10px auto 18px;padding:12px 13px;}#'+ROOT_ID+' .rfac-global-percent{font-size:18px;}#'+ROOT_ID+' .rfac-global-track,#'+ROOT_ID+' .rfac-time-track{height:9px;}#'+ROOT_ID+' .rfac-global-foot,#'+ROOT_ID+' .rfac-time-caption{font-size:9px;}}';
    (document.head || document.documentElement).appendChild(style);
  }

  function createTimeProgress() {
    if (!timePanel || timeProgress) return;
    timeProgress = document.createElement('div');
    timeProgress.className = 'rfac-time-progress';
    var head = document.createElement('div');
    head.className = 'rfac-time-head';
    var title = document.createElement('span');
    title.textContent = 'ОСТАЛОСЬ ВРЕМЕНИ ИГРЫ';
    var percent = document.createElement('span');
    percent.className = 'rfac-time-percent';
    percent.textContent = '—';
    head.appendChild(title);
    head.appendChild(percent);
    var trackWrap = document.createElement('div');
    trackWrap.className = 'rfac-time-track-wrap';
    var leftLabel = document.createElement('span');
    leftLabel.className = 'rfac-time-side left';
    leftLabel.textContent = 'ОСТАЛОСЬ ВРЕМЕНИ ИГРЫ';
    var track = document.createElement('div');
    track.className = 'rfac-time-track';
    var elapsedFill = document.createElement('div');
    elapsedFill.className = 'rfac-time-elapsed';
    elapsedFill.textContent = '—';
    var remainingFill = document.createElement('div');
    remainingFill.className = 'rfac-time-remaining';
    remainingFill.textContent = '—';
    track.appendChild(elapsedFill);
    track.appendChild(remainingFill);
    var rightLabel = document.createElement('span');
    rightLabel.className = 'rfac-time-side right';
    rightLabel.textContent = '— ОСТАЛОСЬ';
    trackWrap.appendChild(leftLabel);
    trackWrap.appendChild(track);
    trackWrap.appendChild(rightLabel);
    timeProgress.appendChild(head);
    timeProgress.appendChild(trackWrap);
    var wrapper = timePanel.querySelector('.wrapper');
    if (wrapper && wrapper.parentNode) wrapper.parentNode.insertBefore(timeProgress, wrapper.nextSibling);
    else timePanel.appendChild(timeProgress);
  }

  function updateTimeProgress() {
    if (!timeProgress) return;
    var remaining = parseRemainingTime();
    var percentNode = timeProgress.querySelector('.rfac-time-percent');
    var elapsedFill = timeProgress.querySelector('.rfac-time-elapsed');
    var remainingFill = timeProgress.querySelector('.rfac-time-remaining');
    var rightLabel = timeProgress.querySelector('.rfac-time-side.right');
    if (remaining === null) {
      percentNode.textContent = 'ожидание таймера';
      elapsedFill.style.width = '0%';
      remainingFill.style.width = '100%';
      elapsedFill.textContent = '—';
      remainingFill.textContent = '—';
      rightLabel.textContent = 'ОЖИДАНИЕ';
      return;
    }
    var ratio = Math.max(0, Math.min(1, remaining / CONFIG.GAME_DURATION_MS));
    var remainingPercent = Math.round(ratio * 100);
    var elapsedPercent = 100 - remainingPercent;
    percentNode.textContent = remainingPercent + '% осталось';
    elapsedFill.style.width = elapsedPercent + '%';
    remainingFill.style.width = remainingPercent + '%';
    elapsedFill.textContent = elapsedPercent >= 12 ? elapsedPercent + '%' : '';
    remainingFill.textContent = remainingPercent >= 12 ? remainingPercent + '%' : '';
    rightLabel.textContent = remainingPercent + '% ОСТАЛОСЬ';
  }

  function parseRemainingTime() {
    var node = document.getElementById('time_left');
    if (!node) return null;
    var value = (node.textContent || '').replace(/\s+/g, ' ').trim();
    if (!value) return null;

    // Engine format: "11 д. 19:45:11" (days are optional).
    var match = value.match(/(?:(\d+)\s*д\.?\s*)?(\d{1,2}):([0-5]?\d):([0-5]?\d)/i);
    if (!match) return null;

    var days = Number(match[1] || 0);
    var hours = Number(match[2]);
    var minutes = Number(match[3]);
    var seconds = Number(match[4]);
    if (hours > 23 || minutes > 59 || seconds > 59) return null;

    return (((days * 24 + hours) * 60 + minutes) * 60 + seconds) * 1000;
  }

  function getElapsedTime() {
    var remaining = parseRemainingTime();
    if (remaining === null) return null;
    return Math.max(0, CONFIG.GAME_DURATION_MS - remaining);
  }

  function pad(value) {
    return value < 10 ? '0' + value : String(value);
  }

  function unlockTimeForDay(day) {
    var hours = CONFIG.OPEN_AFTER_HOURS[day - 1];
    return typeof hours === 'number' ? hours * 60 * 60 * 1000 : null;
  }

  function formatRemaining(ms) {
    if (ms <= 0) return 'ОТКРЫТО';
    var total = Math.ceil(ms / 1000);
    var days = Math.floor(total / 86400);
    var hours = Math.floor((total % 86400) / 3600);
    var mins = Math.floor((total % 3600) / 60);
    var secs = total % 60;
    if (days > 0) return days + 'д ' + pad(hours) + ':' + pad(mins) + ':' + pad(secs);
    return pad(hours) + ':' + pad(mins) + ':' + pad(secs);
  }

  function buildProgressIndex() {
    progressByPath = Object.create(null);
    taskProgressValues = [];
    var items = document.querySelectorAll('.item a[href]');
    Array.prototype.forEach.call(items, function (link) {
      var path;
      try { path = new URL(link.href, window.location.href).pathname.replace(/\/+$/, ''); }
      catch (e) { return; }
      var titleNode = link.querySelector('strong');
      var countNode = link.querySelector('div:not(.progress)');
      var bar = link.querySelector('.progress-bar');
      var widthText = bar ? (bar.style.width || '') : '';
      var percent = parseFloat(widthText);
      if (!isFinite(percent) && bar) {
        var computed = window.getComputedStyle(bar).width;
        var track = bar.parentElement ? window.getComputedStyle(bar.parentElement).width : '';
        percent = parseFloat(track) > 0 ? (parseFloat(computed) / parseFloat(track)) * 100 : 0;
      }
      var taskPercent = Math.max(0, Math.min(100, isFinite(percent) ? percent : 0));
      taskProgressValues.push(taskPercent);
      progressByPath[path] = {
        title: titleNode ? titleNode.textContent.trim() : ('Уровень ' + path.split('/').pop()),
        count: countNode ? countNode.textContent.replace(/\s+/g, ' ').trim() : '',
        percent: taskPercent
      };
    });
  }

  function progressForDay(day) {
    var href = CONFIG.LINKS[day];
    if (!href) return null;
    var path;
    try { path = new URL(href, window.location.origin).pathname.replace(/\/+$/, ''); }
    catch (e) { return null; }
    return progressByPath[path] || null;
  }

  function hideTooltip() {
    if (tooltip) tooltip.classList.remove('is-visible');
  }

  function showProgressTooltip(day, button) {
    if (!tooltip || !button) return;
    var info = progressForDay(day);
    tooltip.textContent = '';
    if (!info) {
      var empty = document.createElement('div');
      empty.className = 'rfac-tooltip-empty';
      empty.textContent = 'Данные о прогрессе этого уровня не найдены.';
      tooltip.appendChild(empty);
    } else {
      var title = document.createElement('div');
      title.className = 'rfac-tooltip-title';
      title.textContent = info.title;
      tooltip.appendChild(title);

      if (info.count) {
        var count = document.createElement('div');
        count.className = 'rfac-tooltip-count';
        count.textContent = info.count;
        tooltip.appendChild(count);
      }

      var track = document.createElement('div');
      track.className = 'rfac-tooltip-track';
      var fill = document.createElement('div');
      fill.className = 'rfac-tooltip-fill';
      fill.style.width = info.percent + '%';
      track.appendChild(fill);
      tooltip.appendChild(track);

      var percentLabel = document.createElement('div');
      percentLabel.className = 'rfac-tooltip-count';
      percentLabel.style.marginTop = '5px';
      percentLabel.textContent = Math.round(info.percent) + '% выполнено';
      tooltip.appendChild(percentLabel);
    }

    tooltip.classList.add('is-visible');
    var rect = button.getBoundingClientRect();
    var tipRect = tooltip.getBoundingClientRect();
    var left = rect.left + rect.width / 2 - tipRect.width / 2;
    left = Math.max(12, Math.min(window.innerWidth - tipRect.width - 12, left));
    var top = rect.top - tipRect.height - 10;
    if (top < 8) top = Math.min(window.innerHeight - tipRect.height - 8, rect.bottom + 10);
    tooltip.style.left = left + 'px';
    tooltip.style.top = Math.max(8, top) + 'px';
  }

  function createSnow() {
    if (snowLayer || window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    snowLayer = document.createElement('div');
    snowLayer.className = 'rfac-snow-layer';
    snowLayer.setAttribute('aria-hidden', 'true');
    var count = window.matchMedia && window.matchMedia('(max-width: 520px)').matches ? 10 : 18;
    for (var i = 0; i < count; i++) {
      var flake = document.createElement('span');
      flake.className = 'rfac-snowflake';
      flake.textContent = i % 3 === 0 ? '✧' : '❄';
      flake.style.left = ((i * 47 + 13) % 100) + '%';
      flake.style.opacity = String(0.25 + (i % 5) * 0.12);
      flake.style.fontSize = (7 + (i % 4) * 3) + 'px';
      flake.style.animationDuration = (13 + (i % 8) * 2) + 's';
      flake.style.animationDelay = (-((i * 3) % 19)) + 's';
      snowLayer.appendChild(flake);
    }
    document.body.appendChild(snowLayer);
  }

  function updateGlobalProgress(elapsed) {
    if (!globalProgress) return;
    var opened = 0;
    if (elapsed !== null) {
      opened = Math.max(0, Math.min(31, Math.floor(elapsed / CONFIG.INTERVAL_MS) + 1));
      if (elapsed >= 30 * CONFIG.INTERVAL_MS) opened = 31;
    }
    var totalTaskProgress = taskProgressValues.reduce(function (sum, value) { return sum + value; }, 0);
    // Calendar percentage is the combined progress of all 31 tasks; tasks without progress count as 0.
    var percent = Math.max(0, Math.min(100, totalTaskProgress / 31));
    var fill = globalProgress.querySelector('.rfac-global-fill');
    var label = globalProgress.querySelector('.rfac-global-percent');
    var openLabel = globalProgress.querySelector('.rfac-global-open-label');
    if (openLabel) openLabel.textContent = opened + ' из 31 окошек открыто';
    if (fill) fill.style.width = percent + '%';
    if (label) label.textContent = Math.round(percent) + '%';
  }

  function showToast(message) {
    var toast = document.querySelector('#' + ROOT_ID + ' .rfac-toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 3200);
  }

  function onCellClick(day) {
    var elapsed = getElapsedTime();
    if (elapsed === null) {
      showToast('Не удалось прочитать таймер игры. Обновите страницу.');
      return;
    }
    var opensAfter = unlockTimeForDay(day);
    if (opensAfter === null) {
      showToast('Для этого окошка не задано время открытия.');
      return;
    }
    if (elapsed < opensAfter) {
      showToast('Окошко №' + day + ' откроется через ' + formatRemaining(opensAfter - elapsed) + '.');
      return;
    }
    var href = CONFIG.LINKS[day];
    if (!href) {
      showToast('Окошко открыто! Игровой уровень для этого дня пока не подключён.');
      return;
    }
    window.location.href = href;
  }

  function positionsForDay(day) {
    var row = Math.floor((day - 1) / 5);
    var col = (day - 1) % 5;
    if (day === 31) {
      return { left: 39, top: 85.9, width: 22, height: 8.2 };
    }
    return {
      left: [5.9, 24.7, 43.5, 62.3, 81.1][col],
      top: [32.0, 40.9, 49.8, 58.7, 67.6, 76.5][row],
      width: 17.9,
      height: 8.25
    };
  }

  function createCalendar() {
    if (document.getElementById(ROOT_ID)) return;
    var container = document.querySelector('.container');
    if (!container) return;

    timePanel = document.querySelector('.time');

    var root = document.createElement('section');
    root.id = ROOT_ID;
    root.setAttribute('aria-label', 'Новогодний адвент-календарь RED FOX');

    var stage = document.createElement('div');
    stage.className = 'rfac-stage';

    var art = document.createElement('img');
    art.className = 'rfac-art';
    art.src = CONFIG.IMAGE_URL;
    art.alt = 'Новогодний адвент-календарь RED FOX — 31 день до Нового года';
    art.draggable = false;
    stage.appendChild(art);

    for (var day = 1; day <= 31; day++) {
      var pos = positionsForDay(day);
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'rfac-cell' + (day === 31 ? ' rfac-day31' : '');
      button.style.left = pos.left + '%';
      button.style.top = pos.top + '%';
      button.style.width = pos.width + '%';
      button.style.height = pos.height + '%';
      button.setAttribute('aria-label', 'День ' + day);
      button.setAttribute('data-day', String(day));

      var openArt = document.createElement('img');
      openArt.className = 'rfac-open-art';
      openArt.src = CONFIG.OPEN_IMAGE_URL;
      openArt.alt = '';
      openArt.setAttribute('aria-hidden', 'true');
      openArt.draggable = false;
      button.appendChild(openArt);

      var number = document.createElement('span');
      number.className = 'rfac-number';
      number.textContent = String(day);
      number.setAttribute('aria-hidden', 'true');
      button.appendChild(number);

      var timer = document.createElement('span');
      timer.className = 'rfac-timer';
      timer.textContent = '...';
      button.appendChild(timer);
      button.addEventListener('mouseenter', (function (number, target) {
        return function () { showProgressTooltip(number, target); };
      })(day, button));
      button.addEventListener('mouseleave', hideTooltip);
      button.addEventListener('focus', (function (number, target) {
        return function () { showProgressTooltip(number, target); };
      })(day, button));
      button.addEventListener('blur', hideTooltip);
      button.addEventListener('click', (function (number, target) {
        return function () {
          var touchMode = window.matchMedia && window.matchMedia('(hover: none)').matches;
          if (touchMode) {
            var now = Date.now();
            if (lastTouchedDay !== number || now - lastTouchAt > 2500) {
              lastTouchedDay = number;
              lastTouchAt = now;
              showProgressTooltip(number, target);
              return;
            }
            hideTooltip();
            lastTouchedDay = 0;
          }
          onCellClick(number);
        };
      })(day, button));

      stage.appendChild(button);
      cells.push({ day: day, button: button, timer: timer, openArt: openArt, number: number });
    }

    var status = document.createElement('div');
    status.className = 'rfac-status';
    status.textContent = 'RED FOX · НОВОГОДНИЙ АДВЕНТ-КАЛЕНДАРЬ. Каждое следующее окошко открывается через 2 часа после начала игры. Отсчёт синхронизирован с таймером RED FOX.';

    var toast = document.createElement('div');
    toast.className = 'rfac-toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');

    tooltip = document.createElement('div');
    tooltip.className = 'rfac-tooltip';
    tooltip.setAttribute('role', 'status');
    root.appendChild(stage);
    root.appendChild(status);
    root.appendChild(toast);
    root.appendChild(tooltip);
    container.insertBefore(root, container.firstChild);

    // Keep the engine's original clock and countdown immediately below the calendar.
    if (timePanel && timePanel.parentNode) {
      root.parentNode.insertBefore(timePanel, root.nextSibling);
    }

    createTimeProgress();
    addProgressStyles();

    globalProgress = document.createElement('section');
    globalProgress.className = 'rfac-global-progress';
    var globalHead = document.createElement('div'); globalHead.className = 'rfac-global-head';
    var kicker = document.createElement('span'); kicker.className = 'rfac-global-kicker'; kicker.textContent = 'RED FOX · ADVENT CALENDAR';
    var percent = document.createElement('span'); percent.className = 'rfac-global-percent'; percent.textContent = '0%';
    globalHead.appendChild(kicker); globalHead.appendChild(percent);
    var titleRow = document.createElement('div'); titleRow.className = 'rfac-global-head';
    var title = document.createElement('strong'); title.textContent = 'ПРОГРЕСС КАЛЕНДАРЯ'; title.style.fontSize = '14px'; title.style.letterSpacing = '.04em';
    titleRow.appendChild(title);
    var track = document.createElement('div'); track.className = 'rfac-global-track';
    var fill = document.createElement('div'); fill.className = 'rfac-global-fill'; track.appendChild(fill);
    var foot = document.createElement('div'); foot.className = 'rfac-global-foot';
    var opened = document.createElement('span'); opened.className = 'rfac-global-open-label'; opened.textContent = '0 из 31 окошек открыто';
    var footer = document.createElement('span'); footer.textContent = 'НОВОГОДНЯЯ ИГРА';
    foot.appendChild(opened); foot.appendChild(footer);
    globalProgress.appendChild(globalHead); globalProgress.appendChild(titleRow); globalProgress.appendChild(track); globalProgress.appendChild(foot);
    if (timePanel && timePanel.parentNode) {
      timePanel.parentNode.insertBefore(globalProgress, timePanel.nextSibling);
    } else {
      root.parentNode.insertBefore(globalProgress, root.nextSibling);
    }
  }

  function renderAll() {
    if (!cells.length) return;
    var elapsed = getElapsedTime();

    cells.forEach(function (cell) {
      cell.button.classList.remove('is-open', 'is-locked', 'is-pending', 'is-near-open');
      if (elapsed === null) {
        cell.button.classList.add('is-pending');
        cell.timer.textContent = 'ТАЙМЕР...';
        cell.button.setAttribute('aria-label', 'День ' + cell.day + ': ожидание таймера игры');
        return;
      }

      var opensAfter = unlockTimeForDay(cell.day);
      if (opensAfter === null) {
        cell.button.classList.add('is-pending');
        cell.timer.textContent = 'НЕТ ТАЙМИНГА';
        return;
      }
      var remaining = opensAfter - elapsed;
      if (remaining <= 0) {
        cell.button.classList.add('is-open');
        cell.timer.textContent = 'ОТКРЫТО';
        cell.button.setAttribute('aria-label', 'День ' + cell.day + ': открыто');
      } else {
        cell.button.classList.add('is-locked');
        if (remaining <= 5 * 60 * 1000) cell.button.classList.add('is-near-open');
        cell.timer.textContent = formatRemaining(remaining);
        cell.button.setAttribute('aria-label', 'День ' + cell.day + ': откроется через ' + formatRemaining(remaining));
      }
    });
    updateGlobalProgress(elapsed);
    updateTimeProgress();
  }

  function init() {
    if (!document.body || !isTargetPage() || document.getElementById(ROOT_ID)) return;
    addStyles();
    createSnow();
    document.documentElement.classList.add('rfac-page');
    document.body.classList.add('rfac-page');
    buildProgressIndex();
    createCalendar();
    renderAll();
    window.setInterval(renderAll, 1000);

    if (window.console && console.info) {
      console.info('[RED FOX] Advent Calendar initialized; using #time_left');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})(window, document);
