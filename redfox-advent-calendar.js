/* RED FOX — NEW YEAR ADVENT CALENDAR
 * Visual overlay for the Safari game list page.
 * Uses the game server's HTTP Date header; never trusts the player's clock
 * for unlock decisions. Does not modify Encounter answer/gameplay logic.
 */
(function (window, document) {
  'use strict';

  var CONFIG = {
    // Set the exact game start date here, keeping the server's 16:00 start.
    // Example: '2026-12-20T16:00:00+07:00'
    START_AT: null,
    INTERVAL_MS: 2 * 60 * 60 * 1000,
    IMAGE_URL: 'https://kemerovo.redfoxkrsk.ru/static/up/images/snow.png',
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
  var SYNC_URL = '/play/safari/';
  var serverOffset = null;
  var syncBusy = false;
  var cells = [];

  function isTargetPage() {
    return PATH_RE.test((window.location && window.location.pathname) || '');
  }

  function addStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var css = [
      'html.rfac-page,body.rfac-page{min-height:100%;background:#071526!important;}',
      'body.rfac-page{overflow-x:hidden;color:#f8e8c6;}',
      'body.rfac-page .container{width:100%!important;max-width:none!important;box-sizing:border-box;padding:12px!important;margin:0 auto!important;}',
      'body.rfac-page .container>.team_name,body.rfac-page .container>h1,body.rfac-page .container>.item,body.rfac-page .container>.time,body.rfac-page .container>.locations{display:none!important;}',
      '#'+ROOT_ID+'{width:min(100%,760px);margin:0 auto 28px;position:relative;color:#fff4d8;font-family:Georgia,"Times New Roman",serif;}',
      '#'+ROOT_ID+' *{box-sizing:border-box;}',
      '#'+ROOT_ID+' .rfac-stage{position:relative;width:100%;overflow:hidden;border-radius:12px;box-shadow:0 18px 55px rgba(0,0,0,.55),0 0 35px rgba(255,176,46,.13);background:#10233a;}',
      '#'+ROOT_ID+' .rfac-art{display:block;width:100%;height:auto;user-select:none;-webkit-user-drag:none;}',
      '#'+ROOT_ID+' .rfac-cell{position:absolute;display:flex;align-items:flex-end;justify-content:center;padding:0;border:0;background:transparent;color:#fff;cursor:pointer;z-index:2;border-radius:12%;-webkit-tap-highlight-color:transparent;}',
      '#'+ROOT_ID+' .rfac-cell:focus-visible{outline:3px solid #fff2a6;outline-offset:2px;}',
      '#'+ROOT_ID+' .rfac-cell:before{content:"";position:absolute;inset:2% 2% 5%;border-radius:13%;border:2px solid transparent;transition:border-color .2s,box-shadow .2s,background .2s;}',
      '#'+ROOT_ID+' .rfac-cell.is-locked:before{background:rgba(5,12,22,.05);}',
      '#'+ROOT_ID+' .rfac-cell.is-open:before{border-color:rgba(255,205,91,.9);background:rgba(255,176,40,.09);box-shadow:inset 0 0 20px rgba(255,188,54,.22),0 0 17px rgba(255,177,49,.55);}',
      '#'+ROOT_ID+' .rfac-cell.is-open:hover:before{background:rgba(255,196,74,.2);box-shadow:inset 0 0 25px rgba(255,188,54,.3),0 0 24px rgba(255,190,75,.8);}',
      '#'+ROOT_ID+' .rfac-timer{position:relative;display:block;max-width:94%;margin:0 0 5% 0;padding:2px 5px;border:1px solid rgba(255,222,145,.7);border-radius:5px;background:rgba(20,10,3,.84);color:#ffe7a2;font:700 clamp(7px,1.35vw,11px)/1.2 Arial,sans-serif;letter-spacing:.02em;text-shadow:0 1px 2px #000;white-space:nowrap;box-shadow:0 1px 5px rgba(0,0,0,.5);}',
      '#'+ROOT_ID+' .rfac-cell.is-open .rfac-timer{background:rgba(116,48,5,.9);color:#fff3c1;border-color:#ffd36c;}',
      '#'+ROOT_ID+' .rfac-cell.is-pending{cursor:default;}',
      '#'+ROOT_ID+' .rfac-cell.is-pending .rfac-timer{border-color:rgba(255,255,255,.55);}',
      '#'+ROOT_ID+' .rfac-cell.rfac-day31{left:39%!important;width:22%!important;}',
      '#'+ROOT_ID+' .rfac-status{margin:12px auto 0;padding:11px 14px;max-width:620px;border:1px solid rgba(255,199,91,.35);border-radius:10px;background:linear-gradient(135deg,rgba(17,35,54,.96),rgba(53,26,13,.94));text-align:center;color:#ffe8b0;font:600 13px/1.5 Arial,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.25);}',
      '#'+ROOT_ID+' .rfac-status strong{color:#fff2c9;}',
      '#'+ROOT_ID+' .rfac-toast{position:fixed;z-index:99999;left:50%;bottom:22px;transform:translate(-50%,18px);width:min(92vw,420px);padding:13px 16px;border:1px solid rgba(255,211,119,.7);border-radius:10px;background:rgba(20,20,23,.96);color:#fff0c8;text-align:center;font:600 14px/1.45 Arial,sans-serif;box-shadow:0 10px 35px rgba(0,0,0,.5);opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;}',
      '#'+ROOT_ID+' .rfac-toast.is-visible{opacity:1;transform:translate(-50%,0);}',
      '@media(max-width:520px){body.rfac-page .container{padding:5px!important;}#'+ROOT_ID+'{width:100%;}#'+ROOT_ID+' .rfac-stage{border-radius:5px;}#'+ROOT_ID+' .rfac-timer{padding:1px 2px;margin-bottom:4%;font-size:clamp(6px,1.65vw,8px);border-radius:3px;}#'+ROOT_ID+' .rfac-cell:before{border-width:1px;}#'+ROOT_ID+' .rfac-status{margin:8px 4px 0;padding:9px;font-size:12px;}}',
      '@media(prefers-reduced-motion:reduce){#'+ROOT_ID+' *,#'+ROOT_ID+' *:before{transition:none!important;}}'
    ].join('');
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = css;
    (document.head || document.documentElement).appendChild(style);
  }

  function getStartTime() {
    if (!CONFIG.START_AT) return null;
    var value = Date.parse(CONFIG.START_AT);
    return isFinite(value) ? value : null;
  }

  function serverNow() {
    return serverOffset === null ? null : Date.now() + serverOffset;
  }

  function syncServerTime() {
    if (syncBusy) return Promise.resolve(false);
    syncBusy = true;
    var url = SYNC_URL + (SYNC_URL.indexOf('?') === -1 ? '?' : '&') + '_rfac=' + Date.now();

    return fetch(url, {
      method: 'HEAD',
      cache: 'no-store',
      credentials: 'same-origin'
    }).then(function (response) {
      var dateHeader = response.headers.get('Date');
      if (!dateHeader) throw new Error('No Date header');
      var parsed = Date.parse(dateHeader);
      if (!isFinite(parsed)) throw new Error('Invalid Date header');
      serverOffset = parsed - Date.now();
      return true;
    }).catch(function () {
      return fetch(url, {
        method: 'GET',
        cache: 'no-store',
        credentials: 'same-origin'
      }).then(function (response) {
        var dateHeader = response.headers.get('Date');
        if (!dateHeader) throw new Error('Server time unavailable');
        var parsed = Date.parse(dateHeader);
        if (!isFinite(parsed)) throw new Error('Invalid server time');
        serverOffset = parsed - Date.now();
        return true;
      }).catch(function () {
        return false;
      });
    }).then(function (ok) {
      syncBusy = false;
      renderAll();
      return ok;
    });
  }

  function pad(value) {
    return value < 10 ? '0' + value : String(value);
  }

  function formatRemaining(ms) {
    if (ms <= 0) return 'ОТКРЫТО';
    var total = Math.floor(ms / 1000);
    var days = Math.floor(total / 86400);
    var hours = Math.floor((total % 86400) / 3600);
    var mins = Math.floor((total % 3600) / 60);
    var secs = total % 60;
    if (days > 0) return days + 'д ' + pad(hours) + ':' + pad(mins) + ':' + pad(secs);
    return pad(hours) + ':' + pad(mins) + ':' + pad(secs);
  }

  function unlockAt(day, start) {
    return start + ((day - 1) * CONFIG.INTERVAL_MS);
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
    var start = getStartTime();
    var now = serverNow();
    if (now === null) {
      showToast('Не удалось получить серверное время. Обновите страницу чуть позже.');
      return;
    }
    if (start === null) {
      showToast('Расписание ещё настраивается. Скоро календарь будет запущен.');
      return;
    }
    if (now < unlockAt(day, start)) {
      showToast('Окошко №' + day + ' откроется через ' + formatRemaining(unlockAt(day, start) - now) + '.');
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

      var timer = document.createElement('span');
      timer.className = 'rfac-timer';
      timer.textContent = '...';
      button.appendChild(timer);
      button.addEventListener('click', (function (number) {
        return function () { onCellClick(number); };
      })(day));

      stage.appendChild(button);
      cells.push({ day: day, button: button, timer: timer });
    }

    var status = document.createElement('div');
    status.className = 'rfac-status';
    status.innerHTML = '<strong>RED FOX · НОВОГОДНИЙ АДВЕНТ-КАЛЕНДАРЬ</strong><br>Каждое следующее окошко открывается через 2 часа после предыдущего. Время синхронизируется с сервером игры.';

    var toast = document.createElement('div');
    toast.className = 'rfac-toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');

    root.appendChild(stage);
    root.appendChild(status);
    root.appendChild(toast);
    container.insertBefore(root, container.firstChild);
  }

  function renderAll() {
    if (!cells.length) return;
    var start = getStartTime();
    var now = serverNow();

    cells.forEach(function (cell) {
      cell.button.classList.remove('is-open', 'is-locked', 'is-pending');
      if (now === null) {
        cell.button.classList.add('is-pending');
        cell.timer.textContent = 'СЕРВЕР...';
        cell.button.setAttribute('aria-label', 'День ' + cell.day + ': синхронизация серверного времени');
        return;
      }
      if (start === null) {
        cell.button.classList.add('is-pending');
        cell.timer.textContent = 'СКОРО';
        cell.button.setAttribute('aria-label', 'День ' + cell.day + ': расписание настраивается');
        return;
      }

      var remaining = unlockAt(cell.day, start) - now;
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
    syncServerTime();
    window.setInterval(renderAll, 1000);
    window.setInterval(syncServerTime, 60000);

    if (window.console && console.info) {
      console.info('[RED FOX] Advent Calendar initialized');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})(window, document);
