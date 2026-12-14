(function () {
  if (!matchMedia('(pointer: coarse)').matches) return;

  var s = document.createElement('style');
  s.textContent = [
    'body{min-height:100svh}',
    'button{touch-action:manipulation;-webkit-tap-highlight-color:transparent}',
    '#connect{min-height:44px}',
    '.panel,.machine{backdrop-filter:none}',
    '[role=timer]{gap:6px}',
    '[role=timer] div{width:auto;flex:1 1 0;min-width:0;padding:12px 0;border-radius:12px}',
    '[role=timer] b{font-size:clamp(22px,8vw,36px)}',
    'header{padding-left:max(5%,env(safe-area-inset-left));padding-right:max(5%,env(safe-area-inset-right))}',
    'main{padding-left:max(16px,env(safe-area-inset-left));padding-right:max(16px,env(safe-area-inset-right));padding-bottom:calc(30px + env(safe-area-inset-bottom))}',
    'footer{margin-bottom:env(safe-area-inset-bottom)}'
  ].join('');
  document.head.appendChild(s);

  var first = document.querySelector('.steps li div');
  if (first) first.innerHTML = 'Open this page in the <strong>Phantom app</strong>, then connect.';
  var ext = document.getElementById('ext');
  if (ext) ext.textContent = 'Opens the Phantom app to connect.';

  var raf = window.requestAnimationFrame.bind(window), last = 0;
  window.requestAnimationFrame = function (cb) {
    return raf(function (t) { if (t - last >= 33) { last = t; cb(t); } else { window.requestAnimationFrame(cb); } });
  };

  var KEY = 'p_link';
  var bump = function (n) { try { sessionStorage.setItem(KEY, String(n)); } catch (e) {} };
  var tries = 0;
  try { tries = +(sessionStorage.getItem(KEY) || 0); } catch (e) {}

  /* real provider present: drop the counter and stay out of the way.
     re-check once in case injection lands late. */
  if (window.phantom && window.phantom.solana && window.phantom.solana.isPhantom) { bump(0); return; }
  var late = setTimeout(function () {
    if (window.phantom && window.phantom.solana && window.phantom.solana.isPhantom) bump(0);
  }, 1200);

  if (tries >= 2) { if (ext) ext.textContent = 'Install the Phantom app to connect.'; return; }

  var url = 'https://phantom.app/ul/browse/' +
    encodeURIComponent(location.href) + '?ref=' + encodeURIComponent(location.origin);

  var shim = {
    isPhantom: true,
    publicKey: null,
    connect: function () {
      clearTimeout(late);
      bump(tries + 1);
      var gone = false;
      setTimeout(function () { gone = true; location.href = url; }, 0);
      /* resolve late so a blocked navigation surfaces an error instead of hanging */
      return new Promise(function (res) {
        setTimeout(function () { if (!gone || document.visibilityState === 'visible') res({ publicKey: null }); }, 4000);
      });
    },
    disconnect: function () { return Promise.resolve(); },
    signTransaction: function (t) { return Promise.resolve(t); },
    signAllTransactions: function (t) { return Promise.resolve(t); },
    on: function () {},
    off: function () {}
  };
  window.phantom = window.phantom || {};
  window.phantom.solana = shim;
  window.solana = shim;
})();
