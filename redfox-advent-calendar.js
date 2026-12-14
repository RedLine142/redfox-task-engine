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
    IMAGE_URL: 'https://kemerovo.redfoxkrsk.ru/static/up/images/snow.png',
    OPEN_IMAGE_URL: 'https://kemerovo.redfoxkrsk.ru/static/up/images/oko.png',
    LINKS: {
      1: '/play/safari/9115',
      2: '/play/safari/9116',
      3: '/play/safari/9117',
      4: '/play/safari/9118'
    }
  };

  var PATH_RE = /^\/play\/safari\/?$/i;
  var ROOT_ID = 'rf-advent-calendar';
  var STYLE_ID = 'rf-advent-calendar-style';
  var cells = [];
  var timePanel = null;

  function isTargetPage() {
    return PATH_RE.test((window.location && window.location.pathname) || '');
  }

  function addStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var css = [
      'html.rfac-page,body.rfac-page{min-height:100%;background:#071526!important;}',
      'body.rfac-page{overflow-x:hidden;color:#f8e8c6;}',
      'body.rfac-page .container{width:100%!important;max-width:none!important;box-sizing:border-box;padding:12px!important;margin:0 auto!important;}',
      'body.rfac-page .container>.team_name,body.rfac-page .container>h1,body.rfac-page .container>.item,body.rfac-page .locations{display:none!important;}',
      'body.rfac-page .time{display:block!important;position:relative!important;inset:auto!important;float:none!important;width:min(100%,760px)!important;margin:12px auto 24px!important;padding:10px 14px!important;box-sizing:border-box!important;border:1px solid rgba(255,199,91,.35)!important;border-radius:10px!important;background:rgba(17,35,54,.96)!important;color:#ffe8b0!important;text-align:center!important;z-index:1;}',
      '#'+ROOT_ID+'{width:min(100%,760px);margin:0 auto;position:relative;color:#fff4d8;font-family:Georgia,"Times New Roman",serif;}',
      '#'+ROOT_ID+' *{box-sizing:border-box;}',
      '#'+ROOT_ID+' .rfac-stage{position:relative;width:100%;overflow:hidden;border-radius:12px;box-shadow:0 18px 55px rgba(0,0,0,.55),0 0 35px rgba(255,176,46,.13);background:#10233a;}',
      '#'+ROOT_ID+' .rfac-art{display:block;width:100%;height:auto;user-select:none;-webkit-user-drag:none;}',
      '#'+ROOT_ID+' .rfac-cell{position:absolute;display:flex;align-items:flex-end;justify-content:center;padding:0;border:0;background:transparent;color:#fff;cursor:pointer;z-index:2;border-radius:12%;-webkit-tap-highlight-color:transparent;}',
      '#'+ROOT_ID+' .rfac-cell:focus-visible{outline:3px solid #fff2a6;outline-offset:2px;}',
      '#'+ROOT_ID+' .rfac-cell:before{content:"";position:absolute;inset:2% 2% 5%;border-radius:13%;border:2px solid transparent;transition:border-color .2s,box-shadow .2s,background .2s;}',
      '#'+ROOT_ID+' .rfac-cell.is-locked:before{background:rgba(5,12,22,.05);}',
      '#'+ROOT_ID+' .rfac-cell.is-open:before{border-color:rgba(255,205,91,.9);background:rgba(255,176,40,.09);box-shadow:inset 0 0 20px rgba(255,188,54,.22),0 0 17px rgba(255,177,49,.55);}',
      '#'+ROOT_ID+' .rfac-open-art{display:none;position:absolute;inset:0;width:100%;height:100%;object-fit:fill;pointer-events:none;z-index:3;}',
      '#'+ROOT_ID+' .rfac-cell.is-open:before{display:none;}',
      '#'+ROOT_ID+' .rfac-cell.is-open .rfac-open-art{display:block;}',
      '#'+ROOT_ID+' .rfac-cell.is-open .rfac-timer{display:none;}',
      '#'+ROOT_ID+' .rfac-timer{position:relative;display:block;max-width:94%;margin:0 0 5%;padding:2px 5px;border:1px solid rgba(255,222,145,.7);border-radius:5px;background:rgba(20,10,3,.84);color:#ffe7a2;font:700 clamp(7px,1.35vw,11px)/1.2 Arial,sans-serif;letter-spacing:.02em;text-shadow:0 1px 2px #000;white-space:nowrap;box-shadow:0 1px 5px rgba(0,0,0,.5);}',
      '#'+ROOT_ID+' .rfac-cell.is-open .rfac-timer{background:rgba(116,48,5,.9);color:#fff3c1;border-color:#ffd36c;}',
      '#'+ROOT_ID+' .rfac-cell.is-pending{cursor:default;}',
      '#'+ROOT_ID+' .rfac-cell.rfac-day31{left:39%!important;width:22%!important;}',
      '#'+ROOT_ID+' .rfac-status{margin:12px auto 0;padding:11px 14px;max-width:620px;border:1px solid rgba(255,199,91,.35);border-radius:10px;background:linear-gradient(135deg,rgba(17,35,54,.96),rgba(53,26,13,.94));text-align:center;color:#ffe8b0;font:600 13px/1.5 Arial,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.25);}',
      '#'+ROOT_ID+' .rfac-toast{position:fixed;z-index:99999;left:50%;bottom:22px;transform:translate(-50%,18px);width:min(92vw,420px);padding:13px 16px;border:1px solid rgba(255,211,119,.7);border-radius:10px;background:rgba(20,20,23,.96);color:#fff0c8;text-align:center;font:600 14px/1.45 Arial,sans-serif;box-shadow:0 10px 35px rgba(0,0,0,.5);opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;}',
      '#'+ROOT_ID+' .rfac-toast.is-visible{opacity:1;transform:translate(-50%,0);}',
      '@media(max-width:520px){body.rfac-page .container{padding:5px!important;}body.rfac-page .time{margin:8px auto 18px!important;padding:8px!important;font-size:13px;}#'+ROOT_ID+'{width:100%;}#'+ROOT_ID+' .rfac-stage{border-radius:5px;}#'+ROOT_ID+' .rfac-timer{padding:1px 2px;margin-bottom:4%;font-size:clamp(6px,1.65vw,8px);border-radius:3px;}#'+ROOT_ID+' .rfac-cell:before{border-width:1px;}#'+ROOT_ID+' .rfac-status{margin:8px 4px 0;padding:9px;font-size:12px;}}',
      '@media(prefers-reduced-motion:reduce){#'+ROOT_ID+' *,#'+ROOT_ID+' *:before{transition:none!important;}}'
    ].join('');
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = css;
    (document.head || document.documentElement).appendChild(style);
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
    var opensAfter = (day - 1) * CONFIG.INTERVAL_MS;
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

      var timer = document.createElement('span');
      timer.className = 'rfac-timer';
      timer.textContent = '...';
      button.appendChild(timer);
      button.addEventListener('click', (function (number) {
        return function () { onCellClick(number); };
      })(day));

      stage.appendChild(button);
      cells.push({ day: day, button: button, timer: timer, openArt: openArt });
    }

    var status = document.createElement('div');
    status.className = 'rfac-status';
    status.textContent = 'RED FOX · НОВОГОДНИЙ АДВЕНТ-КАЛЕНДАРЬ. Каждое следующее окошко открывается через 2 часа после начала игры. Отсчёт синхронизирован с таймером RED FOX.';

    var toast = document.createElement('div');
    toast.className = 'rfac-toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');

    root.appendChild(stage);
    root.appendChild(status);
    root.appendChild(toast);
    container.insertBefore(root, container.firstChild);

    // Keep the engine's original clock and countdown immediately below the calendar.
    if (timePanel && timePanel.parentNode) {
      root.parentNode.insertBefore(timePanel, root.nextSibling);
    }
  }

  function renderAll() {
    if (!cells.length) return;
    var elapsed = getElapsedTime();

    cells.forEach(function (cell) {
      cell.button.classList.remove('is-open', 'is-locked', 'is-pending');
      if (elapsed === null) {
        cell.button.classList.add('is-pending');
        cell.timer.textContent = 'ТАЙМЕР...';
        cell.button.setAttribute('aria-label', 'День ' + cell.day + ': ожидание таймера игры');
        return;
      }

      var opensAfter = (cell.day - 1) * CONFIG.INTERVAL_MS;
      var remaining = opensAfter - elapsed;
      if (remaining <= 0) {
        cell.button.classList.add('is-open');
        cell.timer.textContent = 'ОТКРЫТО';
        cell.button.setAttribute('aria-label', 'День ' + cell.day + ': открыто');
      } else {
        cell.button.classList.add('is-locked');
        cell.timer.textContent = formatRemaining(remaining);
        cell.button.setAttribute('aria-label', 'День ' + cell.day + ': откроется через ' + formatRemaining(remaining));
      }
    });
  }

  function init() {
    if (!document.body || !isTargetPage() || document.getElementById(ROOT_ID)) return;
    addStyles();
    document.documentElement.classList.add('rfac-page');
    document.body.classList.add('rfac-page');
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
