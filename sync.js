/* ===== Wasally sync + auth + live location (Supabase Auth, RLS) ===== */
const SUPA_URL='https://kjizkbhbnwjezxlemlda.supabase.co';
const SUPA_KEY='sb_publishable_jtWPPDaAZwV40sO_3AmaTg_WuyaLVkN';
let DB=null, SYNC_ON=false, ME=null, LOCS=[];
try{ if(window.supabase) DB=window.supabase.createClient(SUPA_URL,SUPA_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,lock:(name,to,fn)=>fn()}}); }catch(e){ DB=null; }

/* ---- الجلسة: بتتحفظ نسخة عندنا + بتترجع من نسخة المتصفح أو من التطبيق ----
   الهدف: الدخول يفضل شغال مهما حصل (خلفية، إغلاق، تشغيل من جديد)، ومينتهيش غير بالخروج اليدوي. */
const SESS_KEY='w_sess';
function saveSess(s){try{if(!s||!s.access_token)return;localStorage.setItem(SESS_KEY,JSON.stringify({a:s.access_token,r:s.refresh_token,e:(s.user&&s.user.email)||'',x:s.expires_at||0}));}catch(e){}}
function readSess(){try{return JSON.parse(localStorage.getItem(SESS_KEY)||'null');}catch(e){return null;}}
function bridgeSess(){try{if(window.WasallyBridge&&WasallyBridge.getAuth){const j=JSON.parse(WasallyBridge.getAuth()||'null');if(j&&j.access_token&&j.refresh_token)return {a:j.access_token,r:j.refresh_token,e:j.email||'',x:j.expires_at||0};}}catch(e){}return null;}
const LOGOUT_KEY='w_loggedout';
async function restoreSession(){
  if(!DB)return null;
  /* لو المستخدم خرج بنفسه: مفيش رجوع تلقائي للجلسة غير بعد دخول جديد */
  try{if(localStorage.getItem(LOGOUT_KEY)==='1')return null;}catch(e){}
  const grab=()=>{try{return [readSess(),bridgeSess()].filter(Boolean);}catch(e){return [];}};
  const attempt=async c=>{
    try{const r=await DB.auth.setSession({access_token:c.a,refresh_token:c.r});if(r&&r.data&&r.data.session){saveSess(r.data.session);return r.data.session;}}catch(e){}
    return null;
  };
  /* 1) نسختنا المحفوظة لو توكنها لسه صالح: رجّعها من غير تجديد (مفيش استهلاك لتوكن التجديد) */
  const now=Date.now()/1000;
  for(const c of grab()){ if(c.a&&c.x&&+c.x>now+60){const s=await attempt(c);if(s)return s;} }
  /* 2) نسخة مكتبة سوبابيز نفسها */
  try{const cur=await DB.auth.getSession();if(cur&&cur.data&&cur.data.session){saveSess(cur.data.session);return cur.data.session;}}catch(e){}
  /* 3) أي نسخة متاحة (جدّد لو محتاج) */
  for(const c of grab()){const s=await attempt(c);if(s)return s;}
  /* 4) استنى لحظة: ممكن تاب تاني/التطبيق لسه بيجدّد، وبعدها جرّب تاني بنسخة جديدة */
  await new Promise(r=>setTimeout(r,1600));
  for(const c of grab()){const s=await attempt(c);if(s)return s;}
  return null;
}
const mapOrder=o=>({id:String(o.id),n:o.name,ph:o.phone,a:o.address,z:o.zone,r:o.restaurant,
  amt:o.amount|0,fee:o.fee|0,pay:o.pay,st:o.status,cr:o.courier||'',nt:o.note||'',settled:!!o.settled,
  crAt:o.created_at?Date.parse(o.created_at):(o.ts?Date.parse(o.ts):null),lm:o.landmark||'',items:Array.isArray(o.items)?o.items.map(x=>({...x,name:x.name||x.n,n:x.n||x.name})):[],dlvAt:o.delivered_at?Date.parse(o.delivered_at):null,
  ts:o.ts?new Date(o.ts).getTime():Date.now(),lat:(o.lat==null?null:+o.lat),lng:(o.lng==null?null:+o.lng),lblr:o.location_label||'',uid:o.user_id||null});
const mapProduct=p=>({id:p.id,n:p.name,c:p.restaurant,cat:p.category,p:p.price|0,e:p.emoji,img:p.image||'',d:p.description||''});
const mapRest=r=>({id:r.id,n:r.name,e:r.emoji,r:r.rating,t:r.type,img:r.photo||'',ph:r.phone||'',area:r.area||''});
const mapZone=z=>({id:z.id,n:z.name,f:(z.fee==null?null:(z.fee|0)),cm:(z.commission==null?null:(z.commission|0))});
const mapCourier=c=>({id:c.id,n:c.name,ph:c.phone||'',on:!!c.online,s:''});
const mapCustomer=c=>({id:c.id,n:c.name,ph:c.phone,area:c.area||'',address:c.address||''});
const replaceArr=(arr,rows)=>{arr.splice(0,arr.length,...rows);};

/* ---- عمولة المندوب: commOf/commTotal معرّفين في app.js (بيتحمّل قبلنا) ---- */
STLBL.assigned='اتوزّع';STLBL.onway='في الطريق';STLBL.cancel=STLBL.cancel||'ملغي';
if(typeof ASTL!=='undefined'){ASTL.assigned='اتوزّع';ASTL.onway='في الطريق';}

const meFrom=s=>{const u=s&&s.user;if(!u)return null;const m=u.app_metadata||{};
  return {email:u.email,uid:u.id||'',role:m.role||'customer',courier:m.courier||'',phone:(u.email||'').split('@')[0],pwdAt:(u.user_metadata&&u.user_metadata.pwd_reset_at)||'',token:s.access_token,refresh:s.refresh_token,exp:s.expires_at};};

/* ---- alerts ---- */
let _ac=null;
function beep(){try{_ac=_ac||new (window.AudioContext||window.webkitAudioContext)();const o=_ac.createOscillator(),g=_ac.createGain();
  o.type='sine';o.frequency.value=880;g.gain.value=.08;o.connect(g);g.connect(_ac.destination);o.start();
  setTimeout(()=>{o.frequency.value=1175;},160);setTimeout(()=>{o.stop();},360);}catch(e){}}
function notify(title,body){try{if('Notification' in window&&Notification.permission==='granted')new Notification(title,{body,icon:'icon-180.png'});}catch(e){}}
function adminBanner(o){
  const p=$('#adminPanel');if(!p)return;let b=$('#newAlert');
  if(!b){b=document.createElement('div');b.id='newAlert';b.className='newalert';p.prepend(b);}
  b.innerHTML=`<span>🔔 أوردر جديد #${esc(o.id)} · ${esc(o.n)} · ${money(o.amt)}</span><button id="naGo">عرض</button><button id="naX">✕</button>`;
  b.hidden=false;
  $('#naGo').onclick=()=>{const t=document.querySelector('#aTabs [data-atab=orders]');t&&t.click();b.hidden=true;};
  $('#naX').onclick=()=>{b.hidden=true;};
  clearTimeout(b._t);b._t=setTimeout(()=>{b.hidden=true;},25000);
}
let SEEN=null, PREV={};
function checkAlerts(){
  if(!ME)return;
  const ids=new Set(ORDERS.map(o=>o.id));
  if(SEEN===null){SEEN=ids;PREV={};ORDERS.forEach(o=>PREV[o.id]=o.st);return;}
  const fresh=ORDERS.filter(o=>!SEEN.has(o.id));
  fresh.forEach(o=>{
    if(ME.role==='admin'||ME.role==='owner'){adminBanner(o);toast('🔔 أوردر جديد #'+o.id);notify('أوردر جديد #'+o.id,o.n+' · '+money(o.amt));beep();}
    else if(ME.role==='courier'){toast('🛵 أوردر جديد ليك #'+o.id);notify('أوردر جديد ليك',o.n);beep();}
  });
  if(ME.role==='customer')ORDERS.forEach(o=>{if(PREV[o.id]&&PREV[o.id]!==o.st){toast('طلبك #'+o.id+': '+(STLBL[o.st]||o.st));notify('طلبك #'+o.id,STLBL[o.st]||o.st);}});
  SEEN=ids;PREV={};ORDERS.forEach(o=>PREV[o.id]=o.st);
}

/* ---- data ---- */
let _sigP='',_sigR='',_sigO='';
const sigOf=(a,f)=>a.length+'#'+a.map(f).join(',');
function renderAllViews(){
  const sp=sigOf(PRODUCTS,p=>p.id+':'+p.p+':'+(p.img||'')+':'+p.n);
  const sr=sigOf(RESTS,r=>r.id+':'+r.n);
  const so=sigOf(ORDERS,o=>o.id+':'+o.st+':'+(o.cr||''));
  if(sp!==_sigP||sr!==_sigR){
    renderCats();renderRestaurants();renderProducts();renderMenuHead();_sigP=sp;_sigR=sr;
  }
  renderCartBar();
  if(typeof renderCourier==='function')renderCourier();
  try{renderGreet();}catch(e){}
  const adminOn=document.querySelector('#v-admin.on');
  if(typeof renderAdmin==='function'&&adminOn&&so!==_sigO){renderAdmin();}
  _sigO=so;
  renderTrack();
}
async function loadCatalog(){
  if(!DB)return;
  const [p,r,z]=await Promise.all([DB.from('products').select('*').order('id'),DB.from('restaurants').select('*').order('id'),DB.from('zones').select('*').order('id')]);
  if(!p.error)replaceArr(PRODUCTS,p.data.map(mapProduct));
  if(!r.error)replaceArr(RESTS,r.data.map(mapRest));
  if(!z.error){
    const rows=z.data||[];
    const ship=rows.find(r=>r.name==='__ship'), all=rows.find(r=>r.name==='__all');
    if(typeof SHIP_DEFAULT!=='undefined'){
      if(ship){SHIP_DEFAULT=ship.fee|0;SHIP_ROW_ID=ship.id;}else{SHIP_DEFAULT=null;SHIP_ROW_ID=null;}
      SHIP_ALL=!!all;SHIP_ALL_ROW_ID=all?all.id:null;
    }
    replaceArr(ZONES,rows.filter(r=>String(r.name||'').slice(0,2)!=='__').map(mapZone));
    try{const lb=document.getElementById('locName');if(lb)lb.textContent=ZONES[st.zone]?ZONES[st.zone].n:'';}catch(e){}
  }
}
async function loadPrivate(){
  if(!DB||!ME)return;
  const [o,c,cu,cl]=await Promise.all([DB.from('orders').select('*').order('ts',{ascending:false}),
    DB.from('couriers').select('*').order('id'),DB.from('customers').select('*').order('id'),
    DB.from('courier_closings').select('*')]);
  if(!o.error)replaceArr(ORDERS,o.data.map(mapOrder));
  if(!c.error)replaceArr(COURIERS,c.data.map(mapCourier));
  if(!cu.error)replaceArr(CUSTOMERS,cu.data.map(mapCustomer));
  if(cl&&!cl.error&&typeof CLOSINGS!=='undefined')replaceArr(CLOSINGS,(cl.data||[]).map(x=>({courier:x.courier,day:x.day,orders:x.orders_count,delivered:x.delivered_count,cash:x.cash,commission:x.commission,total:x.total,closedAt:x.closed_at,closedBy:x.closed_by})));
  await loadLocs();
}
async function loadLocs(){
  if(!DB||!ME)return;
  const r=await DB.from('courier_locations').select('*');
  if(!r.error)LOCS=r.data;
}
async function syncLoad(){
  if(!DB)return;
  try{
    await loadCatalog();
    if(ME)await loadPrivate(); else{replaceArr(ORDERS,[]);replaceArr(COURIERS,[]);replaceArr(CUSTOMERS,[]);LOCS=[];}
    SYNC_ON=true;renderAllViews();checkAlerts();
    try{if(typeof syncOnlineWatch==='function')syncOnlineWatch();}catch(e){}
    try{if(typeof checkNewOrders==='function')checkNewOrders();}catch(e){}
    const b=$('#syncChip'); if(b){b.textContent='● مباشر · متزامن';b.classList.add('live');}
  }catch(e){ console.warn('sync load failed',e); }
}
let _t=null,_kinds=new Set();
function onSignal(kind){
  _kinds.add(kind);clearTimeout(_t);
  _t=setTimeout(async()=>{
    const k=_kinds;_kinds=new Set();
    if(k.size===1&&k.has('loc')){await loadLocs();renderTrack();if(typeof ATAB!=='undefined'&&ATAB==='map')renderAMap();}
    else await syncLoad();
  },250);
}
let CH=null;
function subscribe(){
  if(!DB||!ME)return;unsubscribe();
  CH=DB.channel('w-sig').on('postgres_changes',{event:'INSERT',schema:'public',table:'signals'},m=>onSignal((m.new||{}).kind)).subscribe();
}
function unsubscribe(){if(CH){try{DB.removeChannel(CH);}catch(e){}CH=null;}}

/* ---- write helpers ---- */
const fail=(w,e)=>{console.warn('db',w,e);toast('تعذّر الحفظ: '+((e&&e.message)||'صلاحية'));};
function dbIns(table,row){ if(!DB)return Promise.resolve({}); return DB.from(table).insert(row).then(r=>{if(r.error)fail('insert '+table,r.error);return r;}); }
/* الجلسة لازم تكون سارية قبل أي كتابة: بنتأكد من التوكن قبل النداء */
async function ensureSession(){
  try{
    if(!DB)return false;
    const g=await DB.auth.getSession();
    if(g&&g.data&&g.data.session&&g.data.session.access_token)return true;
    const st=(typeof readSess==='function')?readSess():null;
    if(st&&st.a&&st.r){
      const r=await DB.auth.setSession({access_token:st.a,refresh_token:st.r});
      if(r&&r.data&&r.data.session)return true;
    }
    const b=(typeof bridgeSess==='function')?bridgeSess():null;
    if(b&&b.a&&b.r){
      const r2=await DB.auth.setSession({access_token:b.a,refresh_token:b.r});
      if(r2&&r2.data&&r2.data.session)return true;
    }
  }catch(e){}
  return false;
}
async function dbUpd(table,match,patch){
  if(!DB)return Promise.resolve({});
  const okSess=await ensureSession();
  if(!okSess){toast('جلستك مش سارية — اعمل خروج ودخول تاني');return {error:{message:'no-session'}};}
  return DB.from(table).update(patch).match(match).select('id').then(r=>{
    if(r.error){fail('update '+table,r.error);syncLoad();return r;}
    if(Array.isArray(r.data)&&r.data.length===0){
      /* مفيش صف اتغيّر: الصلاحية رفضت أو الجلسة مش شايلة هوية — بنقولها بالعربي بدل رجوع صامت */
      toast('مش قادرين نحفظ التغيير — اعمل خروج ودخول تاني بنفس الحساب');
      syncLoad();
    }
    return r;
  });
}
function dbDel(table,match){ if(!DB)return Promise.resolve({}); return DB.from(table).delete().match(match).then(r=>{if(r.error)fail('delete '+table,r.error);return r;}); }
const orderRow=o=>({id:String(o.id),name:o.n,phone:o.ph||'',address:o.a,zone:o.z,restaurant:o.r,
  amount:o.amt|0,fee:o.fee|0,pay:o.pay,status:o.st,courier:o.cr||'',note:o.nt||'',settled:!!o.settled,
  landmark:o.lm||'',items:Array.isArray(o.items)?o.items.map(x=>({id:x.id,name:x.name||x.n,n:x.n||x.name,q:x.q,p:x.p})):[],delivered_at:(o.st==='done'?(o.dlvAt?new Date(o.dlvAt).toISOString():new Date().toISOString()):null),
  ts:new Date(o.ts||Date.now()).toISOString(),created_at:new Date(o.ts||Date.now()).toISOString(),lat:(o.lat==null?null:+o.lat),lng:(o.lng==null?null:+o.lng),location_label:o.lblr||null});
const productRow=p=>({name:p.n,restaurant:p.c,category:p.cat,price:p.p|0,emoji:p.e,image:p.img||'',description:p.d||''});
const newOrderId=()=>'W'+Date.now().toString(36).toUpperCase();

/* ---- auth ---- */
const ROLE_VIEW={customer:'customer',courier:'courier',admin:'admin-dash',owner:'admin-dash'};
function bridgeAuth(){
  try{
    if(window.WasallyBridge&&ME){
      if(WasallyBridge.onAuth)WasallyBridge.onAuth(JSON.stringify({access_token:ME.token,refresh_token:ME.refresh,email:ME.email,role:ME.role,courier:ME.courier,expires_at:ME.exp}));
      if(WasallyBridge.requestFcmToken)WasallyBridge.requestFcmToken();
      /* كل تشغيل: لو التطبيق رجّع توكن قبل كده نعيد تسجيله — التوكن الميت مايفضلش مكانه */
      if(window.__fcmLast&&ME)saveFcmToken(window.__fcmLast);
      const pend=(function(){try{return localStorage.getItem('w_fcm');}catch(e){return null;}})();
      if(pend&&ME)saveFcmToken(pend);
    }
  }catch(e){}
}
window.__fcmToken=async function(token){
  if(!token)return;
  window.__fcmLast=token;
  try{localStorage.setItem('w_fcm',token);}catch(e){}
  if(!DB||!ME)return;
  await saveFcmToken(token);
};
/* التوكن بيتسجّل للحساب اللي داخل (بالدور)، والسيرفر هو اللي بيقرر مين يستقبل إيه:
   أوردر جديد → أدمن ومندوب بس. تغيّر حالة → صاحب الأوردر بس. */
const PUSH_ROLES=['admin','courier'];
async function saveFcmToken(token){
  try{
    if(!ME){try{localStorage.removeItem('w_fcm');}catch(e){}return;}
    /* صف واحد لكل جهاز: نشيل أي صف تاني بنفس التوكن، وبعدين نحدّث صف الحساب */
    await DB.from('device_tokens').delete().eq('token',token).neq('owner',ME.email);
    await DB.from('device_tokens').upsert({role:(ME.role==='owner'?'admin':ME.role),owner:ME.email,token:token,active:true,updated_at:new Date().toISOString()},{onConflict:'role,owner'});
    try{localStorage.setItem('w_fcm_owner',ME.email);localStorage.removeItem('w_fcm');}catch(e){}
  }catch(e){console.warn('fcm save',e);}
}
async function clearFcmToken(){
  try{
    const tok=localStorage.getItem('w_fcm_owner')||localStorage.getItem('w_fcm')||'';
    const owner=(ME&&ME.email)||'';
    /* مفيش مسح: بنعلّم الصف إنه مش نشط بس */
    if(DB&&owner)await DB.from('device_tokens').update({active:false}).eq('owner',owner);
    try{localStorage.removeItem('w_fcm_owner');localStorage.removeItem('w_fcm');}catch(e){}
  }catch(e){console.warn('fcm clear',e);}
}
function askNotif(){
  if(!('Notification' in window)||Notification.permission!=='default'||localStorage.getItem('w_notif'))return;
  localStorage.setItem('w_notif','1');
  const c=openModal(`<h3>تفعيل الإشعارات 🔔</h3><p class="mp">عشان نبلّغك فورًا بالأوردرات الجديدة وتغيّر حالة الطلب، وصلي محتاج إذن الإشعارات.</p>
    <div class="mact"><button class="mbtn gold" id="nOk">تفعيل</button><button class="mbtn" id="nNo">مش دلوقتي</button></div>`);
  $('#nOk').onclick=()=>{closeModal();try{Notification.requestPermission();}catch(e){}
    /* إعادة تسجيل التوكن مع كل تفعيل: التوكن الميت مايفضلش مكانه في الداتابيز */
    try{if(window.WasallyBridge&&WasallyBridge.requestFcmToken)WasallyBridge.requestFcmToken();}catch(e){}
    try{if(window.__fcmLast&&ME)saveFcmToken(window.__fcmLast);}catch(e){}};
  $('#nNo').onclick=closeModal;
}
async function afterLogin(){
  auth[ME.role]=true; if(ME.role==='owner')auth.admin=true;
  try{show(ROLE_VIEW[ME.role]);}catch(e){console.warn('show',e);}
  try{await syncLoad();}catch(e){console.warn('syncLoad after login',e);}
  try{subscribe();}catch(e){console.warn('subscribe',e);}
  try{bridgeAuth();}catch(e){}
  try{renderAllViews();}catch(e){console.warn('renderAllViews',e);}
  if(ME.role==='customer'){try{if(typeof st!=='undefined'&&st.form)st.form={n:'',ph:'',ad:'',nt:''};}catch(e){}try{await loadMyProfile();}catch(e){}try{var sh=document.getElementById('sheet');if(sh&&sh.classList.contains('on'))renderSheet();}catch(e){}}
  if(typeof watchMyOrders==='function')watchMyOrders();
  if(ME.role!=='customer')setTimeout(askNotif,1200);
}
function withTimeout(p,ms){return Promise.race([p,new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),ms))]);}
/* طلب استرجاع كلمة سر: بيتسجل للإدارة، ومفيش أي إيميل أو كود في النظام */
async function sendResetRequest(user){
  if(!DB)return {ok:false,msg:'مفيش اتصال بالسيرفر · اتأكد من النت' };
  try{
    const r=await DB.rpc('request_password_reset',{p_user:String(user||'').trim()});
    if(r&&!r.error&&r.data)return r.data;
    return {ok:false,msg:'مش قادرين نبعت الطلب · جرّب تاني'};
  }catch(e){return {ok:false,msg:'مش قادرين نبعت الطلب · جرّب تاني'};}
}
/* الأدمن بس: إنشاء حساب جديد بكلمة سر (لما الرقم مالوش حساب خالص) */
async function adminCreateAccount(user,newPw){
  if(!DB)return {ok:false,msg:'مفيش اتصال بالسيرفر'};
  try{
    const r=await DB.rpc('admin_create_account',{p_user:String(user||'').trim(),p_new:String(newPw||'')});
    if(r&&!r.error&&r.data)return r.data;
    return {ok:false,msg:'مش قادرين نعمل الحساب'};
  }catch(e){return {ok:false,msg:'مش قادرين نعمل الحساب'};}
}
/* الأدمن بس: تعيين كلمة سر جديدة لحساب بالرقم أو الإيميل */
async function adminResetPassword(user,newPw){
  if(!DB)return {ok:false,msg:'مفيش اتصال بالسيرفر'};
  try{
    const r=await DB.rpc('admin_reset_password',{p_user:String(user||'').trim(),p_new:String(newPw||'')});
    if(r&&!r.error&&r.data)return r.data;
    return {ok:false,msg:'مش قادرين نغيّر كلمة السر' };
  }catch(e){return {ok:false,msg:'مش قادرين نغيّر كلمة السر'};}
}
async function appLogin(role,user,pw,allowSignup){
  const BTN={customer:'#cLogin',courier:'#kLogin',admin:'#doLogin'};
  const ERR={customer:'#cErr',courier:'#kErr',admin:'#aErr'};
  const btn=$(BTN[role]),errEl=$(ERR[role]);
  const lbl=btn?btn.textContent:'دخول';
  const reset=()=>{if(btn){btn.disabled=false;btn.textContent=lbl;}};
  const fail=m=>{reset();if(errEl){errEl.textContent=m;errEl.hidden=false;}toast(m);};
  if(errEl){errEl.hidden=true;errEl.textContent='';}
  if(btn){btn.disabled=true;btn.textContent='جاري الدخول…';}
  if(!DB){fail('مفيش اتصال بالسيرفر، اتأكد من الإنترنت وحاول تاني');return;}
  const u=String(user||'').trim().toLowerCase();
  const ph=u.replace(/\D/g,'');
  const isPhone=/^01\d{9}$/.test(ph);
  /* اسم المستخدم ممكن يكون إيميل أو رقم موبايل — بنجرب الاحتمالات بالترتيب */
  const emails=u.indexOf('@')>=0?[u]
    :(isPhone?(role==='courier'?['c'+ph+'@wasally.app',ph+'@wasally.app']:[ph+'@wasally.app','c'+ph+'@wasally.app'])
      :[u+'@wasally.app',u]);
  const pws=[pw];
  if(isPhone&&/^\d{4}$/.test(pw))pws.push('w'+pw+ph); /* توافق مع حسابات العميل القديمة (كود 4 أرقام) */
  let r=null,badCreds=false;
  for(const em of emails){
    for(const p of pws){
      let t=null;
      try{t=await withTimeout(DB.auth.signInWithPassword({email:em,password:p}),12000);}
      catch(e){ if(e&&e.message==='timeout'){fail('السيرفر ماردّش على الدخول. اتأكد من الإنترنت وحاول تاني');return;} }
      if(t&&!t.error&&t.data&&t.data.session){r=t;break;}
      if(t&&t.error&&/invalid/i.test(t.error.message||''))badCreds=true;
    }
    if(r)break;
  }
  if(!r&&allowSignup&&badCreds&&isPhone){
    let sg=null;
    try{sg=await withTimeout(DB.auth.signUp({email:emails[0],password:pw}),12000);}catch(e){fail('تعذّر إنشاء الحساب، حاول تاني');return;}
    if(sg&&!sg.error&&sg.data&&sg.data.session)r={data:sg.data,error:null};
  }
  if(!r||!r.data||!r.data.session){fail('اسم المستخدم أو كلمة السر غلط');return;}
  let me=null;
  try{me=meFrom(r.data.session);}catch(e){}
  if(!me){fail('الحساب ده مش مظبوط، كلّم الإدارة');return;}
  ME=me;SEEN=null;
  try{localStorage.removeItem(LOGOUT_KEY);}catch(e){}
  try{saveSess(r.data.session);}catch(e){}
  try{await afterLogin();}catch(e){console.warn('afterLogin',e);}
  try{const stuck=document.querySelector('#v-clogin.on,#v-klogin.on,#v-admin.on');if(stuck)show(ROLE_VIEW[me.role]);}catch(e){}
  reset();
  toast(me.role!==role?('انت داخل كـ'+(me.role==='courier'?'مندوب':(me.role==='admin'?'إدارة':(me.role==='owner'?'المالك':'عميل')))+' · اتفتحت شاشتك')
    :(role==='admin'?'أهلاً بيك في لوحة تحكم وصلي':(role==='courier'?('أهلاً بيك يا '+((typeof ME!=='undefined'&&ME&&ME.courier)||'مندوب')):'أهلاً بيك في وصلي')));
}
/* بيانات العميل المحفوظة: بتتقرأ مرة عند الدخول وبتتستخدم في تعبئة فورم الطلب */
function prefillForm(){
  try{
    if(typeof st==='undefined'||!st.form||!ME||!ME.profile)return;
    /* بيانات الحساب هي الأصل: بتتحط في الفورم كل مرة بعد الدخول، مش بس لو الفورم فاضي */
    const p=ME.profile;
    st.form.n=p.n||'';
    st.form.ph=p.ph||'';
    st.form.ad=p.ad||'';
  }catch(e){}
}
/* ---- ترحيب باسم العميل الحقيقي من حسابه؛ لو مفيش اسم: ترحيب محايد من غير أي اسم ---- */
function custName(){
  try{
    if(!ME||ME.role!=='customer')return '';
    const n=ME.profile&&String(ME.profile.n||'').trim();
    return (n&&n.length>=2)?n:'';
  }catch(e){return '';}
}
function renderGreet(){
  try{
    const nm=custName();
    const t=document.getElementById('custHiName'),s=document.getElementById('custHiSub');
    if(t)t.textContent=nm?('أهلاً بيك يا '+nm):'أهلاً بيك في وصلي';
    if(s)s.textContent=nm?'اطلب اللي تحبه ويوصلك':'اطلب من مطاعم ومنتجات وصلي';
    const wt=document.getElementById('wnTitle'),ws=document.getElementById('wnSub');
    if(wt)wt.textContent=nm?('أهلاً بيك يا '+nm):'أهلاً بيك في وصلي';
    if(ws)ws.textContent='تطبيق وصلي للتوصيل';
    const kn=document.getElementById('kWhoName'),ks=document.getElementById('kWhoSub');
    if(kn)kn.textContent=(ME&&ME.role==='courier'&&ME.courier)?('أهلاً '+ME.courier):'أهلاً بيك';
    if(ks)ks.textContent='مندوب · وصلي';
  }catch(e){}
}
async function loadMyProfile(){
  if(!DB||!ME||ME.role!=='customer')return null;
  const myPh=String(ME.phone||'').replace(/\D/g,'');
  const take=c=>{
    if(!c)return false;
    ME.profile={n:c.name||'',ph:c.phone||'',ad:c.address||''};
    prefillForm();renderGreet();
    return true;
  };
  /* 1) الصف بتاع الحساب نفسه — بالـ user_id */
  try{
    if(ME.uid){
      const r=await DB.from('customers').select('name,phone,address').eq('user_id',ME.uid).limit(1);
      if(r&&!r.error&&r.data&&r.data.length&&take(r.data[0]))return ME.profile;
    }
  }catch(e){}
  /* 2) بالرقم بتاع الحساب */
  try{
    if(myPh.length>=10){
      const r=await DB.from('customers').select('name,phone,address').eq('phone',myPh).limit(1);
      if(r&&!r.error&&r.data&&r.data.length&&take(r.data[0]))return ME.profile;
    }
  }catch(e){}
  /* مفيش اسم متأكد منه → الترحيب المحايد، من غير أي اسم مخترع */
  try{if(ME.profile&&ME.profile.n){renderGreet();}}catch(e){}
  return ME.profile||null;
}
/* إنشاء حساب عميل جديد: اسم + اسم مستخدم (موبايل أو إيميل) + كلمة سر */
async function appSignup(user,pw,name,phone,address){
  if(!DB)return {error:'مفيش اتصال بالسيرفر'};
  const u=String(user||'').trim().toLowerCase();
  const ph=u.replace(/\D/g,'');
  const isPhone=/^01\d{9}$/.test(ph);
  const email=u.indexOf('@')>=0?u:(isPhone?ph+'@wasally.app':u+'@wasally.app');
  let sg=null;
  try{sg=await withTimeout(DB.auth.signUp({email,password:pw}),15000);}
  catch(e){return {error:'السيرفر ماردّش · جرّب تاني'};}
  if(sg&&sg.error){
    const m=(sg.error.message||'');
    if(/registered|exists/i.test(m))return {error:'الاسم ده مستخدم بالفعل · جرّب تدخل بيه'};
    return {error:'مش قادرين ننشئ الحساب · جرّب تاني'};
  }
  if(!sg||!sg.data||!sg.data.session)return {error:'الحساب اتعمل بس محتاج تأكيد · كلّم الإدارة'};
  let me=null;try{me=meFrom(sg.data.session);}catch(e){}
  if(!me)return {error:'حصلت مشكلة في الحساب · جرّب تاني'};
  ME=me;SEEN=null;
  try{localStorage.removeItem(LOGOUT_KEY);}catch(e){}
  try{saveSess(sg.data.session);}catch(e){}
  const phv=String(phone||'').replace(/\D/g,'')||(isPhone?ph:'');
  try{await DB.rpc('upsert_my_customer',{p_name:name||'',p_phone:phv,p_address:String(address||'')});}catch(e){}
  try{ME.profile={n:name||'',ph:phv,ad:String(address||'')};prefillForm();renderGreet();}catch(e){}
  try{await afterLogin();}catch(e){console.warn('afterLogin',e);}
  try{const stuck=document.querySelector('#v-clogin.on');if(stuck)show(ROLE_VIEW[me.role]);}catch(e){}
  toast(name?('أهلاً بيك في وصلي يا '+name):'أهلاً بيك في وصلي');
  return {ok:true};
}
async function authSignOut(){
  /* 1) علّم إن ده خروج يدوي — يمنع أي رجوع تلقائي للجلسة */
  try{localStorage.setItem(LOGOUT_KEY,'1');}catch(e){}
  try{stopShare();}catch(e){}
  try{unsubscribe();}catch(e){}
  /* 2) شيل توكن الإشعارات بتاع الحساب */
  try{await clearFcmToken();}catch(e){}
  /* 3) بلّغ التطبيق (WebView) يمسح نسخته من الجلسة */
  try{if(window.WasallyBridge&&WasallyBridge.onLogout)WasallyBridge.onLogout();}catch(e){}
  /* 4) امسح جلسة سوبابيز نفسها (محليًا) */
  try{if(DB)await DB.auth.signOut({scope:'local'});}catch(e){}
  /* 5) امسح نسختنا + أي أثر للتوكن في التخزين */
  try{localStorage.removeItem(SESS_KEY);}catch(e){}
  try{Object.keys(localStorage).filter(k=>k.startsWith('sb-')&&k.indexOf('-auth-token')>=0).forEach(k=>localStorage.removeItem(k));}catch(e){}
  try{sessionStorage.clear();}catch(e){}
  try{if(typeof st!=='undefined'&&st.form){st.form={n:'',ph:'',ad:'',nt:''};st.confirmed=null;}}catch(e){}
  ME=null;SEEN=null;Object.keys(auth).forEach(k=>auth[k]=false);
  replaceArr(ORDERS,[]);replaceArr(COURIERS,[]);replaceArr(CUSTOMERS,[]);LOCS=[];
  try{renderAllViews();}catch(e){}
}

/* ---- courier location sharing ---- */
const SHARE={wid:null,timer:null,order:null,last:null,sent:0};
function pushLoc(){
  if(!DB||!ME||ME.role!=='courier'||!SHARE.last)return;
  const now=Date.now();if(now-SHARE.sent<9000)return;SHARE.sent=now;
  const p=SHARE.last.coords;
  DB.from('courier_locations').upsert({courier:ME.courier,order_id:String(SHARE.order||''),lat:p.latitude,lng:p.longitude,accuracy:p.accuracy||null,updated_at:new Date().toISOString()},{onConflict:'courier'})
    .then(r=>{if(r.error)console.warn('loc',r.error);});
}
function startShare(orderId,quiet){
  if(!ME)return;
  SHARE.order=orderId;
  if(window.WasallyBridge&&WasallyBridge.startLocationShare){
    try{WasallyBridge.startLocationShare(SUPA_URL,SUPA_KEY,ME.token,'courier_locations',String(orderId));SHARE.native=true;return;}catch(e){}
  }
  if(!navigator.geolocation){setLocState('unsupported');toast('الجهاز مش بيدعم تحديد الموقع');return;}
  if(SHARE.wid!==null)return;
  const go=()=>{
    SHARE.wid=navigator.geolocation.watchPosition(p=>{SHARE.last=p;setLocState('granted');pushLoc();},
      e=>{setLocState(e&&e.code===1?'denied':'error');if(!quiet)toast('اسمح بالموقع عشان العميل يتابعك');stopShare(true);},{enableHighAccuracy:true,maximumAge:5000,timeout:20000});
    SHARE.timer=setInterval(pushLoc,15000);
  };
  if(quiet){go();return;}
  openModal(`<h3>مشاركة موقعك 📍</h3><p class="mp">وصلي هيشارك موقعك مع العميل أثناء التوصيل بس، وبيقف أول ما تسلّم الطلب.</p>
    <div class="mact"><button class="mbtn gold" id="lOk">موافق</button><button class="mbtn" id="lNo">لا</button></div>`);
  $('#lOk').onclick=()=>{closeModal();go();};$('#lNo').onclick=closeModal;
}
function stopShare(keepOrder){
  if(SHARE.wid!==null){try{navigator.geolocation.clearWatch(SHARE.wid);}catch(e){}SHARE.wid=null;}
  if(SHARE.timer){clearInterval(SHARE.timer);SHARE.timer=null;}
  if(SHARE.native){try{WasallyBridge.stopLocationShare();}catch(e){}SHARE.native=false;}
  SHARE.last=null;if(!keepOrder)SHARE.order=null;
}

/* ---- المندوب: متاح/مش متاح + لازم الموقع يكون شغال ---- */
function myCourierRow(){
  try{return (typeof COURIERS!=='undefined'&&COURIERS&&ME)?COURIERS.find(c=>(c.n||c.name)===ME.courier)||null:null;}catch(e){return null;}
}
function courierActiveOrder(){
  try{return !!(ME&&ORDERS.some(o=>o.cr===ME.courier&&(o.st==='assigned'||o.st==='onway')));}catch(e){return false;}
}
function geoPerm(){
  return new Promise(res=>{
    if(!navigator.geolocation)return res('unsupported');
    let done=false;const fin=v=>{if(!done){done=true;res(v);}};
    try{navigator.geolocation.getCurrentPosition(()=>fin('granted'),e=>fin(e&&e.code===1?'denied':'error'),{enableHighAccuracy:true,timeout:12000,maximumAge:0});}
    catch(e){fin('error');}
    setTimeout(()=>fin('timeout'),14000);
  });
}
/* ---- حالة إذن الموقع: بتظهر للمندوب على طول، مفيش سكوت ---- */
let LOCSTATE='unknown';
function setLocState(s){ try{ if(LOCSTATE===s)return; LOCSTATE=s; renderLocBanner(); }catch(e){} }
function renderLocBanner(){
  try{
    const box=document.getElementById('kLocBar');
    if(!box||typeof ME==='undefined'||!ME||ME.role!=='courier')return;
    const off=(LOCSTATE==='denied'||LOCSTATE==='unsupported'||LOCSTATE==='error'||LOCSTATE==='timeout');
    if(!off){box.hidden=true;box.innerHTML='';return;}
    const msg=LOCSTATE==='unsupported'?'الجهاز مش بيدعم تحديد الموقع — العميل مش هيشوفك على الخريطة.'
      :'الموقع مقفول — العميل مش هيشوفك على الخريطة. الأوردرات شغالة عادي.';
    box.hidden=false;
    box.innerHTML='<span>\u{1F4CD} '+msg+'</span><button id="kLocGo">اسمح بالموقع</button>';
    const b=document.getElementById('kLocGo');
    if(b)b.onclick=askLocation;
  }catch(e){}
}
async function askLocation(){
  if(LOCSTATE==='unsupported'){toast('الجهاز مش بيدعم تحديد الموقع');return;}
  const r=await geoPerm();
  if(r==='granted'){setLocState('granted');toast('الموقع شغال \u2713 العميل هيتابعك');try{startShare(SHARE.order||'',true);}catch(e){}return;}
  setLocState(r==='denied'?'denied':(r==='unsupported'?'unsupported':'error'));
  if(window.WasallyBridge&&WasallyBridge.openLocationSettings){try{WasallyBridge.openLocationSettings();return;}catch(e){}}
  locationHelpModal();
}
/* ملاحظة العميل تحت الخريطة: مفيش «لسه بيحدّد موقعه» للأبد */
function locNote(loc,fresh){
  if(fresh)return 'المندوب في الطريق ليك \u{1F6F5} · بيتحدّث تلقائي';
  if(loc&&loc.updated_at){
    const mins=Math.max(1,Math.round((Date.now()-new Date(loc.updated_at).getTime())/60000));
    return 'المندوب في الطريق ليك · آخر تحديث لموقعه من '+mins+' دقيقة';
  }
  return 'المندوب في الطريق ليك · مش بيشارك موقعه دلوقتي';
}
window.locNote=locNote;
function locationHelpModal(){
  const hasBridge=!!(window.WasallyBridge&&WasallyBridge.openLocationSettings);
  openModal(`<h3>لازم تشغّل الموقع 📍</h3><p class="mp">عشان تبقى متاح وتستقبل أوردرات لازم إذن الموقع يكون مفتوح في التطبيق. من غيره الإدارة مش هتعرف مكانك والعميل مش هيتابعك.</p>
    <div class="mact">${hasBridge?'<button class="mbtn gold" id="goSet">افتح إعدادات الموقع</button>':''}<button class="mbtn" id="goClose">تمام</button></div>`);
  const g=$('#goSet');if(g)g.onclick=()=>{try{WasallyBridge.openLocationSettings();}catch(e){}};
  const c=$('#goClose');if(c)c.onclick=closeModal;
}
async function setOnline(want){
  /* مفيش أي شرط موقع: المفتاح بيشتغل من غير إذن. الموقع اختياري للخريطة بس */
  if(!DB||!ME||ME.role!=='courier')return false;
  const sessOk=await ensureSession();
  if(!sessOk){toast('جلستك مش سارية — اعمل خروج ودخول تاني');return false;}
  try{
    const r=await DB.rpc('set_my_online',{p_online:!!want});
    if(r&&r.error){toast('مش قادرين نغيّر حالتك · جرّب تاني');return false;}
    if(r&&r.data===false){toast('حسابك مش مربوط بمندوب — كلّم الإدارة');return false;}
  }
  catch(e){toast('مش قادرين نغيّر حالتك · جرّب تاني');return false;}
  const row=myCourierRow();if(row)row.on=!!want;
  if(want)startShare(SHARE.order||'',true);
  else if(!courierActiveOrder())stopShare();
  renderCourier();if(typeof renderAdmin==='function')renderAdmin();
  toast(want?'انت متاح دلوقتي · بنبعت موقعك':'انت مش متاح · وقفنا استقبال الأوردرات');
  return true;
}
function syncOnlineWatch(){
  if(!ME||ME.role!=='courier')return;
  const row=myCourierRow();
  if((row&&row.on)||courierActiveOrder()){
    if(SHARE.wid===null&&!SHARE.native&&LOCSTATE!=='denied'&&LOCSTATE!=='unsupported'&&LOCSTATE!=='error')startShare(SHARE.order||'',true);
  }else stopShare();
}

/* ---- maps (Leaflet + CARTO dark) ---- */
const TILE='https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const TILE_ATTR='© OpenStreetMap';
const mk=()=>window.L&&L.divIcon({className:'mk',html:'🛵',iconSize:[34,34],iconAnchor:[17,17]});
let TM=null,TMK=null,AM=null,AMK={};
function mkMap(id){const m=L.map(id,{zoomControl:true,attributionControl:true}).setView([31.0409,31.3785],13);
  L.tileLayer(TILE,{maxZoom:19,attribution:TILE_ATTR}).addTo(m);return m;}
function renderTrack(){
  const card=$('#trackCard');if(!card)return;
  const act=(ME&&ME.role==='customer')?ORDERS.filter(o=>o.st==='onway'):[];
  if(!act.length){card.hidden=true;return;}
  card.hidden=false;const o=act[0];
  const loc=LOCS.find(l=>l.courier===o.cr);
  $('#trackSt').textContent='أوردر #'+o.id+' · المندوب '+o.cr;
  const fresh=loc&&(Date.now()-new Date(loc.updated_at).getTime())<10*60000;
  $('#trackNote').textContent=locNote(loc,fresh);
  if(!window.L)return;
  if(!TM){TM=mkMap('trackMap');}
  setTimeout(()=>TM.invalidateSize(),50);
  if(fresh){const ll=[loc.lat,loc.lng];
    if(!TMK)TMK=L.marker(ll,{icon:mk()}).addTo(TM);else TMK.setLatLng(ll);TM.setView(ll,15);}
}
function renderAMap(){
  const box=$('#atab-map');if(!box)return;
  if(!window.L){box.innerHTML='<div class="empty">الخريطة محتاجة اتصال بالإنترنت</div>';return;}
  if(!AM){box.innerHTML='<div id="adminMap"></div><div id="mapList" class="maplist"></div>';AM=mkMap('adminMap');}
  setTimeout(()=>AM.invalidateSize(),50);
  const live=LOCS.filter(l=>(Date.now()-new Date(l.updated_at).getTime())<10*60000);
  const seen={};
  live.forEach(l=>{const ll=[l.lat,l.lng];seen[l.courier]=1;
    const ord=ORDERS.find(o=>o.cr===l.courier&&o.st==='onway');
    const tip=l.courier+(ord?' · أوردر #'+ord.id:'');
    if(AMK[l.courier]){AMK[l.courier].setLatLng(ll).setTooltipContent(tip);}
    else AMK[l.courier]=L.marker(ll,{icon:mk()}).addTo(AM).bindTooltip(tip,{permanent:true,direction:'top'});});
  Object.keys(AMK).forEach(k=>{if(!seen[k]){AM.removeLayer(AMK[k]);delete AMK[k];}});
  if(live.length&&!AM._fit){AM.fitBounds(live.map(l=>[l.lat,l.lng]),{maxZoom:15,padding:[40,40]});AM._fit=1;}
  $('#mapList').innerHTML=live.length?live.map(l=>{const ord=ORDERS.find(o=>o.cr===l.courier&&o.st==='onway');
    return `<div class="mrow"><b>🛵 ${esc(l.courier)}</b><span>${ord?'أوردر #'+esc(ord.id)+' · '+esc(ord.n):'متاح بدون أوردر'}</span><small>${new Date(l.updated_at).toLocaleTimeString('ar-EG')}</small></div>`;}).join('')
    :'<div class="empty">مفيش مناديب بيشاركوا موقعهم دلوقتي</div>';
}

/* ---- startup: catalog for everyone, restore session ---- */
(async function init(){
  if(!DB)return;
  try{
    try{renderAllViews();}catch(e){}
    await loadCatalog();renderAllViews();
    const sess=await restoreSession();
    if(sess){
      ME=meFrom(sess);
      auth[ME.role]=true; if(ME.role==='owner')auth.admin=true;
      try{await syncLoad();}catch(e){}
      try{subscribe();}catch(e){}
      try{bridgeAuth();}catch(e){}
      try{if(ME.role==='customer'){try{if(typeof st!=='undefined'&&st.form)st.form={n:'',ph:'',ad:'',nt:''};}catch(e){}await loadMyProfile();try{var sh2=document.getElementById('sheet');if(sh2&&sh2.classList.contains('on'))renderSheet();}catch(e){}}}catch(e){}
      /* مهم: أي صفحة بتتفتح والدخول شغال لازم تفتح على شاشة صاحب الحساب،
         مش على شاشة دخول ولا على شاشة دور تاني */
      try{
        if(typeof guardRoute==='function'){if(!guardRoute()){/* الشاشة الحالية بتاعة الدور فعلاً */}}
        else show(ROLE_VIEW[ME.role]);
        try{if(typeof pwdChangedNotice==='function')setTimeout(pwdChangedNotice,600);}catch(e){}
      }catch(e){try{show(ROLE_VIEW[ME.role]);}catch(_){}}
    }else{ const b=$('#syncChip'); if(b){b.textContent='● مباشر · متزامن';b.classList.add('live');} }
  }catch(e){console.warn('init',e);}
})();
DB&&DB.auth.onAuthStateChange((ev,s)=>{
  if(s)saveSess(s);
  if(ME&&s){ME.token=s.access_token;ME.refresh=s.refresh_token;ME.exp=s.expires_at;if(ev==='TOKEN_REFRESHED'||ev==='SIGNED_IN')bridgeAuth();}
});

/* رجوع التطبيق من الخلفية: نجدّد التوكن فورًا ونحفظ النسخة، عشان مفيش جلسة تضيع */
document.addEventListener('visibilitychange',async()=>{
  if(document.visibilityState!=='visible'||!DB||!ME)return;
  try{
    const g=await DB.auth.getSession();
    if(g&&g.data&&g.data.session){saveSess(g.data.session);ME.token=g.data.session.access_token;ME.refresh=g.data.session.refresh_token;ME.exp=g.data.session.expires_at;bridgeAuth();}
    else{
      const r=await DB.auth.refreshSession();
      if(r&&r.data&&r.data.session){saveSess(r.data.session);ME.token=r.data.session.access_token;ME.refresh=r.data.session.refresh_token;ME.exp=r.data.session.expires_at;bridgeAuth();}
    }
  }catch(e){}
});

/* ---- تحديث تلقائي كل 15 ثانية (بجانب الريلتايم) للأدمن والمندوب ---- */
setInterval(async()=>{
  try{
    if(!DB||!ME)return;
    if(document.visibilityState!=='visible')return;
    if(ME.role!=='admin'&&ME.role!=='owner'&&ME.role!=='courier')return;
    await loadPrivate();
    renderAllViews();
    if(typeof checkNewOrders==='function')checkNewOrders();
  }catch(e){}
},15000);
