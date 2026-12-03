/* ===== admin: accounts & finance (integer math, single source: ORDERS) ===== */
const act=o=>o.st!=='cancel'&&o.st!=='rej';
function fin(){
  const O=ORDERS, D=O.filter(o=>o.st==='done');
  const rev=D.reduce((a,o)=>a+o.amt,0), fees=D.reduce((a,o)=>a+(o.fee||0),0);
  const comm=commTotal(D);
  const pipeline=O.filter(o=>o.st==='new'||o.st==='assigned'||o.st==='late').reduce((a,o)=>a+o.amt,0);
  const cashOut=D.filter(o=>o.pay==='كاش'&&!o.settled).reduce((a,o)=>a+o.amt,0);
  const cour=D.reduce((m,o)=>{const k=o.cr||'بدون مندوب';(m[k]=m[k]||{n:k,done:0,amt:0,cash:0,cashU:0,unC:0,unO:0});
    m[k].done++;m[k].amt+=o.amt;
    if(o.pay==='كاش'){m[k].cash+=o.amt;if(!o.settled){m[k].cashU+=o.amt;m[k].unC++;}}
    else if(!o.settled)m[k].unO++;
    return m;},{});
  const part=O.filter(act).reduce((m,o)=>{const k=o.r;(m[k]=m[k]||{n:k,orders:0,sales:0});
    m[k].orders++;m[k].sales+=o.amt-(o.fee||0);return m;},{});
  const t0=new Date();t0.setHours(0,0,0,0);const T=t0.getTime(),D7=T-7*864e5,D30=T-30*864e5;
  const win=w=>{const d=O.filter(o=>(o.ts||0)>=w);const dd=d.filter(o=>o.st==='done');
    return {orders:d.filter(act).length,rev:dd.reduce((a,o)=>a+o.amt,0),fees:dd.reduce((a,o)=>a+(o.fee||0),0),comm:commTotal(dd)};};
  return {rev,fees,comm,net:(comm==null?null:rev-comm),pipeline,cashOut,cour:Object.values(cour).sort((a,b)=>b.amt-a.amt),
    part:Object.values(part).sort((a,b)=>b.sales-a.sales),today:win(T),week:win(D7),month:win(D30),
    doneCount:D.length};
}
function recon(){
  const O=ORDERS,D=O.filter(o=>o.st==='done');
  const byCour={};D.forEach(o=>{const k=o.cr||'بدون مندوب';byCour[k]=(byCour[k]||0)+o.amt;});
  const c1=[Object.values(byCour).reduce((a,b)=>a+b,0),D.reduce((a,o)=>a+o.amt,0)];
  const partSum=O.filter(act).reduce((a,o)=>a+(o.amt-(o.fee||0)),0);
  const c2=[partSum,O.filter(act).reduce((a,o)=>a+o.amt,0)-O.filter(act).reduce((a,o)=>a+(o.fee||0),0)];
  const c3=[commTotal(D),D.reduce((a,o)=>a+commOf(o),0)];
  const cashUn=D.filter(o=>o.pay==='كاش'&&!o.settled);
  const commUn=commTotal(D.filter(o=>!o.settled));
  const courOwed=cashUn.reduce((a,o)=>a+o.amt,0)-commUn;
  const c4=[courOwed,cashUn.reduce((a,o)=>a+o.amt,0)-commTotal(D.filter(o=>!o.settled))];
  const c5=[D.reduce((a,o)=>a+(o.amt-(o.fee||0)),0),D.reduce((a,o)=>a+o.amt,0)-D.reduce((a,o)=>a+(o.fee||0),0)];
  const lines=[['إجمالي توريدات المناديب = إيراد الشركة',c1],
    ['مبيعات الشركاء = الطلبات ناقص التوصيل',c2],
    ['عمولات المناديب = مجموع عمولة كل أوردر حسب منطقته',c3],
    ['كاش المناديب المعلّق = الكاش غير المصفّى',c4],
    ['صافي مبيعات التسليم = الإيراد ناقص رسوم التوصيل',c5]];
  const res=lines.map(([t,[a,b]])=>({t,a,b,ok:a===b}));
  return {ok:res.every(r=>r.ok),res};
}
window.__recon=recon;
function renderAMoney(){
  const F=fin(),R=recon(),el=$('#atab-money');
  const _now=new Date();
  /* إغلاق اليوم: مصدر واحد — كل أوردرات النهاردة (بدون الملغي والمرفوض).
     العمولة بتتحسب على الأوردرات المسلّمة بس، والصفوف بتتقسم على كل الأوردرات
     فمجموع الصفوف = الإجمالي بالقرش. */
  const todayAll=ORDERS.filter(o=>isToday(o)&&o.st!=='cancel'&&o.st!=='rej');
  const tCount=todayAll.length, tValue=sumAmt(todayAll);
  const tDone=todayAll.filter(o=>o.st==='done');
  const tComm=commTotal(tDone);
  const names=[...new Set(todayAll.map(o=>o.cr||''))];
  const rows=names.map(nm=>{
    const os=todayAll.filter(o=>(o.cr||'')===nm), dn=os.filter(o=>o.st==='done');
    const cash=dn.filter(o=>o.pay==='كاش').reduce((a,o)=>a+(o.amt||0),0);
    return {nm:nm||'بدون مندوب',n:os.length,v:sumAmt(os),d:dn.length,cm:commTotal(dn),cash:cash};
  }).sort((a,b)=>b.v-a.v);
  const sumN=rows.reduce((a,r)=>a+r.n,0),sumV=rows.reduce((a,r)=>a+r.v,0),
        sumD=rows.reduce((a,r)=>a+r.d,0),sumC=rows.some(r=>r.cm==null)?null:rows.reduce((a,r)=>a+r.cm,0);
  const dayOk=(sumN===tCount&&sumV===tValue&&sumD===tDone.length&&sumC===tComm);
  const noFee=ZONES.filter(z=>!(z.f>0)).map(z=>z.n);
  const commUnset=ORDERS.filter(o=>o.st!=='cancel'&&o.st!=='rej'&&commOf(o)==null).length;
  const warnHtml=(noFee.length||commUnset)?`<div class="warnbox">⚠ ${noFee.length?`مناطق من غير سعر توصيل: <b>${noFee.map(esc).join('، ')}</b> — العميل مش هيقدر يطلب منها.`:''}${commUnset?`${noFee.length?' · ':''}<b>${commUnset}</b> أوردر عمولته غير محددة (منطقة من غير عمولة).`:''}</div>`:'';
  el.innerHTML=`
  <div class="card"><div class="card-h"><b>إغلاق اليوم · ${_now.toLocaleDateString('ar-EG')}</b><small>أرقام النهاردة بس</small></div>
    <div class="kpis">
      <div class="kpi t"><small>أوردرات النهاردة</small><b>${tCount}</b></div>
      <div class="kpi"><small>إجمالي القيمة</small><b>${money(tValue)}</b></div>
      <div class="kpi t"><small>اتسلّم</small><b>${tDone.length}</b></div>
      <div class="kpi c"><small>عمولة المسلّم</small><b>${commLbl(tComm)}</b></div>
    </div>
    ${warnHtml}
    <div class="tablewrap"><table class="at"><thead><tr><th>المندوب</th><th>أوردرات</th><th>القيمة</th><th>اتسلّم</th><th>كاش</th><th>العمولة</th><th>التقفيل</th></tr></thead><tbody>
    ${rows.map(r=>{const cl=CLOSINGS.find(c=>c.courier===r.nm&&c.day===dayKey());
      return `<tr><td><b>${esc(r.nm)}</b></td><td>${r.n}</td><td><b>${money(r.v)}</b></td><td>${r.d}</td><td>${money(r.cash)}</td><td>${commLbl(r.cm)}</td>
      <td>${r.nm==='بدون مندوب'?'—':(cl?'<b style="color:#7df0c4">✓ مقفلة</b>':`<button class="mbtn" data-close="${esc(r.nm)}">تقفيل</button>`)}</td></tr>`;}).join('')||'<tr><td colspan="7"><div class="empty">مفيش أوردرات النهاردة</div></td></tr>'}
    <tr style="border-top:2px solid rgba(224,169,43,.35)"><td><b>المجموع</b></td><td><b>${sumN}</b></td><td><b>${money(sumV)}</b></td><td><b>${sumD}</b></td><td><b>${money(rows.reduce((a,r)=>a+r.cash,0))}</b></td><td><b>${commLbl(sumC)}</b></td><td></td></tr>
    </tbody></table></div>
    <div class="recon"><div class="rrow ${dayOk?'ok':'bad'}"><span>${dayOk?'✓':'✗'} مجموع صفوف المناديب = إجمالي اليوم</span><b class="ltr">${sumN}/${tCount} · ${money(sumV)} · ${commLbl(sumC)}</b></div></div></div>
  <div class="kpis">
    <div class="kpi t"><small>إيراد التسليمات · كل الأيام</small><b>${money(F.rev)}</b></div>
    <div class="kpi"><small>رسوم التوصيل · كل الأيام</small><b>${money(F.fees)}</b></div>
    <div class="kpi c"><small>عمولات المناديب · كل الأيام</small><b>${commLbl(F.comm)}</b></div>
    <div class="kpi t"><small>صافي الشركة · كل الأيام</small><b>${F.net==null?'غير محدد':money(F.net)}</b></div>
  </div>
  <div class="kpis">
    <div class="kpi a"><small>طلبات في الطريق (قيمة) · كل الأيام</small><b>${money(F.pipeline)}</b></div>
    <div class="kpi a"><small>كاش معلّق عند المناديب · كل الأيام</small><b>${money(F.cashOut)}</b></div>
    <div class="kpi"><small>تسليمات</small><b>${F.doneCount}</b></div>
    <div class="kpi"><small>عمولات المناديب · كل الأيام</small><b>${commLbl(F.comm)}</b></div>
  </div>
  <div class="card"><div class="card-h"><b>الملخصات</b><small>اليوم / 7 أيام / 30 يوم</small></div>
    <div class="tablewrap"><table class="at"><thead><tr><th></th><th>طلبات</th><th>إيراد</th><th>توصيل</th><th>عمولات</th></tr></thead><tbody>
    ${[['اليوم',F.today],['آخر 7 أيام',F.week],['آخر 30 يوم',F.month]].map(([l,w])=>`<tr><td><b>${l}</b></td><td>${w.orders}</td><td><b>${money(w.rev)}</b></td><td>${money(w.fees)}</td><td>${money(w.comm)}</td></tr>`).join('')}
    </tbody></table></div></div>
  <div class="card"><div class="card-h"><b>حسابات المناديب</b><small>دوس للتفاصيل</small></div>
    <div class="tablewrap"><table class="at"><thead><tr><th>المندوب</th><th>تسليمات</th><th>إجمالي</th><th>عمولته</th><th>عليه للشركة</th><th></th></tr></thead><tbody>
    </tbody></table></div></div>
  <div class="card"><div class="card-h"><b>مبيعات الشركاء</b></div>
    <div class="tablewrap"><table class="at"><thead><tr><th>الشريك</th><th>طلبات</th><th>مبيعات (بدون التوصيل)</th></tr></thead><tbody>
    ${F.part.map(p=>`<tr><td><b>${esc(p.n)}</b></td><td>${p.orders}</td><td><b>${money(p.sales)}</b></td></tr>`).join('')}
    </tbody></table></div></div>
  <div class="card"><div class="card-h"><b>مراجعة الحسابات</b><small>${R.ok?'✓ كل الأرقام متطابقة':'⚠ في فرق'}</small></div>
    <div class="recon">${R.res.map(r=>`<div class="rrow ${r.ok?'ok':'bad'}"><span>${r.ok?'✓':'✗'} ${r.t}</span><b class="ltr">${money(r.a)} = ${money(r.b)}</b></div>`).join('')}</div></div>`;
  el.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>{
    const nm=b.dataset.close, r=rows.find(x=>x.nm===nm); if(!r)return;
    confirmBox(`تقفيل تقفيلة <b>${esc(nm)}</b> النهاردة؟<br><small>أوردرات ${r.n} · اتسلّم ${r.d} · كاش ${money(r.cash)} · عمولة ${commLbl(r.cm)} · الصافي ${r.cm==null?'غير محدد':money(r.cash-r.cm)}</small><br>بعد التقفيل أرقام اليوم بتتثبّت وشاشة المندوب بتبدأ يوم جديد.`,async()=>{
      const rr=await dbIns('courier_closings',{courier:nm,day:dayKey(),orders_count:r.n,delivered_count:r.d,cash:r.cash,commission:r.cm,total:r.cash-r.cm,closed_by:(typeof ME!=='undefined'&&ME&&ME.email)||'admin'});
      if(rr&&rr.error){toast('مش قادرين نقفل: '+String(rr.error.message||'').slice(0,40));return;}
      toast('اتقفلت تقفيلة '+nm);await syncLoad();renderAdmin();});
  });
  renderMoneyCouriers(F);
}
function renderMoneyCouriers(F){
  const tb=$('#atab-money .card:nth-of-type(2) tbody');
  if(!tb)return;
  tb.innerHTML=F.cour.map(c=>{
    const comm=commTotal(ORDERS.filter(o=>o.cr===c.n&&o.st==='done'));
    const owed=c.cashU-commTotal(ORDERS.filter(o=>o.cr===c.n&&o.st==='done'&&!o.settled));
    return `<tr class="rlink" data-mc="${esc(c.n)}"><td><b>${esc(c.n)}</b></td><td>${c.done}</td>
    <td><b>${money(c.amt)}</b></td><td>${commLbl(comm)}</td><td><b>${comm==null?'غير محدد':money(owed)}</b></td>
    <td class="acts2"><button class="mbtn" data-stl="${esc(c.n)}">تصفية</button></td></tr>`;}).join('');
  const el=$('#atab-money');
  el.querySelectorAll('[data-mc]').forEach(r=>r.onclick=e=>{
    if(e.target.dataset.stl)return;
    const n=r.dataset.mc;
    const os=ORDERS.filter(o=>(o.cr||'بدون مندوب')===n);
    openModal(`<div class="m-h"><b>${esc(n)}</b><button class="x" onclick="closeModal()">✕</button></div>
      <div class="osum">${os.map(o=>`<div><span>${esc(o.id)} · ${ASTL[o.st]||o.st} · ${esc(o.pay)}${o.settled?' · مصفّى':''}</span><b>${money(o.amt)}</b></div>`).join('')||'<div><span>لا طلبات</span><b>—</b></div>'}</div>`);});
  el.querySelectorAll('[data-stl]').forEach(b=>b.onclick=()=>{
    const n=b.dataset.stl;
    const un=ORDERS.filter(o=>(o.cr||'بدون مندوب')===n&&o.st==='done'&&!o.settled);
    if(!un.length){toast('مفيش مستحقات معلّقة');return;}
    confirmBox(`تصفية ${un.length} تسليمات مع ${esc(n)}؟`,()=>{
      un.forEach(o=>{o.settled=true;dbUpd('orders',{id:String(o.id)},{settled:true});});
      toast('تمت التصفية مع '+n);renderAdmin();});
  });
}

/* ---------- النسخ الاحتياطية (JSON) ---------- */
async function bkRows(){
  try{const r=await DB.from('backups').select('id,at,kind,note,counts').order('id',{ascending:false}).limit(15);
    return (r&&!r.error)?(r.data||[]):[];}catch(e){return [];}
}
function bkWhen(at){
  try{return new Date(at).toLocaleString('ar-EG',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});}catch(e){return String(at||'');}
}
function bkSummary(c){
  if(!c)return '';
  return 'أوردرات '+c.orders+' · شركاء '+c.restaurants+' · منتجات '+c.products+' · عملاء '+c.customers;
}
async function renderABk(){
  const el=$('#atab-bk'); if(!el)return;
  el.innerHTML=`<div class="card"><div class="card-h"><b>النسخ الاحتياطية</b><small>JSON</small></div>
    <div class="bkwrap"><button class="btn gold" id="bkNow">نسخة احتياطية دلوقتي</button>
    <p class="hint">النسخة بتشمل الطلبات والشركاء والمنتجات والعملاء والمناديب والمناطق. بتتعمل نسخة تلقائيًا قبل أي مسح، ونسخة يومية 5 الصبح. آخر 15 نسخة محفوظة.</p></div>
    <div class="bklist" id="bkList"><div class="empty">جاري التحميل…</div></div></div>`;
  const b=$('#bkNow'); if(b)b.onclick=()=>bkMake();
  await bkPaint();
}
async function bkPaint(){
  const box=$('#bkList'); if(!box)return;
  const rows=await bkRows();
  box.innerHTML=rows.length?rows.map(r=>`<div class="bkrow">
      <div><b>${bkWhen(r.at)}</b><small>${esc(bkKind(r.kind))} · ${bkSummary(r.counts)}</small></div>
      <button class="mbtn" data-bk="${r.id}">تنزيل</button></div>`).join(''):'<div class="empty">مفيش نسخ لسه</div>';
  box.querySelectorAll('[data-bk]').forEach(x=>x.onclick=()=>bkDownload(x.dataset.bk));
}
function bkKind(k){return k==='daily'?'تلقائية يومية':k==='auto-before-delete'?'قبل المسح':k==='manual'?'يدوية':(k||'');}
async function bkMake(){
  const b=$('#bkNow');
  if(b){if(b.dataset.busy)return;b.dataset.busy='1';b.textContent='بجهّز النسخة…';}
  try{
    const r=await DB.rpc('backup_snapshot',{p_kind:'manual',p_note:'زر الأدمن'});
    if(r&&r.error){toast('تعذّر عمل النسخة');}
    else{toast('تم عمل النسخة الاحتياطية ✓');await bkDownload(r.data,true);}
  }catch(e){toast('تعذّر عمل النسخة');}
  if(b){delete b.dataset.busy;b.textContent='نسخة احتياطية دلوقتي';}
  await bkPaint();
}
async function bkDownload(id,quiet){
  let payload=null;
  try{
    const r=await DB.from('backups').select('payload').eq('id',id).single();
    if(r&&!r.error&&r.data)payload=r.data.payload;
  }catch(e){}
  if(!payload){if(!quiet)toast('مش قادر أجيب النسخة');return;}
  const name='wasally-backup-'+id+'-'+new Date().toISOString().slice(0,10)+'.json';
  const text=JSON.stringify(payload,null,2);
  let link='';
  try{
    const up=await DB.storage.from('backups').upload(name,new Blob([text],{type:'application/json'}),{contentType:'application/json',upsert:true});
    if(!up||!up.error){const s=await DB.storage.from('backups').createSignedUrl(name,604800);if(s&&!s.error&&s.data)link=s.data.signedUrl;}
  }catch(e){}
  try{
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));a.download=name;
    document.body.appendChild(a);a.click();a.remove();
  }catch(e){}
  if(link){
    const box=$('#bkList');
    if(box){const d=document.createElement('div');d.className='bkrow';d.innerHTML=`<div><b>${esc(name)}</b><small>لينك تنزيل صالح 7 أيام</small></div><a class="mbtn" href="${esc(link)}" target="_blank" rel="noopener">افتح اللينك</a>`;box.prepend(d);}
    if(!quiet)toast('النسخة جاهزة للتنزيل');
  }else if(!quiet)toast('النسخة اتحملت');
}
