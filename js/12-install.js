/* Install as an app (Yossi, 18.12: "an app install on the computer and the
   phone, without Google Play").
   - Chrome, Edge and Android offer an install prompt: the header button opens it.
   - iPhone and iPad never do: the button opens the steps for the browser in hand.
   - Inside the installed app, or once installed, the button is not shown. */
let _tfInstallEvt = window._tfBip || null;
function _tfStandalone(){
  try { return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) { return false; }
}
function _tfIos(){
  const ua = navigator.userAgent || '';
  const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (!ios) return null;
  return { inApp: /FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Line\//.test(ua), chrome: /CriOS|FxiOS|EdgiOS|OPiOS/.test(ua),
           s26: +((/Version\/(\d+)/.exec(ua) || [])[1] || 0) >= 26 };
}
function tfInstallPaint(){
  const box = document.getElementById('tfInstall'); if (!box) return;
  let done = false; try { done = !!localStorage.getItem('tf_installed'); } catch (e) {}
  const show = !_tfStandalone() && !done && (_tfInstallEvt || _tfIos());
  box.innerHTML = show ? `<button type="button" class="authbtn instbtn" onclick="tfInstall()" title="${escHtml(L('התקנה כאפליקציה במחשב או בטלפון','Install as an app on the computer or phone'))}">⬇ ${L('התקנה','Install')}</button>` : '';
}
async function tfInstall(){
  if (_tfInstallEvt) {
    const e = _tfInstallEvt; _tfInstallEvt = null;
    try { e.prompt(); const r = await e.userChoice; if (r && r.outcome === 'accepted') { try { localStorage.setItem('tf_installed', '1'); } catch (x) {} } } catch (x) {}
    tfInstallPaint();
    return;
  }
  const env = _tfIos() || {};
  const ol = a => '<ol class="instol">' + a.map(x => '<li>' + x + '</li>').join('') + '</ol>';
  let steps;
  if (env.inApp) steps = '<p class="authsub">' + L('מהדפדפן של האפליקציה הזו אי אפשר להתקין. קודם פותחים את האתר בספארי:','This app\'s own browser cannot install. First open the site in Safari:') + '</p>'
    + ol([L('לוחצים על <b>⋯</b> או על סמל הדפדפן בפינה','Tap <b>⋯</b> or the browser icon in the corner'), L('<b>"פתח בספארי"</b>, ושם לפי ההוראות כאן','<b>"Open in Safari"</b>, and follow the steps here there')]);
  else {
    const share = env.chrome ? L('לוחצים על סמל <b>השיתוף ⬆️</b> בשורת הכתובת (או בתפריט <b>⋯</b>)','Tap the <b>Share ⬆️</b> icon in the address bar (or in the <b>⋯</b> menu)')
      : env.s26 ? L('לוחצים על <b>⋯</b> ליד שורת הכתובת, ואז <b>"שיתוף"</b> ⬆️','Tap <b>⋯</b> by the address bar, then <b>"Share"</b> ⬆️')
      : L('לוחצים על כפתור <b>השיתוף ⬆️</b> בתחתית המסך','Tap the <b>Share ⬆️</b> button at the bottom of the screen');
    steps = ol([share, L('בוחרים <b>"הוספה למסך הבית"</b>','Choose <b>"Add to Home Screen"</b>'), L('לוחצים <b>"הוסף"</b>. הסמל של Trip Finder יופיע במסך הבית','Tap <b>"Add"</b>. The Trip Finder icon appears on the home screen')]);
  }
  _tfModal(`<h3>${L('התקנת Trip Finder','Install Trip Finder')}</h3><p class="authsub">${L('נפתח כמו אפליקציה, מהסמל במסך הבית.','It opens like an app, from the icon on the home screen.')}</p>${steps}`);
}
window.addEventListener('appinstalled', function () { try { localStorage.setItem('tf_installed', '1'); } catch (x) {} _tfInstallEvt = null; tfInstallPaint(); });
if ('serviceWorker' in navigator) { try { navigator.serviceWorker.register('sw.js').catch(function () {}); } catch (e) {} }
tfInstallPaint();
