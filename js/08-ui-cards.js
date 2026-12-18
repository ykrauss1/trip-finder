// כפתור ההזמנה (6.12): Aviasales עם המזהה שלנו ב-Travelpayouts (marker), כך שהזמנה
// דרכו מזכה בעמלה; Kayak נשאר לידו כקישור קטן. במסלול פתוח (open-jaw), או כשאין
// קוד שדה, נשאר רק הקישור הקודם.
// דרך ההפניה של Travelpayouts (הקישור המלא מהכלי שלהם, 6.12), כדי שגם הקליק נספר אצלם
const TP_AVIA='https://tp.media/r?campaign_id=100&marker=738641&p=4114&trs=610178&u=';
function aviasalesLink(o,d,startISO,retISO,pax){
  const dm=iso=>iso.slice(8,10)+iso.slice(5,7);
  return TP_AVIA+encodeURIComponent('https://www.aviasales.com/search/'+o+dm(startISO)+d+(retISO?dm(retISO):'')+Math.max(1,Math.min(9,pax||1)));
}
function _bookBtns(L){
  if(typeof L==='string') return `<a class="book" href="${L}" target="_blank" rel="noopener">הזמן ←</a>`;
  return `<a class="book" href="${L.avia}" target="_blank" rel="noopener sponsored" title="Aviasales · קישור שותפים, בלי תוספת למחיר">הזמן ←</a>`
    + `<a class="book-alt" href="${L.kayak}" target="_blank" rel="noopener">או ב-Kayak</a>`;
}
function flightCard(w,fl,dest,kLink,oneway,isBest){
  const stopTxt = fl.stops===0?'ישיר':(fl.stops!=null?fl.stops+' עצירות':'');
  const carrName = fl.carrier||'';
  // לוגו לכל חברה במסלול. במסלול "El Al / Austrian" צריכים להופיע שניים — לוגו אחד מטעה.
  const _logoList = (fl && Array.isArray(fl.logos) && fl.logos.length) ? fl.logos
                  : ((fl && typeof fl.logo==='string') ? [fl.logo] : []);
  const _logo = _logoList
    .filter(u=>typeof u==='string' && /^https?:\/\//.test(u))
    .slice(0,3)
    .map(u=>`<img class="fc-logo" src="${u.replace(/"/g,'&quot;')}" alt="" loading="lazy" onerror="this.style.display='none'">`)
    .join('');
  const carr = _logo + (carrName||'טיסה') + (isIsraeliCarrier(carrName)?' 🇮🇱':'') + (fl.operatedBy?` <span class="fc-op">✈ מופעלת ע״י ${fl.operatedBy}</span>`:'');
  // prefer the edge's TRUE duration (timezone-correct); fall back to ISO subtraction (old provider)
  const _dOut=_durFmt(fl.durationToMin ?? _durMin(fl.outDepISO,fl.outArrISO)), _dBack=_durFmt(fl.durationBackMin ?? _durMin(fl.backDepISO,fl.backArrISO));
  // layover detail: airport code + wait time (e.g. "FCO 1ש55ד")
  const _loTxt=ls=>(Array.isArray(ls)&&ls.length)?ls.map(l=>`${l.code}${l.min?` ${_durFmt(l.min)}`:''}`).join(' · '):'';
  const _outLo=_loTxt(fl.outLayovers), _backLo=_loTxt(fl.backLayovers);
  // Dec 2026 (new look): the two directions side by side, each as
  // departure — duration and stops — arrival, like the big engines show them.
  const _legRow=(label,dep,arr,dur,lo,n)=>{
    if(!dep&&!arr) return '';
    const st = lo ? `עצירה ${lo}` : (n===0||fl.stops===0 ? 'ישיר' : '');
    return `<div class="fc-legrow"><span class="fc-ll">${label}</span><b class="fc-t">${dep||''}</b><span class="fc-mid"><span class="fc-dur"><bdi>${dur||''}</bdi></span><span class="fc-line"></span><span class="fc-st${lo?' stop':''}">${st}</span></span><b class="fc-t">${arr||''}</b></div>`;
  };
  const _nOut=Array.isArray(fl.outLayovers)?fl.outLayovers.length:null, _nBack=Array.isArray(fl.backLayovers)?fl.backLayovers.length:null;
  const legs = oneway ? _legRow('טיסה',fl.outDep,fl.outArr,_dOut,_outLo,_nOut)
                      : _legRow('הלוך',fl.outDep,fl.outArr,_dOut,_outLo,_nOut)+_legRow('חזור',fl.backDep,fl.backArr,_dBack,_backLo,_nBack);
  // The Shabbat checks stay whole; on the card a short coloured summary of
  // each, which opens to the full times (Yossi: short, but all of it there).
  const _tlvTag = fl._shabV ? `<span class="rtg crit shabv-${fl._shabV.cls}">🕯️🕯️ ${fl._shabV.t}</span>` : '';
  const _destTag = fl._destV ? `<span class="rtg crit destv destv-${fl._destV.cls}">📍 ${fl._destV.t}</span>` : '';
  const _SHORT={good:'שבת ✓',soft:'ערב שבת ✓',note:'שבת · לבדוק',tight:'שבת · צמוד ⚠',bad:'בשבת ✗'};
  const _DSHORT={good:'ביעד ✓',note:'ביעד · לבדוק',tight:'ביעד · צמוד ⚠',bad:'ביעד · בשבת ✗'};
  const _sum = (fl._shabV?`<span class="rtg crit shabv-${fl._shabV.cls}">🕯️🕯️ ${_SHORT[fl._shabV.cls]||'שבת'}</span>`:'')
             + (fl._destV?`<span class="rtg crit destv destv-${fl._destV.cls}">📍 ${_DSHORT[fl._destV.cls]||'ביעד'}</span>`:'');
  const verdict = (_tlvTag||_destTag) ? `<details class="fc-v"><summary class="rcrit" title="פירוט השעות">${_sum}<span class="fc-vmore">פירוט ▾</span></summary><div class="rcrit">${_tlvTag}${_destTag}</div></details>` : '';
  const perEuro = fl.price!=null ? Math.round(fl.price/STATE.adults) : null;
  const priceBlock = perEuro!=null
    ? `<div class="v">${curFmt(perEuro)}</div><div class="k">${STATE.adults>1?'לאחד':''}${curRef(perEuro)}${STATE.adults>1?` · סה״כ ${curFmt(fl.price)}`:''}</div>`
    : `<div class="v" style="font-size:16px;color:var(--mut-2)">—</div><div class="k">בקישור</div>`;
  return `<div class="fcard${isBest?' win':''}${fl._shabV&&fl._shabV.forbidden?' forb':''}">
    <div class="fc-main">
      <div class="fc-carrier">${carr}${stopTxt?` <span class="fc-stop">· ${stopTxt}</span>`:''}</div>
      ${legs?`<div class="fc-legs">${legs}</div>`:''}
      ${fl.altPrice!=null?`<div class="ralt">זול יותר עם עצירה: ${curFmt(Math.round(fl.altPrice/STATE.adults))}${STATE.adults>1?' לאחד':''}</div>`:''}
      ${verdict}
    </div>
    <div class="fc-price">${priceBlock}${_bookBtns(kLink)}</div>
  </div>`;
}
// A CITY entry flagged .ski holds resort names (for ski discovery). For a regular flight
// result we want the city/airport name, not the resort — pull a clean label instead.
function cleanCityName(code){
  const o=CITY[code];
  if(o && !o.ski) return o.he;
  const pop=(typeof POPULAR!=='undefined') && POPULAR.find(p=>p[0]===code);
  if(pop) return pop[1];
  const pre=(typeof DEST_CHOICES!=='undefined') && DEST_CHOICES.find(p=>p[0]===code);
  if(pre) return pre[1];
  return (o&&o.he)||code;
}
// קישורים ישירים לאתרי לואו-קוסט: חלק מהמלאי (בעיקר מחלקות יקרות) נמכר רק שם
// ואינו מוחזר ע"י מנועי המטא — לכן בדיקה ידנית מהירה שווה.
function airlineDirectLinks(dest,startISO,retISO){
  const O=(STATE.origin||'TLV').toUpperCase();
  const D=String(dest||'').toUpperCase();
  if(!/^[A-Z]{3}$/.test(D)||!startISO) return '';
  const pax=Math.max(1,STATE.adults||1);
  const L=[];
  L.push(['וויזאייר',`https://wizzair.com/en-gb#/booking/select-flight/${O}/${D}/${startISO}${retISO?'/'+retISO:''}`]);
  L.push(['אל על',`https://www.elal.com/he/Israel/Pages/default.aspx`]);
  L.push(['ריינאייר',`https://www.ryanair.com/gb/en/trip/flights/select?adults=${pax}&dateOut=${startISO}${retISO?'&dateIn='+retISO:''}&originIata=${O}&destinationIata=${D}`]);
  return `<div style="margin-top:12px;font-size:12.5px;color:var(--mut)">🔎 חלק מהמלאי של חברות הלואו-קוסט נמכר <b>רק באתר שלהן</b> ואינו מופיע במנועי החיפוש. בדיקה ישירה:<div style="margin-top:6px;display:flex;gap:8px;flex-wrap:wrap">${L.map(x=>`<a class="book" href="${x[1]}" target="_blank" rel="noopener" style="font-size:11.5px;padding:4px 12px">${x[0]} ←</a>`).join('')}</div></div>`;
}
function windowCard(w,rank,dest){
  const c=CITY[dest]||{he:dest,cc:''};
  const fmt=iso=>{const dt=new Date(iso+'T00:00:00Z');const g=DOW_FULL[dt.getUTCDay()]+' '+dt.getUTCDate()+'.'+(dt.getUTCMonth()+1);return STATE.showHebDates===false?g:g+' · '+hebDateStr(iso);};
  const _O=STATE.origin.toUpperCase();
  const oneway=w.oneway||!w.ret;
  const _book=((CITY[dest]&&CITY[dest]._book)||'').toUpperCase();
  const _iata = /^[A-Z]{3}$/.test(_book) ? _book : ((/^[A-Z]{3}$/.test(dest.toUpperCase())&&!_codeEntity(dest)) ? dest.toUpperCase() : null);
  let kLink;
  if(_iata){
    kLink = oneway
      ? `https://www.kayak.com/flights/${_O}-${_iata}/${w.start}`
      : (STATE.openJaw&&STATE.outAirport&&LAST&&LAST.oj)
      ? `https://www.kayak.com/flights/${_O}-${_iata}/${w.start}/${STATE.outAirport.toUpperCase()}-${_O}/${w.ret}`
      : `https://www.kayak.com/flights/${_O}-${_iata}/${w.start}/${w.ret}`;
  } else {
    const _lbl=(STATE.destLabel||(CITY[dest]&&CITY[dest].he)||dest).split(' · ')[0];
    kLink = `https://www.google.com/travel/flights?q=${encodeURIComponent('flights from '+_O+' to '+_lbl+' on '+w.start+(oneway?'':(' returning '+w.ret)))}`;
  }
  // ההזמנה עצמה דרך Aviasales, כשיש שני קודי שדה ואין מסלול פתוח
  if(_iata && /^[A-Z]{3}$/.test(_O) && !(STATE.openJaw&&STATE.outAirport&&LAST&&LAST.oj))
    kLink = { avia: aviasalesLink(_O,_iata,w.start,oneway?null:w.ret,STATE.adults), kayak: kLink };
  // header context tags (per window, not per flight)
  const headTags=[];
  if(w._motzei) headTags.push('<span class="rtg crit motzei">🌙 מוצאי שבת</span>');
  if(w._prefer) headTags.push('<span class="rtg crit prefer">⭐ מועדף</span>');
  const jw=jewishTagFor(c.cc); if(jw) headTags.push(`<span class="rtg crit poi">✡ ${jw.join(' · ')}</span>`);
  const calTags=[];
  if(w.jtags&&w.jtags.length) for(const jt of w.jtags) calTags.push(`<span class="rtg j-${jt.cls}">${jt.t}</span>`);
  // flights for this window
  const ms=maxStopsVal();
  const allOpts = (w.info && Array.isArray(w.info._options) && w.info._options.length) ? w.info._options : (w.info?[w.info]:[]);
  let vis = allOpts.filter(o=>o && o.price!=null).filter(o=>!(o.stops!=null && o.stops>ms));
  if(!STATE.allowShabbat) vis = vis.filter(o=>!(o._shabV && o._shabV.forbidden));
  if(STATE.onlyIsraeli) vis = vis.filter(o=>isAllIsraeli(o.carrier));
  // סינון לפי חברות שאינן טסות בשבת — לפי הטבלה שהמשתמש עורך בלוח הצד
  if(STATE.onlyNoShab) vis = vis.filter(o=>noShabbatFlight(o.carrier));
  // בידוד חברה: לחיצה על שבב חברה פירושה "אני רוצה לטוס דווקא בה". לכן הרשימה הראשית מציגה
  // רק מסלולים שכל הרגליים בהם באותה חברה; שילובים עם חברות אחרות אינם נמחקים אלא יורדים
  // לבלוק מקופל נפרד מתחת, עם הפרש המחיר — כדי שהמשתמש יראה על מה בדיוק הוא מוותר.
  let mixedVis=[], isoFam=null;
  if(STATE.hiddenCarriers && STATE.hiddenCarriers.length){
    vis = vis.filter(o=>carrierFamilies(o.carrier).some(f=>!STATE.hiddenCarriers.includes(f)));
    isoFam=_isolatedCarrier();
    if(isoFam){
      mixedVis = vis.filter(o=>!isPureCarrier(o.carrier,isoFam));
      vis      = vis.filter(o=> isPureCarrier(o.carrier,isoFam));
    }
  }
  vis = dedupFlights(vis);          // collapse same-flight fare/codeshare duplicates
  vis = sortFlights(vis);
  if(mixedVis.length) mixedVis = sortFlights(dedupFlights(mixedVis));
  const hiddenCount = (!STATE.allowShabbat) ? allOpts.filter(o=>o && o.price!=null && o._shabV && o._shabV.forbidden && !(o.stops!=null&&o.stops>ms)).length : 0;
  const wkey=w.start+'|'+(w.ret||'');
  // Dec 2026: the best flight of each date, the others folded (Yossi: short
  // results, nothing lost). The fold says how many and up to what price.
  const CAP=1, expanded=_expandedWins.has(wkey), extra=vis.length-CAP;
  const shown = expanded ? vis : vis.slice(0,CAP);
  let cards;
  if(vis.length){
    cards = shown.map((fl,idx)=>flightCard(w,fl,dest,kLink,oneway, rank===1&&idx===0)).join('');
    if(extra>0){
      const _hi=vis.slice(1).reduce((m,o)=>(o.price!=null&&o.price>m)?o.price:m,0);
      const _rng=_hi?` · עד ${curFmt(Math.round(_hi/Math.max(1,STATE.adults||1)))}`:'';
      cards += `<div class="wgmore"><span class="lnkbtn" data-act="expandwin" data-v="${wkey}">${expanded?'הצג פחות ▲':'עוד '+extra+' '+(extra===1?'טיסה':'טיסות')+' בתאריכים האלה'+_rng+' ▼'}</span></div>`;
    }
  } else if(isoFam && mixedVis.length){
    const _fam=String(isoFam).replace(/[<>&]/g,'');
    cards = `<div class="fcard"><div class="fc-main"><div class="fc-times" style="color:var(--mut-2)">אין טיסות ${_fam} בלבד בתאריכים אלה</div><div style="margin-top:7px;color:var(--mut-2);font-size:11.5px">${mixedVis.length} ${mixedVis.length===1?'אפשרות':'אפשרויות'} בשילוב עם חברות אחרות — מתחת</div></div><div class="fc-price"><div class="v" style="font-size:16px;color:var(--mut-2)">—</div><div class="k">—</div></div></div>`;
  } else if(allOpts.some(o=>o&&o.price!=null) && _rejectReason(allOpts,ms)){
    // היו טיסות בתאריך הזה — וכולן נפסלו. קודם לכן התאריך פשוט נעלם.
    cards = _rejectCard(_rejectReason(allOpts,ms));
  } else if(STATE.onlyIsraeli && allOpts.some(o=>o&&o.price!=null && !(o.stops!=null&&o.stops>ms))){
    cards = `<div class="fcard"><div class="fc-main"><div class="fc-times" style="color:var(--mut-2)">🇮🇱 אין טיסה ישראלית מלאה בחלון זה</div><div style="margin-top:7px"><span class="c on" data-act="onlyisraeli" style="font-size:11px;padding:3px 11px">הצג גם לא-ישראליות</span></div></div><div class="fc-price"><div class="v" style="font-size:16px;color:var(--mut-2)">—</div><div class="k">—</div></div></div>`;
  } else {
    const fallbackV = w.shabV ? `<div class="rcrit"><span class="rtg crit shabv-${w.shabV.cls}">🕯️🕯️ ${w.shabV.t}</span></div>` : (w.TS?`<div class="fc-times" style="color:var(--mut-2)">${w.TS.t}</div>`:'');
    if(!w._priced){
      // חלון שטרם תומחר במלואו — מוצג עם הערכת מחיר מלוח המחירים, וכפתור לתמחור מדויק
      const hasEst=(w._calPrice!=null);
      const per=hasEst?Math.round(w._calPrice/Math.max(1,STATE.adults||1)):null;
      if(hasEst){
        // יש הערכת-מחיר: מציגים אותה + כפתור תמחור. אין כפתור "הזמן" כי אין עדיין טיסה מוגדרת
        // שלד: שם החברה עדיין לא קיים (לוח המחירים מחזיר תאריך ומחיר בלבד), ולכן במקומו
        // פס מרצד — אמירה כנה של "עוד לא יודעים", במקום ניחוש. יוחלף בשם ובלוגו כשהמחיר נוחת.
        cards = `<div class="fcard"><div class="fc-main"><div class="fc-carrier"><span class="skel skel-logo"></span><span class="skel skel-line"></span></div><div class="fc-times" style="color:var(--mut-2)">מחיר משוער · מתמחר עכשיו…</div><div style="margin-top:7px"><span class="c on" data-act="priceone" data-v="${w.start}|${w.ret||''}" style="font-size:11px;padding:3px 11px">💰 בדוק מחיר מדויק עכשיו</span></div></div><div class="fc-price"><div class="v" style="font-size:19px">≈ ${curFmt(per)}</div><div class="k">הערכה</div></div></div>`;
      } else {
        // אין מחיר ואין טיסה מוגדרת — רק סימון שהחלון מתומחר ברקע (בלי כפתור "הזמן" חסר-משמעות)
        cards = `<div class="fcard"><div class="fc-main"><div class="fc-carrier"><span class="skel skel-logo"></span><span class="skel skel-line"></span></div><div class="fc-times" style="color:var(--mut-2)"><span class="skel skel-line sm"></span></div></div><div class="fc-price"><div class="v"><span class="skel skel-price"></span></div></div></div>`;
      }
    } else {
    cards = `<div class="fcard"><div class="fc-main"><div class="fc-times" style="color:var(--mut-2)">לא נמצא מחיר כרגע — ייתכן תקלת רשת רגעית.</div>${fallbackV}<div style="margin-top:7px"><span class="c on" data-act="rerun" style="font-size:11px;padding:3px 11px">↻ נסה שוב</span></div></div><div class="fc-price"><div class="v" style="font-size:16px;color:var(--mut-2)">—</div><div class="k">בקישור</div>${_bookBtns(kLink)}</div></div>`;
    }
  }
  // בלוק השילובים — מקופל כברירת מחדל, נפתח בלחיצה
  let mixedBlock='';
  if(isoFam && mixedVis.length){
    const mkey=wkey+'|mix', openM=_expandedMixed.has(mkey);
    const per=v=>Math.round(v/Math.max(1,STATE.adults||1));
    const cheapPure=vis.reduce((m,o)=>(o.price!=null&&o.price<m)?o.price:m,Infinity);
    const cheapMix =mixedVis.reduce((m,o)=>(o.price!=null&&o.price<m)?o.price:m,Infinity);
    const saveTxt=(isFinite(cheapPure)&&isFinite(cheapMix)&&cheapMix<cheapPure)?` · זול ב-${curFmt(per(cheapPure-cheapMix))}`:'';
    const mShown=openM?mixedVis.slice(0,5):[];
    mixedBlock=`<div class="mixwrap">
      <div class="wgmore"><span class="c ${openM?'on':''}" data-act="expandmixed" data-v="${mkey}" style="font-size:11.5px;padding:5px 13px">${openM?'הסתר שילובים ▲':`🔀 שילובים עם חברות אחרות · ${mixedVis.length}${saveTxt} ▼`}</span></div>
      ${mShown.map(fl=>flightCard(w,fl,dest,kLink,oneway,false)).join('')}
    </div>`;
  }
  let hiddenLine='';
  // כשכרטיס הפסילה כבר אומר את זה — אין טעם לחזור עליו שורה מתחת
  const _rejShown = !vis.length && allOpts.some(o=>o&&o.price!=null) && !!_rejectReason(allOpts,ms);
  if(_rejShown) hiddenLine='';
  else if(hiddenCount>0) hiddenLine=`<div class="rhidden">🕯️🕯️ עוד ${hiddenCount} ${hiddenCount===1?'טיסה':'טיסות'} בחלון זה סמוכות מדי לשבת <span class="c on" data-act="allowshab" style="font-size:10px;padding:2px 8px;margin-inline-start:4px">הצג טיסות שבת</span></div>`;
  else if(STATE.allowShabbat){ const shabShown=vis.filter(o=>o._shabV&&o._shabV.forbidden).length; if(shabShown>0) hiddenLine=`<div class="rhidden">🕯️🕯️ ${shabShown} ${shabShown===1?'טיסה':'טיסות'} בשבת מוצגות <span class="c on" data-act="allowshab" style="font-size:10px;padding:2px 8px;margin-inline-start:4px">הסתר טיסות שבת</span></div>`; }
  const showCmp = !STATE.openJaw && exitsFor(dest) && w.price!=null;
  return `<div class="wgroup ${rank===1?'win':''}${w._motzei?' motzei':''}${w._priced?'':' pending'}">
    <div class="wghead">
      <span class="wgrank">${w._motzei?'🌙':rank}</span>
      <div class="wgttl"><bdi><b>${(dest===STATE.destination?destDisplayName():cleanCityName(dest))}</b></bdi> <span class="sm">· <bdi>${c.cc}</bdi></span> · ${oneway?`<bdi>${fmt(w.start)}</bdi> · כיוון אחד ←`:`<bdi>${fmt(w.start)}</bdi> ← <bdi>${fmt(w.ret)}</bdi> · <bdi>${w.nights} לילות</bdi>`}${seasonLabelHtml(c.cc,dest,w.start,w.ret)}</div>
      ${headTags.length?`<div class="rcrit wghtags">${headTags.join('')}</div>`:''}
    </div>
    ${calTags.length?`<div class="rtags">${calTags.join('')}</div>`:''}${w.band?bandHtml(w.band):''}
    <div class="wgtip" data-tipkey="${w.start}|${w.ret||''}"></div>
    <div class="wgflights">${cards}${mixedBlock}</div>
    ${hiddenLine}
    <div class="wgfoot">
      ${showCmp?`<span class="cmpbtn" data-cmp="${w.start}|${w.ret}">⇄ השווה שדות חזרה</span>`:''}
      <a class="allflights" href="${typeof kLink==='string'?kLink:kLink.avia}" target="_blank" rel="noopener" title="חלק מהטיסות (כמו Wizz ישיר במחיר בינוני) לא תמיד מוחזרות ע&quot;י ה-API — כאן תראה את כולן">🔎 כל הטיסות במסלול ←</a>
    </div>
  </div>`;
}

// This prompt is no longer sent. tf-translate stopped accepting a free prompt
// on 9 Nov 2026 (it was an open LLM proxy on Yossi's key); it holds this same
// text as kosherFlyPrompt() and the page now sends only {kind,text,today}.
// Kept as the readable reference - CHANGE IT IN THE EDGE, not here.
function buildPrompt(text){
  const today=new Date().toISOString().slice(0,10);
  return `תרגם בקשת חיפוש טיסות/תכנון חופשה חופשית ל-JSON. החזר אך ורק JSON תקין — בלי טקסט, בלי markdown.
התאריך היום: ${today}. כשמזוהה חודש/עונה בלי שנה — בחר את המופע העתידי הקרוב. אם צוינה שנה מפורשת ("2027", "שנת 2027") או "שנה הבאה", וגם שנה דו-ספרתית ("אוגוסט 27"→2027) — החל אותה על כל החודשים.
שדות:
- origin: IATA מוצא (ברירת מחדל "TLV")
- destination: IATA יעד, או "-" אם רוצה "לאן שהוא"/יעד חדש/לא צוין יעד, או "SKI" אם הבקשה על סקי/גלישה
- skiCountry: אם הבקשה על סקי וצוינה בה מדינה — שם המדינה בעברית ("איטליה", "אוסטריה", "בולגריה", "צרפת", "שווייץ", "גאורגיה", "סלובניה"). אחרת "" ‏. אל תמציא מדינה שלא נכתבה
- months: מערך "YYYY-MM" של כל החודשים הרלוונטיים. עונות: חורף=דצמבר+ינואר+פברואר+מרץ (עונת הסקי), אביב=מרץ+אפריל+מאי, קיץ=יוני+יולי+אוגוסט, סתיו=ספטמבר+אוקטובר+נובמבר. חלקי עונה: "תחילת/ראשית X"=החודש הראשון, "אמצע X"=החודש האמצעי, "סוף/שלהי X"=החודשיים האחרונים (למשל "סוף הקיץ"→יולי+אוגוסט, "סוף החורף"→פברואר+מרץ, "תחילת החורף"→דצמבר). אם לא צוין זמן — []
- fromDate / toDate: אם צוין טווח תאריכים לועזי מפורש עם ימים ("10 בינואר עד 15 בחודש", "מ-3.1 עד 9.1", "10-15 בפברואר") — "YYYY-MM-DD" לכל אחד. אחרת null לשניהם. חודש בלי ימים אינו טווח — השאר null ומלא רק months
- startDays: מערך ימי יציאה אפשריים כמספרים (ראשון=0, שני=1, שלישי=2, רביעי=3, חמישי=4, שישי=5, שבת=6). "מראשון"→[0], "יציאה בראשון"→[0]. אם לא צוין — []
- endDays: מערך ימי חזרה אפשריים באותו קידוד. "עד חמישי או שישי"→[4,5]. אם לא צוין — []
- nights: מספר לילות ("5 לילות"→5, "שבוע"→7) או טווח כמחרוזת ("שבוע עד 10 ימים"→"7-10", "בין 5 ל-8 לילות"→"5-8"), אחרת null. אם צוינו ימי יציאה וחזרה בלבד — השאר null
- mode: "dates" אם מבקשים רק לבדוק תאריכים/מתי כדאי/בלי טיסות/תכנון מול חגים; אחרת "flights"
- avoidPeriods: מערך תקופות להימנע מהן, מתוך: threeweeks (שלושת השבועות/בין המצרים), ninedays (תשעת הימים), tisha (תשעה באב), omer (ספירת העומר), fast (צומות), beinhazmanim (בין הזמנים), chanuka, purim, cholhamoed (חול המועד), lag (ל"ג בעומר). "בלי צומות"→["fast"], "לא בבין הזמנים"→["beinhazmanim"]. אם לא צוין — []
- preferPeriods: מערך תקופות שדווקא רוצים (אותם ערכים). "דווקא בחול המועד"→["cholhamoed"]. אם לא צוין — []
- constraints: {"type":"airline","value":"IZ|LY|W4"} או {"type":"noShabbat"}
- scorers: {"name":"price|novelty|comfort","w":1-5}
- unsupported: קריטריונים בלי לבנה (חב״ד/ים/כשרות/מלון) — אל תמציא
- summary: ${(typeof TF_EN!=='undefined'&&TF_EN)?'a short summary in English of what was understood (the request may be in English)':'תקציר עברי קצר של מה שהובן'}
יעדים: בוקרשט=BUH אתונה=ATH סלוניקי=SKG טביליסי=TBS ירוואן=EVN לרנקה=LCA בודפשט=BUD פראג=PRG ברצלונה=BCN "ניו יורק"=JFK מילאנו=MIL רומא=ROM פריז=PAR לונדון=LON.
דוגמה — "מחפש חופשה מראשון עד חמישי במהלך חודשי החורף" ⇒ {"origin":"TLV","destination":"-","months":["2026-12","2027-01","2027-02"],"startDays":[0],"endDays":[4],"nights":null,"mode":"flights","constraints":[],"scorers":[{"name":"price","w":3}],"unsupported":[],"summary":"חופשה ראשון–חמישי בחורף, לפי מחיר"}
פלט: {"origin":"TLV","destination":"-","months":[],"startDays":[],"endDays":[],"nights":null,"mode":"flights","avoidPeriods":[],"preferPeriods":[],"constraints":[],"scorers":[],"unsupported":[],"summary":""}
הבקשה: "${text}"`;
}
// התרגום החכם עובר דרך פונקציית edge שמחזיקה את המפתח בצד השרת.
// (בעבר נקרא כאן ה-API של אנתרופיק ישירות מהדפדפן — בלי מפתח ועם חסימת CORS,
//  ולכן האתר החי נפל *תמיד* לתרגום המקומי.)
let LAST_TRANSLATE_ERR=null;
async function translateLive(text){
  LAST_TRANSLATE_ERR=null;
  const ctrl=new AbortController(); const to=setTimeout(()=>ctrl.abort(),22000);
  let r;
  try{ r=await fetch(TRANSLATE_URL,{method:"POST",headers:{"Content-Type":"application/json"},
    body:JSON.stringify({kind:"kosherfly",text:String(text).slice(0,600),today:new Date().toISOString().slice(0,10)}),signal:ctrl.signal}); }
  finally{ clearTimeout(to); }
  const d=await r.json().catch(()=>null);
  if(!r.ok||!d||!d.ok){ LAST_TRANSLATE_ERR=(d&&(d.error||d.detail))||("http "+r.status); throw new Error(LAST_TRANSLATE_ERR); }
  const I=d.intent;
  if(I&&typeof I==="object"){ I.summary=(I.summary||text); }
  return I;
}
function translateLocal(text){
  const t=text.toLowerCase(),I={origin:"TLV",destination:"-",months:[],startDays:[],endDays:[],nights:null,mode:"flights",avoidPeriods:[],preferPeriods:[],constraints:[],scorers:[],unsupported:[],summary:((typeof TF_EN!=='undefined'&&TF_EN)?"(local parsing) ":"(תרגום מקומי) ")+text};
  const has=w=>t.includes(w);
  if(has("ארקיע"))I.constraints.push({type:"airline",value:"IZ"});
  if(has("בלי שבת")||has("ימי חול"))I.constraints.push({type:"noShabbat"});
  if(has("חדש")||has("לא היינו"))I.scorers.push({name:"novelty",w:4});
  if(has("זול")||has("מחיר"))I.scorers.push({name:"price",w:3});
  if(has("נוח"))I.scorers.push({name:"comfort",w:2});
  if(has("בלי טיסות")||has("רק תאריכים")||has("תאריכים בלבד")||has("מתי כדאי")||has("מתי שווה"))I.mode="dates";
  const AV=[["fast",["צום","צומות","תענית"]],["threeweeks",["שלושת השבועות","שלשת השבועות","בין המצרים"]],["ninedays",["תשעת הימים"]],["tisha",["תשעה באב"]],["omer",["ספירת העומר","ספירה"]],["beinhazmanim",["בין הזמנים"]],["cholhamoed",["חול המועד","חוה\"מ"]],["chanuka",["חנוכה"]],["purim",["פורים"]],["lag",["ל\"ג בעומר"]]];
  const _avoidCue=has("ללא")||has("הימנע")||has("בלי ")||has("לא ב")||has("להימנע")||has("שלא יהיה");
  for(const [k,words] of AV){ for(const w of words){ if(has(w)){ if(has("דווקא ב"+w)||has("רוצים "+w)||has("כן "+w)){ if(!I.preferPeriods.includes(k))I.preferPeriods.push(k); } else if(_avoidCue){ if(!I.avoidPeriods.includes(k))I.avoidPeriods.push(k); } } } }
  for(const [iata,o] of Object.entries(CITY)){ if(o.ski) continue; if(has(o.he)) I.destination=iata; }
  if(has("סקי")||has("גלישה")||has("שלג")){
    I.destination="SKI";
    // מדינה שצוינה יחד עם סקי אינה נזרקת: SKI_DESTS מחזיק שם מדינה בעברית לכל יעד,
    // אז די להתאים את השאילתה מול אותם שמות. בלי זה "סקי באיטליה" החזיר גם בולגריה ורומניה.
    // שמות המדינות ברשימת האתרים הם כעת באנגלית, אז מתאימים מול השמות העבריים
    // (SKI_CC_EN ב-10-main) — וגם מול כל שם שמופיע ברשימה עצמה
    const _ccs=[...new Set(SKI_DESTS.map(d=>(CITY[d]&&CITY[d].cc)||'').filter(Boolean))];
    for(const cc of _ccs) if(has(cc)) I.skiCountry=cc;
    if(typeof SKI_CC_EN!=='undefined') for(const he of Object.keys(SKI_CC_EN)) if(has(he)) I.skiCountry=he;
  }
  // שנה מפורשת ("2027" / "שנת 2027") או "שנה הבאה" גוברות; אחרת — המופע העתידי הקרוב
  const _yrM=t.match(/20\d\d/); let _forcedY=_yrM?+_yrM[0]:null;
  if(!_forcedY){ // שנה דו-ספרתית: "אוגוסט 27" / "אוגוסט, 27" / "שנת 27" / "קיץ 27" — לא "ב-27 ליולי" (יום בחודש)
    const _y2=t.match(/שנת\s*(2[5-9])\b/)
      ||t.match(/(?:ינואר|פברואר|מרץ|אפריל|מאי|יוני|יולי|אוגוסט|ספטמבר|אוקטובר|נובמבר|דצמבר|קיץ|חורף|אביב|סתיו)[\s,]+(2[5-9])\b/)
      ||t.match(/(?<![בלהמ]־?-?\s?\d?)\b(2[5-9])\s*(?:,|$)/);
    if(_y2)_forcedY=2000+ +_y2[1]; }
  if(!_forcedY&&(has("שנה הבאה")||has("בשנה הבאה")))_forcedY=new Date().getFullYear()+1;
  if(_forcedY&&_forcedY<new Date().getFullYear())_forcedY=null;
  const _futureYM=mm=>{const now=new Date();const y=now.getFullYear();if(_forcedY)return _forcedY+"-"+String(mm).padStart(2,"0");return (mm>=now.getMonth()+1?y:y+1)+"-"+String(mm).padStart(2,"0");};
  const M={ינואר:1,פברואר:2,מרץ:3,אפריל:4,מאי:5,יוני:6,יולי:7,אוגוסט:8,ספטמבר:9,אוקטובר:10,נובמבר:11,דצמבר:12};
  for(const [he,mm] of Object.entries(M)){ if(has(he)) I.months.push(_futureYM(mm)); }
  const SEASONS={"חורף":[12,1,2,3],"קיץ":[6,7,8],"אביב":[3,4,5],"סתיו":[9,10,11]}; // חורף עד מרץ (עונת הסקי)
  const _seasonPart=(name,arr)=>{ // "סוף הקיץ" → אוגוסט בלבד
    const pre=w=>t.includes(w+" "+name)||t.includes(w+" ה"+name);
    if(pre("סוף")||pre("שלהי")) return arr.slice(-2); // שני החודשים האחרונים של העונה
    if(pre("אמצע")) return [arr[Math.floor((arr.length-1)/2)]];
    if(pre("תחילת")||pre("ראשית")||pre("בתחילת")) return [arr[0]];
    return arr;
  };
  for(const [he,list] of Object.entries(SEASONS)){ if(has(he)){
    const part=_seasonPart(he,list), crosses=list.includes(12)&&list.includes(1);
    part.forEach(mm=>{
      let ym=_futureYM(mm);
      // עונה חוצת-שנה: דצמבר שייך לשנה שלפני ינואר-מרץ של אותו חורף
      if(crosses&&mm===12&&part.length>1&&_forcedY) ym=(_forcedY-1)+"-12";
      I.months.push(ym);
    });
  } }
  I.months=[...new Set(I.months)].sort();
  // ימי שבוע: "מ<יום>" → יציאה, "עד <יום>" → חזרה, "או <יום>" מצטרף לאחרון שזוהה
  const DAYS={"ראשון":0,"שני":1,"שלישי":2,"רביעי":3,"חמישי":4,"שישי":5,"שבת":6,"מוצ\"ש":6,"מוצאי שבת":6};
  let lastList=null;
  // מזהה שם יום עם או בלי ה' בסוף ("ראשון" / "ראשונה"). כשמוסיפים ה', נ' סופית → נ' רגילה
  const _final={"ן":"נ","ם":"מ","ץ":"צ","ף":"פ","ך":"כ"};
  const dayHit=(phrase,he)=>{
    const heH=he.slice(0,-1)+(_final[he.slice(-1)]||he.slice(-1))+"ה"; // "ראשון"→"ראשונה"
    return t.includes(phrase+he+" ")||t.includes(phrase+he+",")||t.endsWith(phrase+he)
      ||t.includes(phrase+heH+" ")||t.includes(phrase+heH+",")||t.endsWith(phrase+heH)||t.includes(phrase+heH+"ת");
  };
  // יציאה נבדקת ראשונה וגוברת — כדי שיום לא ידלוף גם לחזרה
  const startPhr=["יציאה ב","יציאה ביום ","יציאה ","יוצאים ב","יוצאים ","לצאת ב","מיום ","מ"];
  const endPhr=["עד יום ","עד ","חזרה ב","חזרה ","לחזור ב","ל"];
  for(const [he,d] of Object.entries(DAYS)){
    let claimed=false;
    for(const ph of startPhr){ if(dayHit(ph,he)){ if(!I.startDays.includes(d))I.startDays.push(d); lastList=I.startDays; claimed=true; break; } }
    if(claimed) continue;
    for(const ph of endPhr){ if(dayHit(ph,he)){ if(!I.endDays.includes(d))I.endDays.push(d); lastList=I.endDays; break; } }
  }
  // המשך רשימה: "ראשון שני או שלישי" — ימים נוספים ברצף אחרי היום הראשון שזוהה (לא כפול ברשימה השנייה)
  if(lastList) for(const [he,d] of Object.entries(DAYS)){
    if(I.startDays.includes(d)||I.endDays.includes(d)) continue;
    if((t.includes("או "+he)||t.includes(", "+he)||t.includes(" "+he+" ")||t.includes(" "+he+","))&&(I.startDays.length||I.endDays.length)) lastList.push(d);
  }
  I.startDays.sort(); I.endDays.sort();
  // מספרי-מילים → ספרות (עותק לניתוח לילות בלבד)
  let tn=t; const WORDNUM={"שלושה":"3","ארבעה":"4","חמישה":"5","שישה":"6","שבעה":"7","שמונה":"8","תשעה":"9","עשרה":"10","שבועיים":"14 לילות","שבוע":"7"};
  for(const w in WORDNUM) tn=tn.split(w).join(WORDNUM[w]);
  const nr=tn.match(/(\d+)\s*(?:עד|-|–|ל)\s*-?(\d+)\s*(?:לילות|ימים)/); const nm=tn.match(/(\d+)\s*(?:לילות|ימים)/);
  if(nr)I.nights=nr[1]+"-"+nr[2]; else if(has("שבוע עד עשרה ימים")||has("שבוע עד 10"))I.nights="7-10"; else if(nm)I.nights=+nm[1]; else if(has("שבוע")&&!has("שבועיים"))I.nights=7; else if(has("שבועיים"))I.nights=14;
  if(has("חב"))I.unsupported.push('קרבה לחב"ד'); if(has("כשר"))I.unsupported.push("כשרות");
  if(!I.scorers.length)I.scorers.push({name:"price",w:3});
  return I;
}

/* ===== STATE (the single intent, edited by both entries) ===== */
/* למה לא נותרה אף טיסה להצגה בחלון זה. מחושב מהרשימה עצמה
   כדי שלא יוכל לצאת מסנכרון עם הסינון האמיתי. */
function _rejectReason(allOpts,ms){
  const priced=(allOpts||[]).filter(o=>o&&o.price!=null);
  if(!priced.length) return null;
  const stopsOk=priced.filter(o=>!(o.stops!=null&&o.stops>ms));
  if(!stopsOk.length) return {kind:'stops',n:priced.length};
  if(!STATE.allowShabbat){
    const ok=stopsOk.filter(o=>!(o._shabV&&o._shabV.forbidden));
    if(!ok.length) return {kind:'shabbat',n:stopsOk.length};
  }
  return null;
}
function _rejectCard(r){
  if(!r) return '';
  const shab=r.kind==='shabbat';
  const ttl=shab
    ? `\u05db\u05dc ${r.n} \u05d4\u05d8\u05d9\u05e1\u05d5\u05ea \u05d1\u05ea\u05d0\u05e8\u05d9\u05da \u05d6\u05d4 \u05e0\u05e4\u05e1\u05dc\u05d5 \u2014 \u05d8\u05d9\u05e1\u05d4 \u05d1\u05e9\u05d1\u05ea \u05d0\u05d5 \u05e6\u05de\u05d5\u05d3\u05d4 \u05dc\u05d4`
    : `\u05db\u05dc ${r.n} \u05d4\u05d8\u05d9\u05e1\u05d5\u05ea \u05d1\u05ea\u05d0\u05e8\u05d9\u05da \u05d6\u05d4 \u05e2\u05dd \u05d9\u05d5\u05ea\u05e8 \u05e2\u05e6\u05d9\u05e8\u05d5\u05ea \u05de\u05e9\u05d1\u05d9\u05e7\u05e9\u05ea`;
  const act=shab
    ? `<span class="c on" data-act="allowshab" style="font-size:11px;padding:3px 11px">\u05d4\u05e6\u05d2 \u05d0\u05d5\u05ea\u05df \u05d1\u05db\u05dc \u05d6\u05d0\u05ea</span>`
    : `<span class="c on" data-act="maxstops" data-v="1" style="font-size:11px;padding:3px 11px">\u05d0\u05e4\u05e9\u05e8 \u05e2\u05e6\u05d9\u05e8\u05d4 \u05d0\u05d7\u05ea</span>`;
  return `<div class="fcard"><div class="fc-main"><div class="fc-times" style="color:var(--mut-2)">${shab?'\ud83d\udd6f\ufe0f':'\u2708'} ${ttl}</div><div style="margin-top:7px">${act}</div></div><div class="fc-price"><div class="v" style="font-size:16px;color:var(--mut-2)">\u2014</div><div class="k">\u2014</div></div></div>`;
}
const STATE={origin:"TLV",destination:"-",departMonth:"2026-07",noShabbat:false,airline:null,
  scorers:{price:3,novelty:0,comfort:0},unsupported:[],summary:"",
  skiNights:7, skiFromISO:"2027-01-01", flexNights:7, flexStartDow:null, flexShabbat:"any",
  fromDate:"2026-07-05", toDate:"2026-07-10", dateMode:"exact", months:["2026-07"], includeStops:false, maxStops:0, sortBy:"price", adults:2, children:0, infants:0, panelOpen:false, altCurrency:"", jewishMode:"mark", profile:"teacher", hideFasts:false, openJaw:false, outAirport:"", flexDays:0, allowShabbat:false, shabbatTime:true, marginBefore:3, marginAfter:3, candleMin:20, havdalah:"deg85", friThreshold:"sunrise", advOpen:false, calOpen:false, calView:"", calPick:null, destLabel:"", paxOpen:false, tripType:"round", sbarPop:null, originEdit:false, monthsShown:6, periodPrefs:defaultPeriodPrefs(), hiddenCarriers:[], onlyIsraeli:false, onlyNoShab:false};
// ברירת מחדל דינמית לתאריכים: שבוע מהיום ליציאה, שבועיים לחזרה (לא תאריכים מקובעים שעברו)
(function(){
  const iso=d=>d.toISOString().slice(0,10);
  const from=iso(new Date(Date.now()+21*864e5)), to=iso(new Date(Date.now()+26*864e5));
  STATE.fromDate=from; STATE.toDate=to; STATE.departMonth=from.slice(0,7); STATE.months=[from.slice(0,7)];
})();
const SAVE_KEY='tripfinder_saved_v1';
const SAVE_FIELDS=['origin','destination','destLabel','tripType','dateMode','months','fromDate','toDate','flexNights','flexStartDow','flexShabbat','includeStops','maxStops','sortBy','adults','children','infants','altCurrency','jewishMode','profile','hideFasts','openJaw','outAirport','flexDays','allowShabbat','shabbatTime','marginBefore','marginAfter','candleMin','havdalah','friThreshold','periodPrefs','lastSummary','pesachPrepDays','showHebDates','flexStartDows','flexEndDows','winSort'];
function loadSaved(){ try{ return JSON.parse(localStorage.getItem(SAVE_KEY)||'[]'); }catch(e){ return []; } }
function persistSaved(arr){ try{ localStorage.setItem(SAVE_KEY, JSON.stringify(arr)); }catch(e){} }
let SAVED=loadSaved();
let AC={q:'',matches:[],loading:false,err:''};
let _acTimer=null, _acSeq=0;
function customDestChip(){
  const d=STATE.destination;
  if(!d||d==='-'||d==='SKI'||d==='variable') return '';
  if(DEST_CHOICES.some(x=>x[0]===d)) return '';
  const c=CITY[d]; if(!c&&!STATE.destLabel) return '';
  const nm=STATE.destLabel||(c&&c.he)||d;
  return `<span class="c anchor on" data-act="dest" data-v="${d}">${nm}${/^[A-Z]{3}$/.test(d)?` (${d})`:''}</span>`;
}
function acResultsHtml(){
  let h='';
  if(AC.matches&&AC.matches.length) h+='<div class="aclist">'+AC.matches.map((m,i)=>`<span class="acitem" data-acpick="${i}">${m.name}${m.iata?` (${m.iata})`:''}${m.sub?` · ${m.sub}`:''}</span>`).join('')+'</div>';
  if(AC.err) h+=`<div class="note" style="color:var(--amber)">${AC.err}</div>`;
  return h;
}
function renderACResults(){
  const box=document.getElementById('acresults'); if(box) box.innerHTML=acResultsHtml();
  const st=document.getElementById('acstatus'); if(st) st.textContent=AC.loading?'מחפש…':'';
  document.querySelectorAll('#acresults [data-acpick]').forEach(el=>el.onclick=()=>onAct('acpick',el.dataset.acpick));
}
function onAcType(val){
  AC.q=val;
  if(_acTimer) clearTimeout(_acTimer);
  const q=val.trim();
  if(q.length<2){ AC.matches=[]; AC.err=''; AC.loading=false; renderACResults(); return; }
  AC.loading=true; renderACResults();
  _acTimer=setTimeout(()=>{ liveSuggest(q); }, 400);
}
async function liveSuggest(q){
  const my=++_acSeq; AC.err='';
  let sendQ=q;
  if(/[\u0590-\u05FF]/.test(q)){ const en=heToEn(q); if(en) sendQ=en; }
  try{
    const r=await fetch(RAPID_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({suggest:true,q:sendQ})});
    if(my!==_acSeq) return;
    if(r.ok){ const j=await r.json(); AC.matches=(j&&j.ok&&j.matches)?j.matches:[]; if(!AC.matches.length)AC.err='לא נמצאו התאמות. נסה באנגלית או קוד IATA.'; }
    else { AC.matches=[]; AC.err='החיפוש נכשל כרגע (עומס). נסה שוב.'; }
  }catch(e){ if(my!==_acSeq) return; AC.matches=[]; AC.err='שגיאת רשת. נסה שוב.'; }
  AC.loading=false; renderACResults();
}
// ---- open-jaw exit-airport autocomplete (second instance) ----
let OJAC={q:'',matches:[],loading:false,err:''};
let _ojTimer=null, _ojSeq=0;
function ojResultsHtml(){
  let h='';
  if(OJAC.matches&&OJAC.matches.length) h+='<div class="aclist">'+OJAC.matches.map((m,i)=>`<span class="acitem" data-ojpick="${i}">${m.name}${m.iata?` (${m.iata})`:''}${m.sub?` · ${m.sub}`:''}</span>`).join('')+'</div>';
  if(OJAC.err) h+=`<div class="note" style="color:var(--amber)">${OJAC.err}</div>`;
  return h;
}
function renderOJResults(){
  const box=document.getElementById('ojresults'); if(box) box.innerHTML=ojResultsHtml();
  const st=document.getElementById('ojstatus'); if(st) st.textContent=OJAC.loading?'מחפש…':'';
  document.querySelectorAll('#ojresults [data-ojpick]').forEach(el=>el.onclick=()=>onAct('ojpick',el.dataset.ojpick));
}
function onOjType(val){
  OJAC.q=val;
  if(_ojTimer) clearTimeout(_ojTimer);
  const q=val.trim();
  if(q.length<2){ OJAC.matches=[]; OJAC.err=''; OJAC.loading=false; renderOJResults(); return; }
  OJAC.loading=true; renderOJResults();
  _ojTimer=setTimeout(()=>{ liveSuggestOJ(q); }, 400);
}
async function liveSuggestOJ(q){
  const my=++_ojSeq; OJAC.err='';
  let sendQ=q;
  if(/[\u0590-\u05FF]/.test(q)){ const en=heToEn(q); if(en) sendQ=en; }
  try{
    const r=await fetch(RAPID_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({suggest:true,q:sendQ})});
    if(my!==_ojSeq) return;
    if(r.ok){ const j=await r.json(); OJAC.matches=(j&&j.ok&&j.matches)?j.matches.filter(m=>m.iata):[]; if(!OJAC.matches.length)OJAC.err='לא נמצא שדה מתאים. נסה באנגלית או קוד IATA.'; }
    else { OJAC.matches=[]; OJAC.err='החיפוש נכשל כרגע (עומס). נסה שוב.'; }
  }catch(e){ if(my!==_ojSeq) return; OJAC.matches=[]; OJAC.err='שגיאת רשת. נסה שוב.'; }
  OJAC.loading=false; renderOJResults();
}
function saveName(){
  if(STATE.lastSummary) return STATE.lastSummary.slice(0,90); // שאילתה חופשית — שומרים את ה"הבנתי"
  const d=destDisplayName();
  const when=STATE.dateMode==='month'?STATE.months.map(m=>monthLabel(m)).join(','):STATE.dateMode==='exact'?STATE.fromDate:(STATE.fromDate+'–'+STATE.toDate);
  return d+' · '+when+(STATE.openJaw&&STATE.outAirport?(' ← '+STATE.outAirport):'');
}
function doSave(){
  const snap={name:saveName()};
  SAVE_FIELDS.forEach(f=>snap[f]=STATE[f]);
  if(CITY[STATE.destination]) snap._destCity=CITY[STATE.destination];
  if(STATE.outAirport && CITY[STATE.outAirport]) snap._outCity=CITY[STATE.outAirport];
  // מניעת כפילות: אם כבר קיים חיפוש זהה (יעד+תאריכים+מצב) — לא שומרים שוב
  const sig=x=>[x.destination,x.dateMode,x.fromDate,x.toDate,(x.months||[]).join(','),x.tripType,x.name].join('|');
  const mine=sig(snap);
  const dup=SAVED.findIndex(x=>sig(x)===mine);
  if(dup>=0){ STATE.savedOpen=true; renderPanel(); return; } // כבר שמור — פותח את הרשימה במקום כפילות
  SAVED.push(snap); persistSaved(SAVED); STATE.savedOpen=true; renderPanel();
}
function loadSearch(i){
  const s=SAVED[i]; if(!s)return;
  SAVE_FIELDS.forEach(f=>{ if(s[f]!==undefined) STATE[f]=s[f]; });
  // heal any save that carries a nonsensical date span (e.g. the old 5.7→31.8 / 57-night default),
  // regardless of dateMode — month-mode saves kept those stale fromDate/toDate and the calendar shows them
  if(STATE.fromDate && STATE.toDate){
    const n=Math.round((Date.parse(STATE.toDate)-Date.parse(STATE.fromDate))/864e5);
    if(!(n>0) || n>30) STATE.toDate=_jAddDays(STATE.fromDate,5);
  }
  if(s._destCity && s.destination) CITY[s.destination]=s._destCity;
  if(s._outCity && s.outAirport) CITY[s.outAirport]=s._outCity;
  // legacy saves (entityId dest, no label/city stored): recover a readable label from the saved name
  if(!STATE.destLabel && _codeEntity(STATE.destination) && s.name){
    const lbl=s.name.split(' · ').slice(0,-1).join(' · ').replace(/\s*[→←].*$/,'').trim();
    if(lbl) STATE.destLabel=lbl;
  }
  STATE.panelOpen=false; renderPanel();
}
function deleteSearch(i){ SAVED.splice(i,1); persistSaved(SAVED); renderPanel(); }
// a clean near-future date range, so "new search" never lands on stale/odd defaults
