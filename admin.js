/* ===== Wasally admin: shell, dashboard, orders CRUD ===== */
STLBL.cancel='ملغي';
const ASTL={new:'جديد',done:'تم التسليم',late:'مؤجل',rej:'مرفوض',cancel:'ملغي'};
let ATAB='dash';
function openModal(html){
  const m=$('#modal');$('#modalCard').innerHTML=html;m.classList.add('on');
  document.body.classList.add('lock');return $('#modalCard');
}
function closeModal(){$('#modal').classList.remove('on');document.body.classList.remove('lock');}
function fld(label,inner){return `<label class="fld"><span>${label}</span>${inner}</label>`;}
function selOpts(list,cur,label){return list.map(x=>`<option value="${esc(x)}" ${x===cur?'selected':''}>${label?label(x):esc(x)}</option>`).join('');}

function renderAdmin(){
  renderADash();
  const R={orders:renderAOrders,prods:renderAProds,rests:renderARests,zones:renderAZones,
    couriers:renderACouriers,custs:renderACusts,money:renderAMoney,map:renderAMap};
  if(R[ATAB])R[ATAB]();
}
function renderADash(){
  const t0=new Date();t0.setHours(0,0,0,0);
  const today=ORDERS.filter(o=>(o.ts||0)>=t0.getTime()&&o.st!=='cancel');
  const doneToday=today.filter(o=>o.st==='done');
  $('#aKpis').innerHTML=[
    ['أوردرات النهاردة',today.length,''],
    ['إيراد النهاردة',money(doneToday.reduce((a,o)=>a+o.amt,0)),'t'],
    ['مناديب نشطين',COURIERS.filter(c=>c.on).length+' من '+COURIERS.length,'c'],
    ['متوسط التوصيل','24 <em>دقيقة</em>','a']
  ].map(([l,v,c])=>`<div class="kpi ${c}"><small>${l}</small><b>${v}</b></div>`).join('');
  const max=Math.max(...CHART.map(c=>c.v));
  $('#chart').innerHTML=CHART.map(c=>`<div class="bar ${c.v===max?'peak':''}"><b>${c.v}</b><i style="height:${Math.round(c.v/max*100)}%"></i><span>${c.h}</span></div>`).join('');
  $('#zones').innerHTML=ZONES.map(z=>`<div class="zrow"><div><b>${esc(z.n)}</b> <span>· 25-35 دقيقة</span></div><b>${z.f} ج.م</b></div>`).join('');
  $('#liveCount').textContent=ORDERS.length+' طلب';
  $('#aTable').querySelector('tbody').innerHTML=ORDERS.slice(0,8).map(o=>`<tr data-oid="${esc(o.id)}" class="rlink">
    <td class="n">${esc(o.id)}</td><td>${esc(o.n)}</td><td>${esc(o.z||'')}</td><td>${esc(o.cr||'—')}</td>
    <td><b>${money(o.amt)}</b></td><td><span class="st ${o.st}">${ASTL[o.st]||o.st}</span></td></tr>`).join('');
  $('#aTable').querySelectorAll('[data-oid]').forEach(r=>r.onclick=()=>orderDrill(r.dataset.oid));
  $('#courierCount').textContent=COURIERS.length+' مناديب';
  $('#couriers').innerHTML=COURIERS.map(c=>{
    const d=ORDERS.filter(o=>o.cr===c.n&&o.st==='done').length;
    const open=ORDERS.filter(o=>o.cr===c.n&&o.st==='new').length;
    return `<div class="cour ${c.on?'':'off'}"><i></i>${esc(c.n)} <small>${c.on?'متصل':'غير متصل'} · ${open} جاري · ${d} اتسلّم</small></div>`;}).join('');
}

/* ---------- orders tab ---------- */
function orderDrill(id){
  const o=ORDERS.find(x=>String(x.id)===String(id));if(!o)return;
  openModal(`<div class="m-h"><b>أوردر ${esc(o.id)}</b><button class="x" onclick="closeModal()">✕</button></div>
    <div class="osum">
      <div><span>العميل</span><b>${esc(o.n)}</b></div>
      <div><span>الموبايل</span><b class="ltr">${esc(o.ph||'—')}</b></div>
      <div><span>العنوان</span><b>${esc(o.a)}</b></div>
      <div><span>المطعم/المتجر</span><b>${esc(o.r)}</b></div>
      <div><span>المنطقة</span><b>${esc(o.z||'—')}</b></div>
      <div><span>الإجمالي</span><b>${money(o.amt)} (شامل توصيل ${money(o.fee||0)})</b></div>
      <div><span>الدفع</span><b>${esc(o.pay)}</b></div>
      <div><span>الحالة</span><b>${ASTL[o.st]||o.st}</b></div>
      <div><span>المندوب</span><b>${esc(o.cr||'لم يُوزّع')}</b></div>
      <div><span>ملاحظات</span><b>${esc(o.nt||'—')}</b></div>
      <div><span>الوقت</span><b>${o.ts?new Date(o.ts).toLocaleString('ar-EG',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'—'}</b></div>
    </div>`);
}
function renderAOrders(){
  const el=$('#atab-orders');
  el.innerHTML=`<div class="card"><div class="card-h"><b>إدارة الطلبات</b>
    <button class="btn" id="addOrder">+ طلب يدوي</button></div>
    <div class="tablewrap"><table class="at"><thead><tr><th>#</th><th>العميل</th><th>المطعم</th><th>المبلغ</th><th>الدفع</th><th>الحالة</th><th>المندوب</th><th></th></tr></thead>
    <tbody>${ORDERS.map(o=>`<tr>
      <td class="n rlink" data-d="${esc(o.id)}">${esc(o.id)}</td>
      <td><b>${esc(o.n)}</b><br><small class="ltr">${esc(o.ph||'')}</small></td>
      <td>${esc(o.r)}</td><td><b>${money(o.amt)}</b></td><td>${esc(o.pay)}</td>
      <td><select class="isel" data-st-sel="${esc(o.id)}">${selOpts(Object.keys(ASTL),o.st,k=>ASTL[k])}</select></td>
      <td><select class="isel" data-cr-sel="${esc(o.id)}"><option value="">—</option>${selOpts(COURIERS.map(c=>c.n),o.cr)}</select></td>
      <td class="acts2"><button class="mbtn" data-oe="${esc(o.id)}">تعديل</button><button class="mbtn danger" data-od="${esc(o.id)}">حذف</button></td>
    </tr>`).join('')}</tbody></table></div></div>`;
  el.querySelectorAll('[data-st-sel]').forEach(s=>s.onchange=()=>{
    const o=ORDERS.find(x=>String(x.id)===s.dataset.stSel);o.st=s.value;
    dbUpd('orders',{id:String(o.id)},{status:o.st});toast('حالة '+o.id+' → '+ASTL[o.st]);renderCourier();});
  el.querySelectorAll('[data-cr-sel]').forEach(s=>s.onchange=()=>{
    const o=ORDERS.find(x=>String(x.id)===s.dataset.crSel);o.cr=s.value;
    dbUpd('orders',{id:String(o.id)},{courier:o.cr});toast('المندوب: '+(o.cr||'بدون'));renderCourier();});
  el.querySelectorAll('[data-oe]').forEach(b=>b.onclick=()=>orderForm(b.dataset.oe));
  el.querySelectorAll('[data-od]').forEach(b=>b.onclick=()=>{
    const o=ORDERS.find(x=>String(x.id)===b.dataset.od);
    confirmBox(`حذف الأوردر ${esc(o.id)} (${esc(o.n)}) نهائياً؟`,()=>{
      ORDERS.splice(ORDERS.indexOf(o),1);dbDel('orders',{id:String(o.id)});
      toast('اتحذف الأوردر '+o.id);renderAdmin();renderCourier();});});
  el.querySelectorAll('[data-d]').forEach(c=>c.onclick=()=>orderDrill(c.dataset.d));
  $('#addOrder').onclick=()=>orderForm(null);
}
function confirmBox(msg,fn){
  const c=openModal(`<div class="m-h"><b>تأكيد</b><button class="x" onclick="closeModal()">✕</button></div>
    <p style="margin:6px 0 14px">${msg}</p>
    <div class="m-acts"><button class="mbtn danger" id="cfYes">تأكيد</button><button class="mbtn" onclick="closeModal()">إلغاء</button></div>`);
  c.querySelector('#cfYes').onclick=()=>{closeModal();fn();};
}
function orderForm(id){
  const o=id?ORDERS.find(x=>String(x.id)===String(id)):null;
  const c=openModal(`<div class="m-h"><b>${o?'تعديل أوردر '+esc(o.id):'إضافة طلب يدوي'}</b><button class="x" onclick="closeModal()">✕</button></div>
    ${fld('اسم العميل',`<input id="mN" value="${o?esc(o.n):''}">`)}
    ${fld('الموبايل',`<input id="mPh" class="ltr" inputmode="numeric" maxlength="11" value="${o?esc(o.ph||''):''}">`)}
    ${fld('العنوان',`<input id="mA" value="${o?esc(o.a):''}">`)}
    <div class="frow">
      ${fld('المنطقة',`<select id="mZ">${ZONES.map(z=>`<option value="${esc(z.n)}" data-f="${z.f}" ${o&&o.z===z.n?'selected':''}>${esc(z.n)} · ${z.f} ج.م</option>`).join('')}</select>`)}
      ${fld('المطعم/المتجر',`<select id="mR">${selOpts(RESTS.map(r=>r.n),o?o.r:null)}</select>`)}
    </div>
    <div class="frow">
      ${fld('الإجمالي (ج.م)',`<input id="mAmt" class="ltr" type="number" min="0" step="1" value="${o?o.amt:''}">`)}
      ${fld('التوصيل (ج.م)',`<input id="mFee" class="ltr" type="number" min="0" step="1" value="${o?(o.fee||0):ZONES[0].f}">`)}
    </div>
    <div class="frow">
      ${fld('الدفع',`<select id="mPay">${selOpts(['كاش','أونلاين'],o?o.pay:'كاش')}</select>`)}
      ${fld('الحالة',`<select id="mSt">${selOpts(Object.keys(ASTL),o?o.st:'new',k=>ASTL[k])}</select>`)}
    </div>
    ${fld('المندوب',`<select id="mCr"><option value="">—</option>${selOpts(COURIERS.map(x=>x.n),o?o.cr:'')}</select>`)}
    ${fld('ملاحظات',`<input id="mNt" value="${o?esc(o.nt||''):''}">`)}
    <div class="err" id="mErr" hidden></div>
    <div class="m-acts"><button class="confirm" id="mSave">${o?'حفظ التعديلات':'إضافة الطلب'}</button></div>`);
  c.querySelector('#mZ').onchange=e=>{const opt=e.target.selectedOptions[0];c.querySelector('#mFee').value=opt.dataset.f;};
  c.querySelector('#mSave').onclick=()=>{
    const v=k=>c.querySelector(k).value.trim();
    const nm=v('#mN'),ph=v('#mPh').replace(/\D/g,''),ad=v('#mA'),amt=Math.round(+v('#mAmt')||0),fee=Math.round(+v('#mFee')||0);
    let msg='';
    if(nm.length<3)msg='اكتب اسم العميل';
    else if(ph&&!/^01\d{9}$/.test(ph))msg='رقم الموبايل 11 رقم ويبدأ بـ 01';
    else if(!ad)msg='اكتب العنوان';
    else if(amt<=0)msg='اكتب مبلغ صحيح';
    if(msg){const e=c.querySelector('#mErr');e.textContent=msg;e.hidden=false;return;}
    const vals={n:nm,ph:ph,a:ad,z:v('#mZ'),r:v('#mR'),amt:amt,fee:fee,pay:v('#mPay'),st:v('#mSt'),cr:v('#mCr'),nt:v('#mNt')};
    if(o){Object.assign(o,vals);dbUpd('orders',{id:String(o.id)},orderRow(o));}
    else{
      const ord={id:newOrderId(),...vals,settled:false,ts:Date.now()};
      ORDERS.unshift(ord);dbIns('orders',orderRow(ord));
      let cu=CUSTOMERS.find(x=>x.ph===ph);
      if(ph&&!cu){CUSTOMERS.push({id:Date.now(),n:nm,ph:ph});dbIns('customers',{name:nm,phone:ph});}
    }
    closeModal();toast(o?'تم حفظ التعديلات':'اتضاف الطلب');renderAdmin();renderCourier();
  };
}
document.addEventListener('click',e=>{if(e.target.id==='modal')closeModal();});
document.querySelectorAll('#aTabs button').forEach(b=>b.onclick=()=>{
  ATAB=b.dataset.atab;
  document.querySelectorAll('#aTabs button').forEach(x=>x.classList.toggle('on',x===b));
  ['dash','orders','money','prods','rests','zones','couriers','custs','map'].forEach(t=>{
    const el=$('#atab-'+t);if(el)el.hidden=(t!==ATAB);});
  renderAdmin();
});
