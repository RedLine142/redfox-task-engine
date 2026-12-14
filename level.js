/* RED FOX — LEVEL PAGE UI
 * Standalone visual layer for individual Safari task pages.
 * Keeps native RED FOX forms, tabs, codes, hints and task content functional.
 */
(function (window, document) {
  'use strict';

  var STYLE_ID = 'rf-level-style';
  var ROOT_CLASS = 'rf-level-page';
  var initialized = false;

  function isLevelPage() {
    return /^\/play\/safari\/\d+\/?$/i.test((window.location && window.location.pathname) || '');
  }

  function addStyles() {
    if (document.getElementById(STYLE_ID)) return;

    var css = [
      'html.rf-level-html,body.' + ROOT_CLASS + '{min-height:100%;background:#071526!important;}',
      'body.' + ROOT_CLASS + '{margin:0!important;overflow-x:hidden;color:#f5e8ce!important;font-family:Arial,Helvetica,sans-serif!important;background:radial-gradient(ellipse at 50% -18%,rgba(54,91,119,.25),transparent 52%),linear-gradient(180deg,#091a2c 0%,#071321 58%,#081727 100%)!important;}',
      'body.' + ROOT_CLASS + ':before{content:"";position:fixed;inset:0;z-index:0;pointer-events:none;opacity:.24;background-image:radial-gradient(circle at 12% 18%,rgba(255,218,153,.22) 0 1px,transparent 2px),radial-gradient(circle at 82% 32%,rgba(201,224,255,.2) 0 1px,transparent 2px),radial-gradient(circle at 58% 76%,rgba(255,218,153,.16) 0 1px,transparent 2px);background-size:230px 210px,310px 280px,370px 330px;}',
      'body.' + ROOT_CLASS + ' .wrapper,body.' + ROOT_CLASS + ' .container-location{position:relative;z-index:1;}',
      'body.' + ROOT_CLASS + ' .rf-level-ambience{position:fixed;inset:0;z-index:0;overflow:hidden;pointer-events:none;}',
      'body.' + ROOT_CLASS + ' .rf-level-ambience span{position:absolute;width:3px;height:3px;border-radius:50%;background:#ffe5b1;opacity:0;box-shadow:0 0 9px 2px rgba(255,211,137,.55);animation:rf-level-twinkle 4.8s ease-in-out infinite;}',
      'body.' + ROOT_CLASS + ' .rf-level-ambience span:nth-child(1){left:8%;top:23%;animation-delay:.2s;}body.' + ROOT_CLASS + ' .rf-level-ambience span:nth-child(2){left:87%;top:17%;animation-delay:1.5s;}body.' + ROOT_CLASS + ' .rf-level-ambience span:nth-child(3){left:73%;top:68%;animation-delay:2.6s;}body.' + ROOT_CLASS + ' .rf-level-ambience span:nth-child(4){left:18%;top:81%;animation-delay:3.3s;}body.' + ROOT_CLASS + ' .rf-level-ambience span:nth-child(5){left:52%;top:43%;animation-delay:4s;}',
      'body.' + ROOT_CLASS + ' .fixed-top{z-index:1000!important;background:rgba(7,19,33,.88)!important;border-bottom:1px solid rgba(255,198,92,.2)!important;box-shadow:0 8px 26px rgba(0,0,0,.28)!important;backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);}',
      'body.' + ROOT_CLASS + ' .fixed-top>.wrapper{width:min(100% - 28px,980px)!important;margin:0 auto!important;padding:10px 0!important;}',
      'body.' + ROOT_CLASS + ' form.enter{display:flex!important;align-items:center;gap:9px;width:100%;margin:0!important;padding:0!important;}',
      'body.' + ROOT_CLASS + ' form.enter .non-fixed-input{display:flex!important;align-items:center;gap:9px;width:100%;}',
      'body.' + ROOT_CLASS + ' form.enter input[type="text"]{flex:1;min-width:0;height:44px!important;padding:0 15px!important;border:1px solid rgba(255,203,111,.3)!important;border-radius:9px!important;outline:none!important;background:rgba(14,29,44,.96)!important;color:#fff0d0!important;font:600 14px/1 Arial,sans-serif!important;box-shadow:inset 0 1px 5px rgba(0,0,0,.35)!important;transition:border-color .2s,box-shadow .2s,background .2s;}',
      'body.' + ROOT_CLASS + ' form.enter input[type="text"]::placeholder{color:rgba(233,218,190,.48)!important;}',
      'body.' + ROOT_CLASS + ' form.enter input[type="text"]:focus{border-color:rgba(255,207,117,.85)!important;background:#10243a!important;box-shadow:0 0 0 3px rgba(255,190,75,.1),0 0 18px rgba(255,185,65,.13)!important;}',
      'body.' + ROOT_CLASS + ' form.enter button{height:44px!important;min-width:112px;padding:0 19px!important;border:1px solid rgba(255,221,157,.72)!important;border-radius:9px!important;background:linear-gradient(135deg,#9b641f,#d29a43 55%,#f0c879)!important;color:#1b1720!important;font:800 12px/1 Arial,sans-serif!important;letter-spacing:.045em;text-transform:uppercase;box-shadow:0 5px 16px rgba(0,0,0,.25),inset 0 1px rgba(255,255,255,.35)!important;cursor:pointer;transition:filter .2s,transform .2s,box-shadow .2s;}',
      'body.' + ROOT_CLASS + ' form.enter button:hover{filter:brightness(1.12);transform:translateY(-1px);box-shadow:0 7px 20px rgba(0,0,0,.32),0 0 16px rgba(255,190,75,.15)!important;}',
      'body.' + ROOT_CLASS + ' form.enter button:active{transform:translateY(0) scale(.98);}',
      'body.' + ROOT_CLASS + ' .container-location{width:min(100% - 28px,980px)!important;max-width:980px!important;margin:0 auto!important;padding:26px 0 60px!important;box-sizing:border-box;}',
      'body.' + ROOT_CLASS + ' .header{margin:0 0 18px!important;}',
      'body.' + ROOT_CLASS + ' .announcement{color:#e8c98f!important;}',
      'body.' + ROOT_CLASS + ' .announcement a{color:inherit!important;text-decoration:none!important;}',
      'body.' + ROOT_CLASS + ' h1{display:flex;align-items:center;flex-wrap:wrap;gap:9px;margin:0 0 22px!important;padding:0 0 17px!important;border-bottom:1px solid rgba(255,199,91,.22)!important;color:#ffe7b5!important;font:700 clamp(21px,3vw,30px)/1.2 Georgia,"Times New Roman",serif!important;letter-spacing:.015em;text-shadow:0 2px 14px rgba(255,180,66,.12);}',
      'body.' + ROOT_CLASS + ' h1:before{content:"RED FOX  /  ЗАДАНИЕ";display:block;flex-basis:100%;margin-bottom:2px;color:rgba(231,205,158,.62);font:800 9px/1.3 Arial,sans-serif;letter-spacing:.2em;text-transform:uppercase;}',
      'body.' + ROOT_CLASS + ' h1 a{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border:1px solid rgba(255,204,111,.28);border-radius:9px;background:rgba(255,194,81,.07);color:#f4d18e!important;transition:background .2s,border-color .2s,transform .2s;}',
      'body.' + ROOT_CLASS + ' h1 a:hover{transform:translateX(-2px);border-color:rgba(255,211,129,.7);background:rgba(255,194,81,.14);}',
      'body.' + ROOT_CLASS + ' h1 svg{width:17px;height:17px;}',
      'body.' + ROOT_CLASS + ' .tabs{display:block!important;margin:0 0 14px!important;padding:0!important;}',
      'body.' + ROOT_CLASS + ' .tabs>.wrapper{display:flex!important;align-items:center!important;justify-content:center!important;gap:7px!important;flex-wrap:wrap!important;width:min(100% - 28px,980px)!important;padding:0!important;margin:0 auto!important;box-sizing:border-box!important;}',
      'body.' + ROOT_CLASS + ' .tabs .tab{position:relative;display:flex!important;align-items:center;justify-content:center;min-height:42px;padding:10px 17px!important;border:1px solid rgba(255,205,120,.2)!important;border-radius:9px!important;background:rgba(15,31,48,.82)!important;color:rgba(241,225,196,.68)!important;font:800 11px/1.2 Arial,sans-serif!important;letter-spacing:.055em;text-transform:uppercase;cursor:pointer;transition:all .22s ease;}',
      'body.' + ROOT_CLASS + ' .tabs .tab:hover{border-color:rgba(255,207,117,.55)!important;color:#ffe7b5!important;background:rgba(48,39,28,.8)!important;}',
      'body.' + ROOT_CLASS + ' .tabs .tab.active{border-color:rgba(255,204,112,.72)!important;background:linear-gradient(135deg,rgba(115,72,24,.55),rgba(40,34,29,.92))!important;color:#ffe5a9!important;box-shadow:inset 0 1px rgba(255,255,255,.08),0 5px 18px rgba(0,0,0,.2),0 0 15px rgba(255,185,65,.08)!important;}',
      'body.' + ROOT_CLASS + ' .tabs .tab.active:after{content:"";position:absolute;left:16px;right:16px;bottom:-1px;height:2px;border-radius:3px;background:linear-gradient(90deg,transparent,#f4c66e,transparent);box-shadow:0 0 9px rgba(255,196,91,.5);}',
      'body.' + ROOT_CLASS + ' .tabcontent{display:none!important;position:relative;margin:0 0 16px!important;padding:clamp(18px,3vw,30px)!important;border:1px solid rgba(255,199,91,.25)!important;border-radius:14px!important;background:radial-gradient(ellipse at 8% 0%,rgba(160,105,38,.12),transparent 48%),linear-gradient(145deg,rgba(15,32,49,.97),rgba(32,26,23,.97))!important;color:#f2e5cb!important;box-shadow:0 15px 38px rgba(0,0,0,.27),inset 0 1px rgba(255,255,255,.035)!important;overflow:hidden;}',
      'body.' + ROOT_CLASS + ' .tabcontent.active{display:block!important;animation:rf-level-in .36s ease both;}',
      'body.' + ROOT_CLASS + ' .tabcontent:before{content:"";position:absolute;top:0;left:22px;right:22px;height:1px;background:linear-gradient(90deg,transparent,rgba(255,216,145,.35),transparent);pointer-events:none;}',
      'body.' + ROOT_CLASS + ' .task_text{position:relative;color:#f4e8d2!important;font:400 16px/1.75 Arial,Helvetica,sans-serif!important;overflow-wrap:anywhere;}',
      'body.' + ROOT_CLASS + ' .task_text p{margin:0 0 1em!important;}',
      'body.' + ROOT_CLASS + ' .task_text p:last-child{margin-bottom:0!important;}',
      'body.' + ROOT_CLASS + ' .task_text h2,body.' + ROOT_CLASS + ' .task_text h3,body.' + ROOT_CLASS + ' .task_text strong{color:#ffdfa0!important;}',
      'body.' + ROOT_CLASS + ' .task_text a{color:#f4c66e!important;text-decoration:underline;text-decoration-color:rgba(244,198,110,.4);text-underline-offset:3px;}',
      'body.' + ROOT_CLASS + ' .task_text img{max-width:100%!important;height:auto!important;border:1px solid rgba(255,208,126,.2);border-radius:10px;box-shadow:0 8px 25px rgba(0,0,0,.25);}',
      'body.' + ROOT_CLASS + ' .task_text iframe{max-width:100%!important;border:1px solid rgba(255,208,126,.22);border-radius:10px;}',
      'body.' + ROOT_CLASS + ' .tabcontent.hints ul.hints{display:grid;grid-template-columns:1fr;gap:10px;margin:0!important;padding:0!important;list-style:none!important;}',
      'body.' + ROOT_CLASS + ' .tabcontent.hints ul.hints>li{position:relative;margin:0!important;padding:16px 18px 16px 54px!important;border:1px solid rgba(255,199,91,.18)!important;border-radius:10px!important;background:rgba(5,16,28,.35)!important;color:#e9ddc7!important;transition:border-color .2s,background .2s,transform .2s;}',
      'body.' + ROOT_CLASS + ' .tabcontent.hints ul.hints>li:before{content:"";position:absolute;left:18px;top:18px;width:20px;height:20px;border:1px solid rgba(255,205,115,.55);border-radius:50%;background:radial-gradient(circle,rgba(255,212,135,.22),rgba(255,212,135,.03));box-shadow:0 0 12px rgba(255,188,70,.12);}',
      'body.' + ROOT_CLASS + ' .tabcontent.hints ul.hints>li:hover{transform:translateY(-1px);border-color:rgba(255,203,111,.42)!important;background:rgba(25,34,43,.62)!important;}',
      'body.' + ROOT_CLASS + ' .tabcontent.hints li p{margin:0 0 7px!important;}',
      'body.' + ROOT_CLASS + ' .tabcontent.hints li p:last-child{margin-bottom:0!important;}',
      'body.' + ROOT_CLASS + ' .tabcontent.hints li strong{color:#ffdfa0!important;font-size:12px;letter-spacing:.08em;text-transform:uppercase;}',
      'body.' + ROOT_CLASS + ' .tabcontent.found-codes p,body.' + ROOT_CLASS + ' .tabcontent.location-codes p{color:#e9ddc7!important;line-height:1.65;}',
      'body.' + ROOT_CLASS + ' .tabcontent.found-codes strong,body.' + ROOT_CLASS + ' .tabcontent.location-codes strong{color:#ffdfa0!important;}',
      'body.' + ROOT_CLASS + ' .tabcontent code,body.' + ROOT_CLASS + ' .tabcontent .code{display:inline-block;padding:3px 8px;border:1px solid rgba(255,204,112,.25);border-radius:5px;background:rgba(0,0,0,.22);color:#ffe5a9;}',
      'body.' + ROOT_CLASS + ' .tabs,body.' + ROOT_CLASS + ' .tabcontent{scroll-margin-top:90px;}',
      '@keyframes rf-level-in{from{opacity:0;transform:translateY(9px);}to{opacity:1;transform:translateY(0);}}',
      '@keyframes rf-level-twinkle{0%,100%{opacity:0;transform:scale(.6);}45%,60%{opacity:.7;transform:scale(1.25);}}',
      '@media(max-width:640px){body.' + ROOT_CLASS + ' .fixed-top>.wrapper{width:calc(100% - 20px)!important;padding:8px 0!important;}body.' + ROOT_CLASS + ' form.enter .non-fixed-input{gap:6px;}body.' + ROOT_CLASS + ' form.enter input[type="text"]{height:42px!important;padding:0 11px!important;font-size:13px!important;}body.' + ROOT_CLASS + ' form.enter button{height:42px!important;min-width:88px;padding:0 12px!important;font-size:10px!important;}body.' + ROOT_CLASS + ' .container-location{width:calc(100% - 20px)!important;padding:18px 0 38px!important;}body.' + ROOT_CLASS + ' h1{margin-bottom:16px!important;padding-bottom:13px!important;}body.' + ROOT_CLASS + ' .tabs>.wrapper{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px!important;justify-content:center!important;width:calc(100% - 20px)!important;margin:0 auto!important;}body.' + ROOT_CLASS + ' .tabs .tab{min-height:40px;padding:9px 7px!important;font-size:10px!important;}body.' + ROOT_CLASS + ' .tabcontent{padding:17px!important;border-radius:11px!important;}body.' + ROOT_CLASS + ' .task_text{font-size:14px!important;line-height:1.7!important;}body.' + ROOT_CLASS + ' .tabcontent.hints ul.hints>li{padding:14px 13px 14px 46px!important;}body.' + ROOT_CLASS + ' .tabcontent.hints ul.hints>li:before{left:14px;top:16px;}}',
      '@media(prefers-reduced-motion:reduce){body.' + ROOT_CLASS + ' *,body.' + ROOT_CLASS + ' *:before{animation:none!important;transition:none!important;scroll-behavior:auto!important;}}'
    ].join('');

    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = css;
    (document.head || document.documentElement).appendChild(style);
  }

  function arrangeTabs() {
    var container = document.querySelector('.container-location');
    var tabs = document.querySelector('.tabs');
    var firstPanel = document.querySelector('.tabcontent');
    if (container && tabs && firstPanel && (firstPanel.compareDocumentPosition(tabs) & Node.DOCUMENT_POSITION_FOLLOWING)) {
      container.insertBefore(tabs, firstPanel);
    }
  }

  function addAmbientDetails() {
    if (document.querySelector('.rf-level-ambience')) return;
    var ambience = document.createElement('div');
    ambience.className = 'rf-level-ambience';
    ambience.setAttribute('aria-hidden', 'true');
    ambience.innerHTML = '<span></span><span></span><span></span><span></span><span></span>';
    document.body.appendChild(ambience);
  }

  function bindTabMotion() {
    var tabs = document.querySelector('.tabs');
    if (!tabs || tabs.dataset.rfLevelBound === '1') return;
    tabs.dataset.rfLevelBound = '1';
    tabs.addEventListener('click', function (event) {
      var tab = event.target.closest('.tab');
      if (!tab) return;
      window.setTimeout(function () {
        var panels = document.querySelectorAll('.tabcontent');
        Array.prototype.forEach.call(panels, function (panel) {
          if (panel.classList.contains('active')) {
            panel.classList.remove('rf-level-refresh');
            void panel.offsetWidth;
            panel.classList.add('rf-level-refresh');
          }
        });
      }, 30);
    });
  }

  function init() {
    if (initialized || !isLevelPage()) return;
    var container = document.querySelector('.container-location');
    if (!container || !document.querySelector('.tabcontent') || !document.querySelector('.tabs')) return;
    initialized = true;
    document.documentElement.classList.add('rf-level-html');
    document.body.classList.add(ROOT_CLASS);
    addStyles();
    arrangeTabs();
    addAmbientDetails();
    bindTabMotion();
    document.body.classList.add('rf-level-ready');
  }

  function start() {
    init();
    if (!initialized) {
      var attempts = 0;
      var observer = new MutationObserver(function () {
        init();
        attempts++;
        if (initialized || attempts > 20) observer.disconnect();
      });
      observer.observe(document.documentElement, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})(window, document);
