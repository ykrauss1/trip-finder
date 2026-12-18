/* ===== Sign-in (Dec 2026, Yossi) =====
   The same Supabase project as CerviniaLive, so an account there works here.
   Two ways in: Google (shown only once the Google provider is switched on in
   Supabase - the page asks /auth/v1/settings), and a CerviniaLive username
   and password. Signed in, the saved searches live in the account
   (table tf_saved, one row per user, RLS: own row only) and follow the
   traveller to every device; signed out, they stay in this browser as before. */
const TF_SB_URL = 'https://cdgqodtbdhsqkvcgcdlm.supabase.co';
const TF_SB_KEY = 'sb_publishable_B4HOCQF3IxN_6Ojz1_ctnA_k6JEAR4g';   // the public key, the same one the site already uses
let _tfSb = null, TF_USER = null, _tfGoogleOn = false;

function _tfLoadSb(){
  return new Promise(res => {
    if (window.supabase && window.supabase.createClient) return res(true);
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js';
    s.onload = () => res(true); s.onerror = () => res(false);
    document.head.appendChild(s);
  });
}
async function tfSb(){
  if (_tfSb) return _tfSb;
  if (!(await _tfLoadSb())) return null;
  try { _tfSb = window.supabase.createClient(TF_SB_URL, TF_SB_KEY); } catch (e) { _tfSb = null; }
  return _tfSb;
}
function _tfName(u){
  if (!u) return '';
  const m = u.user_metadata || {};
  return m.username || m.full_name || m.name || (u.email || '').split('@')[0] || '';
}
function tfAuthPaint(){
  const box = document.getElementById('tfAuth'); if (!box) return;
  if (TF_USER) {
    const pic = (TF_USER.user_metadata || {}).avatar_url;
    box.innerHTML = `<button type="button" class="authbtn on" onclick="tfAuthMenu()" title="${escHtml(L('החשבון שלי','My account'))}">${pic ? `<img src="${escHtml(pic)}" alt="" referrerpolicy="no-referrer">` : '👤'}<span>${escHtml(_tfName(TF_USER))}</span></button>`;
  } else {
    box.innerHTML = `<button type="button" class="authbtn" onclick="tfAuthOpen()">${L('התחברות','Sign in')}</button>`;
  }
}
function _tfModal(html){
  let m = document.getElementById('tfAuthModal');
  if (!m) { m = document.createElement('div'); m.id = 'tfAuthModal'; m.className = 'authmodal'; m.onclick = e => { if (e.target === m) tfAuthClose(); }; document.body.appendChild(m); }
  m.innerHTML = `<div class="authbox"><button type="button" class="authx" onclick="tfAuthClose()" aria-label="${L('סגירה','Close')}">✕</button>${html}</div>`;
  m.style.display = 'flex';
}
function tfAuthClose(){ const m = document.getElementById('tfAuthModal'); if (m) m.style.display = 'none'; }
function tfAuthOpen(msg){
  _tfModal(`<h3>${L('התחברות ל-Trip Finder','Sign in to Trip Finder')}</h3>
    <p class="authsub">${L('החיפושים השמורים שלך יעברו איתך לכל מכשיר.','Your saved searches follow you to every device.')}</p>
    ${_tfGoogleOn ? `<button type="button" class="gbtn" onclick="tfGoogle()"><svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.2l7.9 6.2C12.5 13.6 17.8 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 2.9-2.2 5.4-4.7 7.1l7.6 5.9c4.4-4.1 6.9-10.1 6.9-17.5z"/><path fill="#FBBC05" d="M10.6 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.2C1 16.6 0 20.2 0 24s1 7.4 2.7 10.8l7.9-6.2z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.2 0-11.5-4.1-13.4-9.9l-7.9 6.2C6.6 42.6 14.6 48 24 48z"/></svg>${L('המשך עם Google','Continue with Google')}</button>
    <div class="author"><span>${L('או','or')}</span></div>` : ''}
    <div class="authlbl">${L('עם החשבון שלך באתר CerviniaLive','With your CerviniaLive account')}</div>
    <input id="tfU" class="authin" type="text" autocomplete="username" placeholder="${L('שם משתמש','Username')}" dir="auto">
    <input id="tfP" class="authin" type="password" autocomplete="current-password" placeholder="${L('סיסמה','Password')}" dir="auto" onkeydown="if(event.key==='Enter')tfLoginPass()">
    <button type="button" class="authgo" onclick="tfLoginPass()">${L('כניסה','Sign in')}</button>
    <div id="tfAuthMsg" class="authmsg">${msg ? escHtml(msg) : ''}</div>
    <p class="authsmall">${L('אין חשבון? ','No account? ')}<a href="https://cervinialive.co.il/" target="_blank" rel="noopener">${L('הרשמה ב-CerviniaLive','Register at CerviniaLive')}</a>${_tfGoogleOn ? L(', או פשוט להמשיך עם Google.',', or just continue with Google.') : ''}</p>`);
}
function tfAuthMenu(){
  const n = SAVED.length;
  _tfModal(`<h3>${escHtml(_tfName(TF_USER))}</h3>
    <p class="authsub">${escHtml(TF_USER.email && !/@cervinialive\.app$/.test(TF_USER.email) ? TF_USER.email : '')}</p>
    <p class="authsub">${L(`${n} חיפושים שמורים בחשבון`, `${n} saved searches in the account`)}</p>
    <button type="button" class="authgo alt" onclick="tfLogout()">${L('יציאה מהחשבון','Sign out')}</button>`);
}
async function tfGoogle(){
  const sb = await tfSb(); if (!sb) return tfAuthOpen(L('אין חיבור לשרת כרגע','No connection to the server right now'));
  const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname } });
  if (error) tfAuthOpen(error.message);
}
async function tfLoginPass(){
  const u = (document.getElementById('tfU') || {}).value || '', p = (document.getElementById('tfP') || {}).value || '';
  const msg = document.getElementById('tfAuthMsg');
  if (!u.trim() || !p) { if (msg) msg.textContent = L('צריך שם משתמש וסיסמה','A username and a password are needed'); return; }
  const sb = await tfSb(); if (!sb) { if (msg) msg.textContent = L('אין חיבור לשרת כרגע','No connection to the server right now'); return; }
  if (msg) msg.textContent = L('מתחבר…','Signing in…');
  const { data: em } = await sb.rpc('cl_login_email', { p_username: u.trim() });
  if (!em) { if (msg) msg.textContent = L('שם המשתמש לא קיים','This username does not exist'); return; }
  const { error } = await sb.auth.signInWithPassword({ email: em, password: p });
  if (error) { if (msg) msg.textContent = L('שם משתמש או סיסמה שגויים','Wrong username or password'); return; }
  tfAuthClose();
}
async function tfLogout(){ const sb = await tfSb(); if (sb) await sb.auth.signOut(); tfAuthClose(); }

/* saved searches in the account: one row, merged with this browser's on sign-in */
function _tfSig(x){ return [x.destination,x.dateMode,x.fromDate,x.toDate,(x.months||[]).join(','),x.tripType,x.name].join('|'); }
async function tfPullSaved(){
  const sb = await tfSb(); if (!sb || !TF_USER) return;
  const { data, error } = await sb.from('tf_saved').select('data').eq('user_id', TF_USER.id).maybeSingle();
  if (error) { console.warn('tf_saved:', error.message); return; }
  const remote = (data && Array.isArray(data.data)) ? data.data : [];
  const seen = new Set(remote.map(_tfSig)), merged = remote.slice();
  for (const s of SAVED) if (!seen.has(_tfSig(s))) { merged.push(s); seen.add(_tfSig(s)); }
  SAVED.length = 0; merged.forEach(x => SAVED.push(x));
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(SAVED)); } catch (e) {}
  if (merged.length !== remote.length) tfPushSaved();
  if (typeof renderPanel === 'function') renderPanel();
}
let _tfPushT = null;
function tfPushSaved(){
  clearTimeout(_tfPushT);
  _tfPushT = setTimeout(async () => {
    const sb = await tfSb(); if (!sb || !TF_USER) return;
    const { error } = await sb.from('tf_saved').upsert({ user_id: TF_USER.id, data: SAVED, updated_at: new Date().toISOString() });
    if (error) console.warn('tf_saved push:', error.message);
  }, 400);
}
// every save and delete already goes through persistSaved: send it on to the account too
(function(){
  const _orig = persistSaved;
  persistSaved = function(arr){ _orig(arr); if (TF_USER) tfPushSaved(); };
})();

(async function tfAuthInit(){
  tfAuthPaint();
  try {
    const r = await fetch(TF_SB_URL + '/auth/v1/settings', { headers: { apikey: TF_SB_KEY } });
    const j = await r.json(); _tfGoogleOn = !!(j && j.external && j.external.google);
  } catch (e) {}
  // only load the client when there is something to do with it: a session
  // kept in this browser, or a return from Google with a token in the address
  const hasSess = Object.keys(localStorage).some(k => /^sb-.*-auth-token$/.test(k));
  if (!hasSess && !/access_token|code=/.test(location.hash + location.search)) return;
  const sb = await tfSb(); if (!sb) return;
  sb.auth.onAuthStateChange((ev, session) => {
    const was = TF_USER && TF_USER.id;
    TF_USER = session ? session.user : null;
    tfAuthPaint();
    if (TF_USER && TF_USER.id !== was) tfPullSaved();
  });
  const { data } = await sb.auth.getSession();
  TF_USER = data && data.session ? data.session.user : null;
  tfAuthPaint();
  if (TF_USER) tfPullSaved();
})();
