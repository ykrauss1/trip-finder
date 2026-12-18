const FUNC_URL="https://cdgqodtbdhsqkvcgcdlm.functions.supabase.co/flights-search";
const RAPID_OLD_URL="https://cdgqodtbdhsqkvcgcdlm.functions.supabase.co/flights-rapid";
const RAPID_GF_URL ="https://cdgqodtbdhsqkvcgcdlm.functions.supabase.co/Flights-gflights";
// ספק נתוני הטיסות הפעיל — נשמר ב-localStorage. 'gf'=Google Flights (חדש) · 'old'=Skyscanner (ישן). ברירת מחדל: Google Flights (הספק המתוקן והמוכח).
let FLIGHT_PROVIDER=(localStorage.getItem('tf_provider')||'gf');
let RAPID_URL=(FLIGHT_PROVIDER==='gf')?RAPID_GF_URL:RAPID_OLD_URL;
// The data-source switch was for us only (Yossi, 18.12): shown with ?dev=1, which is remembered.
const TF_DEV=(function(){try{const q=new URLSearchParams(location.search).get('dev');if(q==='1')localStorage.setItem('tf_dev','1');if(q==='0')localStorage.removeItem('tf_dev');return localStorage.getItem('tf_dev')==='1';}catch(e){return false;}})();
function tfSyncProviderBtn(){const b=document.getElementById('provBtn');if(!b)return;b.style.display=TF_DEV?'':'none';const gf=(FLIGHT_PROVIDER==='gf');b.textContent=gf?'מקור: Google Flights ✈️':'מקור: Skyscanner (ישן)';b.style.background=gf?'#1f6f5c':'#3a3f55';}
function tfToggleProvider(){FLIGHT_PROVIDER=(FLIGHT_PROVIDER==='gf')?'old':'gf';RAPID_URL=(FLIGHT_PROVIDER==='gf')?RAPID_GF_URL:RAPID_OLD_URL;localStorage.setItem('tf_provider',FLIGHT_PROVIDER);tfSyncProviderBtn();}
if(document.readyState==='loading'){ window.addEventListener('DOMContentLoaded',tfSyncProviderBtn); } else { tfSyncProviderBtn(); }
const TRANSLATE_URL="https://cdgqodtbdhsqkvcgcdlm.functions.supabase.co/tf-translate";
const JCAL_URL="https://cdgqodtbdhsqkvcgcdlm.functions.supabase.co/jcal";
let RAPID_DIAG="";
let RANK_DIAG=null;
const BASE_CUR='USD', BASE_SYM='$'; // מטבע המקור (מה שה-edge מחזיר)
let RATES={ILS:3.6, EUR:0.92}; // המרה מ-USD; ברירת מחדל סבירה עד שנטענים שערים חיים
let RATES_LIVE=false;
let LAST=null;
const _expandedWins=new Set(); // windows the user expanded to show all flights
const _expandedMixed=new Set(); // windows where the user opened the mixed-carrier combos block

/* חברות שאינן טסות בשבת — טבלה הניתנת לעריכה, לא קוד קשיח, כי המצב משתנה עם הזמן.
   k = מזהה לזיהוי בשם החברה כפי שהמקור מחזיר אותו (אנגלית, השוואת substring באותיות קטנות)
   s = 'no' אינה טסה בשבת · 'yes' טסה בשבת · '' לא ידוע (ואז אין שום סימון על הכרטיס) */
const SHAB_DEFAULT=[
  {k:'el al',     he:'אל על',     s:'no'},
  {k:'israir',    he:'ישראייר',   s:'no'},
  {k:'arkia',     he:'ארקיע',     s:'yes'},
  {k:'air haifa', he:'אייר חיפה', s:'yes'},
];
let SHAB_CAR=(function(){
  try{
    const j=JSON.parse(localStorage.getItem('tf_shabcar')||'null');
    if(Array.isArray(j)&&j.length){
      // הטבלה השמורה גוברת — אבל שתי השלמות בלבד, ואף אחת לא דורסת בחירה מפורשת שלך:
      // (1) חברה שנוספה לברירת המחדל וחסרה אצלך מתווספת
      // (2) רשומה שסומנה "לא ידוע" מקבלת את המעמד שהתברר מאז
      let changed=false;
      for(const d of SHAB_DEFAULT){
        const cur=j.find(x=>x&&x.k===d.k);
        if(!cur){ j.push({...d}); changed=true; }
        else if((cur.s===''||cur.s==null) && d.s){ cur.s=d.s; changed=true; }
      }
      if(changed){ try{ localStorage.setItem('tf_shabcar',JSON.stringify(j)); }catch(e){} }
      return j;
    }
  }catch(e){}
  return SHAB_DEFAULT.map(x=>({...x}));
})();
function saveShabCar(){ try{ localStorage.setItem('tf_shabcar',JSON.stringify(SHAB_CAR)); }catch(e){} }
