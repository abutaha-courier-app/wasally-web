/* ===== admin: accounts & finance (integer math, single source: ORDERS) ===== */
const act=o=>o.st!=='cancel'&&o.st!=='rej';
function fin(){
  const O=ORDERS, D=O.filter(o=>o.st==='done');
  const rev=D.reduce((a,o)=>a+o.amt,0), fees=D.reduce((a,o)=>a+(o.fee||0),0);
  const comm=D.length*COMM;
  const pipeline=O.filter(o=>o.st==='new'||o.st==='late').reduce((a,o)=>a+o.amt,0);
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
    return {orders:d.filter(act).length,rev:dd.reduce((a,o)=>a+o.amt,0),fees:dd.reduce((a,o)=>a+(o.fee||0),0),comm:dd.length*COMM};};
  return {rev,fees,comm,net:rev-comm,pipeline,cashOut,cour:Object.values(cour).sort((a,b)=>b.amt-a.amt),
    part:Object.values(part).sort((a,b)=>b.sales-a.sales),today:win(T),week:win(D7),month:win(D30),
    doneCount:D.length};
}
function recon(){
  const O=ORDERS,D=O.filter(o=>o.st==='done');
  const byCour={};D.forEach(o=>{const k=o.cr||'بدون مندوب';byCour[k]=(byCour[k]||0)+o.amt;});
  const c1=[Object.values(byCour).reduce((a,b)=>a+b,0),D.reduce((a,o)=>a+o.amt,0)];
  const partSum=O.filter(act).reduce((a,o)=>a+(o.amt-(o.fee||0)),0);
  const c2=[partSum,O.filter(act).reduce((a,o)=>a+o.amt,0)-O.filter(act).reduce((a,o)=>a+(o.fee||0),0)];
  const commCour=D.length;const c3=[commCour*COMM,D.length*COMM];
  const cashUn=D.filter(o=>o.pay==='كاش'&&!o.settled);
  const courOwed=cashUn.reduce((a,o)=>a+(o.amt-COMM),0)-D.filter(o=>o.pay!=='كاش'&&!o.settled).length*COMM;
  const c4=[courOwed,cashUn.reduce((a,o)=>a+o.amt,0)-COMM*(cashUn.length+D.filter(o=>o.pay!=='كاش'&&!o.settled).length)];
  const c5=[D.reduce((a,o)=>a+(o.amt-(o.fee||0)),0),D.reduce((a,o)=>a+o.amt,0)-D.reduce((a,o)=>a+(o.fee||0),0)];
  const lines=[['إجمالي توريدات المناديب = إيراد الشركة',c1],
    ['مبيعات الشركاء = الطلبات ناقص التوصيل',c2],
    ['عمولات المناديب = عدد التسليمات × '+COMM,c3],
    ['كاش المناديب المعلّق = الكاش غير المصفّى',c4],
    ['صافي مبيعات التسليم = الإيراد ناقص رسوم التوصيل',c5]];
  const res=lines.map(([t,[a,b]])=>({t,a,b,ok:a===b}));
  return {ok:res.every(r=>r.ok),res};
}
window.__recon=recon;
function renderAMoney(){
  const F=fin(),R=recon(),el=$('#atab-money');
  el.innerHTML=`
  <div class="kpis">
    <div class="kpi t"><small>إيراد التسليمات</small><b>${money(F.rev)}</b></div>
    <div class="kpi"><small>رسوم التوصيل المحصّلة</small><b>${money(F.fees)}</b></div>
    <div class="kpi c"><small>عمولات المناديب</small><b>${money(F.comm)}</b></div>
    <div class="kpi t"><small>صافي الشركة</small><b>${money(F.net)}</b></div>
  </div>
  <div class="kpis">
    <div class="kpi a"><small>طلبات في الطريق (قيمة)</small><b>${money(F.pipeline)}</b></div>
    <div class="kpi a"><small>كاش معلّق عند المناديب</small><b>${money(F.cashOut)}</b></div>
    <div class="kpi"><small>تسليمات</small><b>${F.doneCount}</b></div>
    <div class="kpi"><small>عمولة/تسليم</small><b>${COMM} ج.م</b></div>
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
  renderMoneyCouriers(F);
}
function renderMoneyCouriers(F){
  const tb=$('#atab-money .card:nth-of-type(2) tbody');
  if(!tb)return;
  tb.innerHTML=F.cour.map(c=>{
    const comm=c.done*COMM;
    const owed=c.cashU-COMM*(c.unC+c.unO);
    return `<tr class="rlink" data-mc="${esc(c.n)}"><td><b>${esc(c.n)}</b></td><td>${c.done}</td>
    <td><b>${money(c.amt)}</b></td><td>${money(comm)}</td><td><b>${money(owed)}</b></td>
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
