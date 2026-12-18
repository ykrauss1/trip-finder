/* ===== English (Dec 2026) =====
   The site is written in Hebrew. In English mode (?lang=en, or the switch in the
   header, kept in localStorage) every Hebrew text the page shows is replaced on
   screen from the dictionary in js/00-i18n-en.js. The engine and the Hebrew code
   stay as they are, so the Hebrew site cannot break.

   How a text is looked up:
   - numbers, times, codes and Latin words become "#" (so "נשארו 5:40 שעות" is the
     key "נשארו # שעות", English "# hours left"; "#2" picks the second one);
   - leading / trailing symbols and emoji are kept as they are;
   - if the whole text is not in the dictionary, it is split on " · ", " — ", ", "
     and each part is looked up.
   A text that is still missing stays Hebrew and is listed in window.__tfMiss
   (in the console: tfMiss()) so it can be added to the dictionary. */
var TF_EN = (typeof TF_LANG!=='undefined' && TF_LANG==='en');
var TF_DICT = TF_DICT || {};
function L(he,en){ return TF_EN ? en : he; }
(function(){
  if(!TF_EN) return;
  var HEB=/[\u05D0-\u05EA]/;
  var TOK=/[A-Za-z0-9$€₪£±+%][A-Za-z0-9$€₪£±+%:.,\/'’()\-]*(?:\s[A-Za-z0-9$€₪£±+%][A-Za-z0-9$€₪£±+%:.,\/'’()\-]*)*/g;
  var miss=window.__tfMiss=new Set();
  window.tfMiss=function(){ return Array.from(miss).join('\n'); };
  // Hebrew numerals (כ״ח, ה׳, תשפ״ז) to digits, for Hebrew dates
  var GV={'א':1,'ב':2,'ג':3,'ד':4,'ה':5,'ו':6,'ז':7,'ח':8,'ט':9,'י':10,'כ':20,'ך':20,'ל':30,'מ':40,'ם':40,'נ':50,'ן':50,'ס':60,'ע':70,'פ':80,'ף':80,'צ':90,'ץ':90,'ק':100,'ר':200,'ש':300,'ת':400};
  function gem(w){ var s=w.replace(/[׳״"'\u05F3\u05F4]/g,''); if(!s||s.length>5) return null; var n=0; for(var i=0;i<s.length;i++){ var v=GV[s[i]]; if(!v) return null; n+=v; } return n; }
  var HMON={'תשרי':'Tishrei','חשון':'Cheshvan','חשוון':'Cheshvan','מרחשון':'Cheshvan','מרחשוון':'Cheshvan','כסלו':'Kislev','כסליו':'Kislev','טבת':'Tevet','שבט':'Shevat','אדר':'Adar','אדר א׳':'Adar I','אדר ב׳':'Adar II','אדר א':'Adar I','אדר ב':'Adar II','ניסן':'Nisan','אייר':'Iyar','סיון':'Sivan','סיוון':'Sivan','תמוז':'Tammuz','אב':'Av','מנחם אב':'Av','אלול':'Elul'};
  function hebDate(core){
    // "כ״ח כסלו", "כ״ח כסלו תשפ״ז", "כסלו תשפ״ז" (a calendar title)
    var m=/^([א-ת]{1,3}[׳״"'\u05F3\u05F4][א-ת]?)\s+(.+?)(?:\s+([א-ת]{1,4}[׳״"'\u05F3\u05F4][א-ת]?))?$/.exec(core);
    if(m && !HMON[m[2]] && m[2][0]==='ב' && HMON[m[2].slice(1)]) m[2]=m[2].slice(1);
    // Adar I / Adar II: the letter after Adar is not a year
    if(m && /^ב?אדר$/.test(m[2]) && m[3] && /^[אב][׳'\u05F3]$/.test(m[3])){ var dd=gem(m[1]); if(dd&&dd<=30) return dd+' Adar '+(m[3][0]==='א'?'I':'II'); }
    if(m && HMON[m[2]]){ var d=gem(m[1]); if(d&&d<=30){ var y=m[3]?gem(m[3]):null; return d+' '+HMON[m[2]]+(y?' '+(5000+y):''); } }
    m=/^(.+?)\s+([א-ת]{1,4}[׳״"'\u05F3\u05F4][א-ת]?)$/.exec(core);
    if(m && HMON[m[1]]){ var y2=gem(m[2]); if(y2) return HMON[m[1]]+' '+(5000+y2); }
    if(HMON[core]) return HMON[core];
    if(/^[א-ת]{1,2}[׳״"'\u05F3\u05F4]?[א-ת]?$/.test(core)){ var g=gem(core); if(g&&g<=30 && /[׳״"'\u05F3\u05F4]/.test(core)) return String(g); }
    return null;
  }
  var PAR={'בראשית':'Bereshit','נח':'Noach','לך לך':'Lech Lecha','וירא':'Vayera','חיי שרה':'Chayei Sara','תולדות':'Toldot','ויצא':'Vayetzei','וישלח':'Vayishlach','וישב':'Vayeshev','מקץ':'Miketz','ויגש':'Vayigash','ויחי':'Vayechi','שמות':'Shemot','וארא':'Vaera','בא':'Bo','בשלח':'Beshalach','יתרו':'Yitro','משפטים':'Mishpatim','תרומה':'Terumah','תצוה':'Tetzaveh','תצווה':'Tetzaveh','כי תשא':'Ki Tisa','ויקהל':'Vayakhel','פקודי':'Pekudei','ויקרא':'Vayikra','צו':'Tzav','שמיני':'Shmini','תזריע':'Tazria','מצורע':'Metzora','אחרי מות':'Achrei Mot','קדושים':'Kedoshim','אמור':'Emor','בהר':'Behar','בחוקותי':'Bechukotai','בחקתי':'Bechukotai','במדבר':'Bamidbar','נשא':'Nasso','בהעלותך':'Beha\'alotcha','שלח':'Sh\'lach','שלח לך':'Sh\'lach','קרח':'Korach','חוקת':'Chukat','חקת':'Chukat','בלק':'Balak','פינחס':'Pinchas','פנחס':'Pinchas','מטות':'Matot','מסעי':'Masei','דברים':'Devarim','ואתחנן':'Vaetchanan','עקב':'Eikev','ראה':'Re\'eh','שופטים':'Shoftim','כי תצא':'Ki Teitzei','כי תבוא':'Ki Tavo','נצבים':'Nitzavim','וילך':'Vayeilech','האזינו':'Ha\'azinu','וזאת הברכה':'Vezot Haberakhah'};
  function par(core){ return core.replace(/(פרשת|פרשה|בחו״ל:)\s+([א-ת ]+?)(?:[\u05BE\-]([א-ת ]+?))?(?=$|\s*[·,)]|\s+[^\u05D0-\u05EA])/g,function(all,w,a,b){ a=a.trim(); if(!PAR[a]) return all; return w+' '+PAR[a]+(b&&PAR[b.trim()]?'-'+PAR[b.trim()]:''); }); }
  function one(core){
    if(!HEB.test(core)) return core;
    if(PAR[core]) return PAR[core];
    if(core.indexOf('פרשת')>=0||core.indexOf('בחו״ל:')>=0){ core=par(core); }
    if(Object.prototype.hasOwnProperty.call(TF_DICT,core)) return TF_DICT[core];
    var toks=[], key=core.replace(TOK,function(t){ toks.push(t); return '#'; });
    var en=Object.prototype.hasOwnProperty.call(TF_DICT,key)?TF_DICT[key]:null;
    if(en==null){ var hd=hebDate(core); if(hd!=null) return hd; return null; }
    var i=0; return en.replace(/#(\d)?/g,function(_,n){ var t=n?toks[+n-1]:toks[i++]; return t==null?'':t; });
  }
  // split off the symbols before the first Hebrew letter and after the last one
  function wrap(s,quiet){
    var a=s.search(HEB); if(a<0) return s;
    var b=s.length-1; while(b>=0 && !HEB.test(s[b])) b--;
    if(/[\u05F3\u05F4׳״"']/.test(s[b+1]||'') && b+1<s.length) b++;
    // keep closing quotes/punctuation that belong to the Hebrew (״ ׳ " ' ) .)
    var pre=s.slice(0,a), core=s.slice(a,b+1), post=s.slice(b+1);
    // numbers right before the Hebrew stay in the prefix ("3 לילות" -> "3" + "לילות")
    var pn=/(\d+)\s*$/.exec(pre);
    if(pn && Object.prototype.hasOwnProperty.call(TF_DICT,'# '+core)) return pre.slice(0,pn.index)+TF_DICT['# '+core].replace('#',pn[1])+post;
    if(/^-\S/.test(post)){ var r0=one(core+'-'); if(r0!=null) return pre+r0+post.slice(1); }
    var r=one(core);
    if(r==null){
      // pull a trailing quote mark into the core (קבוצת "ש״ס")
      r=one((pre.match(/[0-9#]+\s*$/)?'# ':'')+core);
      if(r!=null){ pre=pre.replace(/[0-9]+\s*$/,function(n){ r=r.replace('#',n.trim()); return ''; }); }
    }
    if(r==null){ if(!quiet) miss.add(core.replace(TOK,'#')); return null; }
    return pre+r+post;
  }
  var SEP=/(\s+[·•|—–]\s+|,\s+|:\s+|;\s+|\s+\/\s+|\s*\(\s*|\s*\)\s*)/;
  function tr(s){
    if(!HEB.test(s)) return s;
    var lead=s.match(/^\s*/)[0], trail=s.match(/\s*$/)[0], body=s.trim();
    body=body.replace(/(\d+)ש (\d+)ד׳?/g,'$1h $2m').replace(/(\d+)ד׳/g,'$1 min').replace(/(\d+)ש׳/g,'$1h').replace(/(\d+)ש(?![\u05D0-\u05EA])/g,'$1h').replace(/(\d+)ד(?![\u05D0-\u05EA])/g,'$1m');
    if(!HEB.test(body)) return lead+body+trail;
    var r=wrap(body,1);
    if(r==null){
      var parts=body.split(SEP), ok=true;
      for(var i=0;i<parts.length;i+=2){ if(!HEB.test(parts[i])) continue; var x=wrap(parts[i]); if(x==null) ok=false; else parts[i]=x; }
      if(!ok) return s;
      r=parts.join('');
    }
    return lead+r+trail;
  }
  window.tfTr=tr;
  function arrows(s){ return s.indexOf('←')>=0 ? s.replace(/←/g,'→') : s; }
  var ATTR=['placeholder','title','aria-label','alt'];
  function sweep(root){
    if(!root) return;
    if(root.nodeType===3){ fix(root); return; }
    if(root.nodeType!==1) return;
    var tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:function(n){
      var p=n.parentNode&&n.parentNode.nodeName;
      if(/^(SCRIPT|STYLE|TEXTAREA)$/.test(p||'')) return NodeFilter.FILTER_REJECT;
      if(n.parentNode&&n.parentNode.closest&&n.parentNode.closest('[data-noen]')) return NodeFilter.FILTER_REJECT;
      var v=n.nodeValue; return (HEB.test(v)||v.indexOf('←')>=0)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP;}}),list=[],n;
    while((n=tw.nextNode())) list.push(n);
    list.forEach(fix);
    var els=root.querySelectorAll?root.querySelectorAll('[placeholder],[title],[aria-label],[alt]'):[];
    var all=[root].concat(Array.prototype.slice.call(els));
    all.forEach(function(el){ if(!el.getAttribute) return; ATTR.forEach(function(a){ var v=el.getAttribute(a); if(v&&(HEB.test(v)||v.indexOf('←')>=0)){ var t=arrows(tr(v)); if(t!==v) el.setAttribute(a,t); } }); });
  }
  function fix(tn){ var v=tn.nodeValue, t=arrows(tr(v)); if(t!==v) tn.nodeValue=t; }
  window.tfSweep=sweep;
  var busy=false;
  function start(){
    sweep(document.body);
    new MutationObserver(function(ms){
      if(busy) return; busy=true;
      try{ ms.forEach(function(m){
        if(m.type==='characterData') sweep(m.target);
        else if(m.type==='attributes') sweep(m.target);
        else m.addedNodes.forEach(sweep);
      }); } finally { busy=false; }
    }).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTR});
  }
  if(document.body) start(); else document.addEventListener('DOMContentLoaded',start);
})();
/* the switch in the header: keeps the choice and reloads in the other language */
function tfSetLang(l){
  try{ localStorage.setItem('tf_lang',l); }catch(e){}
  var q=new URLSearchParams(location.search); q.set('lang',l);
  location.search=q.toString();
}
