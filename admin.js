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


/* ===== صفحات مرقّمة موحّدة لكل جداول الأدمن ===== */
const PG={orders:1,prods:1,rests:1,couriers:1,custs:1};
const PG_SIZE=10;
function pgSlice(key,list){
  const total=list.length;
  const pages=Math.max(1,Math.ceil(total/PG_SIZE));
  let p=Math.round(+PG[key]||1);
  if(p>pages)p=pages; if(p<1)p=1;
  PG[key]=p;
  const from=(p-1)*PG_SIZE;
  return {rows:list.slice(from,from+PG_SIZE),pages:pages,p:p,from:from,total:total};
}
function pager(key,pg){
  const total=pg.total,p=pg.p,pages=pg.pages;
  const shown=pg.rows.length?`بيت عرض ${pg.from+1}–${pg.from+pg.rows.length} من ${total}`:`مفيش نتائج`;
  const info=`<div class="pginfo">${shown} · صفحة <b>${p}</b> من <b>${pages}</b></div>`;
  if(pages<=1)return `<div class="pagerwrap">${info}</div>`;
  const nums=[];const win=1;
  for(let i=1;i<=pages;i++){
    if(i===1||i===pages||Math.abs(i-p)<=win)nums.push(i);
    else if(nums[nums.length-1]!=='...')nums.push('...');
  }
  return `<div class="pagerwrap">${info}<div class="pager">
    <button class="pgbtn" data-pg="${key}" data-p="${p-1}" ${p===1?'disabled':''}>السابق</button>
    <div class="pgnums">${nums.map(n=>n==='...'?'<span class="pgdots">…</span>':`<button class="pgn ${n===p?'on':''}" data-pg="${key}" data-p="${n}">${n}</button>`).join('')}</div>
    <button class="pgbtn" data-pg="${key}" data-p="${p+1}" ${p===pages?'disabled':''}>التالي</button>
  </div></div>`;
}
function bindPager(root,key,redraw){
  root.querySelectorAll('[data-pg]').forEach(b=>{
    b.onclick=()=>{
      const p=+b.dataset.p;
      if(!p||p<1)return;
      PG[key]=p;
      redraw();
      try{const c=root.querySelector('.pager');if(c&&c.scrollIntoView)c.scrollIntoView({block:'nearest'});}catch(e){}
    };
  });
}

function renderAdmin(){
  try{const st=$('#aTabStaff');if(st)st.hidden=!(typeof ME!=='undefined'&&ME&&ME.role==='owner');}catch(e){}
  renderADash();
  const R={orders:renderAOrders,prods:renderAProds,rests:renderARests,zones:renderAZones,
    couriers:renderACouriers,custs:renderACusts,money:renderAMoney,bk:renderABk,
    staff:(typeof renderAStaff==='function'?renderAStaff:null)};
  if(R[ATAB])R[ATAB]();
}
function renderADash(){
  /* نفس تعريف تاب الحسابات بالحرف: النهاردة = بدون ملغي ومرفوض، والإيراد = المسلّم بس */
  const today=ORDERS.filter(o=>isToday(o)&&o.st!=='cancel'&&o.st!=='rej');
  const doneToday=today.filter(o=>o.st==='done');
  const withTime=doneToday.filter(o=>o.dlvAt);
  const avg=withTime.length?Math.round(withTime.reduce((a,o)=>a+(o.dlvAt-o.ts)/60000,0)/withTime.length):null;
  $('#aKpis').innerHTML=[
    ['أوردرات النهاردة',today.length,''],
    ['إيراد التسليمات النهاردة',money(doneToday.reduce((a,o)=>a+(o.amt||0),0)),'t'],
    ['مناديب نشطين',COURIERS.filter(c=>c.on).length+' من '+COURIERS.length,'c'],
    ['متوسط التوصيل',avg==null?'—':avg+' <em>دقيقة</em>','a']
  ].map(([l,v,c])=>`<div class="kpi ${c}"><small>${l}</small><b>${v}</b></div>`).join('');
  const ch=$('#chart');
  if(!today.length){ch.innerHTML='<div class="empty">مفيش طلبات النهاردة</div>';}
  else{
    const nowH=new Date().getHours();
    const hours=[];for(let h=Math.max(0,nowH-7);h<=nowH;h++)hours.push(h);
    const counts=hours.map(h=>today.filter(o=>new Date(o.ts).getHours()===h).length);
    const max=Math.max(1,...counts);
    ch.innerHTML=hours.map((h,i)=>`<div class="bar ${counts[i]===max&&max>0?'peak':''}"><b>${counts[i]}</b><i style="height:${Math.round(counts[i]/max*100)}%"></i><span>${h%12===0?12:h%12}${h<12?'ص':'م'}</span></div>`).join('');
  }
  $('#zones').innerHTML=ZONES.map(z=>`<div class="zrow"><div><b>${esc(z.n)}</b> <span>· ${feeLbl(z)} توصيل</span></div><b>${ORDERS.filter(o=>o.z===z.n&&o.st!=='cancel').length} طلب</b></div>`).join('');
  $('#liveCount').textContent=ORDERS.length+' طلب';
  const rows=ORDERS.slice(0,8);
  $('#aTable').querySelector('tbody').innerHTML=rows.length?rows.map(o=>`<tr data-oid="${esc(o.id)}" class="rlink">
    <td class="n">${esc(o.id)}</td><td>${esc(o.n)}</td><td class="src">${esc(o.r||'—')}</td><td>${esc(o.z||'')}</td><td>${esc(o.cr||'—')}${o.cr?courierMapBtn(o.cr):''}</td>
    <td><b>${money(o.amt)}</b></td><td><span class="st ${o.st}">${ASTL[o.st]||o.st}</span></td></tr>`).join(''):'<tr><td colspan="7"><div class="empty">مفيش أوردرات لسه</div></td></tr>';
  $('#aTable').querySelectorAll('[data-oid]').forEach(r=>r.onclick=()=>orderDrill(r.dataset.oid));
  try{const zc=$('#zoneCount');if(zc)zc.textContent=ZONES.length+' مناطق';}catch(e){}
  $('#courierCount').textContent=COURIERS.length+' مناديب';
  $('#couriers').innerHTML=COURIERS.map(c=>{
    const d=ORDERS.filter(o=>o.cr===c.n&&o.st==='done').length;
    const open=ORDERS.filter(o=>o.cr===c.n&&(o.st==='new'||o.st==='assigned'||o.st==='onway')).length;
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
      <div><span>المندوب</span><b>${esc(o.cr||'لم يُوزّع')}${o.cr?courierMapBtn(o.cr):''}</b></div>
      <div><span>العلامة</span><b>${esc(o.lm||'—')}</b></div>
      <div><span>الأصناف</span><b>${(o.items&&o.items.length)?o.items.map(x=>esc(x.name||x.n)+' × '+x.q).join('<br>'):'—'}</b></div>
      <div><span>ملاحظات</span><b>${esc(o.nt||'—')}</b></div>
      <div><span>الوقت</span><b>${o.ts?new Date(o.ts).toLocaleString('ar-EG',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'—'}</b></div>
    </div>`);
}
let OQ='',OST='',OREST='',ODATE='';
function ordFiltered(){
  return ORDERS.filter(o=>{
    if(OST&&o.st!==OST)return false;
    if(OREST&&o.r!==OREST)return false;
    if(ODATE){
      const d=new Date(o.ts); const p=n=>String(n).padStart(2,'0');
      if(`${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`!==ODATE)return false;
    }
    if(OQ){
      const q=OQ.toLowerCase();
      const hay=[o.id,o.n,o.ph,o.a,o.r,o.z,o.cr,o.nt].join(' ').toLowerCase();
      if(!hay.includes(q))return false;
    }
    return true;
  });
}
function renderAOrders(){
  const el=$('#atab-orders');
  const list=ordFiltered();
  const pg=pgSlice('orders',list);
  el.innerHTML=`<div class="card"><div class="card-h"><b>كل الطلبات (${list.length})</b>
    <button class="btn" id="addOrder">+ طلب يدوي</button></div>
    <div class="ofilters">
      <input id="oQ" class="osearch" placeholder="ابحث برقم الأوردر أو اسم العميل أو التليفون" value="${esc(OQ)}">
      <select id="oSt"><option value="">كل الحالات</option>${selOpts(Object.keys(ASTL),OST,k=>ASTL[k])}</select>
      <select id="oR"><option value="">كل الشركاء</option>${selOpts(RESTS.map(r=>r.n),OREST)}</select>
      <input id="oD" type="date" class="ltr" value="${esc(ODATE)}">
      <button class="mbtn" id="oClear">مسح الفلاتر</button>
    </div>
    <div class="tablewrap"><table class="at"><thead><tr><th>#</th><th>العميل</th><th>الشريك</th><th>المبلغ</th><th>الدفع</th><th>الحالة</th><th>المندوب</th><th></th></tr></thead>
    <tbody>${pg.rows.length?pg.rows.map(o=>`<tr>
      <td class="n rlink" data-d="${esc(o.id)}">${esc(o.id)}</td>
      <td><b>${esc(o.n)}</b><br><small class="ltr">${esc(o.ph||'')}</small></td>
      <td>${esc(o.r)}</td><td><b>${money(o.amt)}</b></td><td>${esc(o.pay)}</td>
      <td><select class="isel" data-st-sel="${esc(o.id)}">${selOpts(Object.keys(ASTL),o.st,k=>ASTL[k])}</select></td>
      <td><button class="mbtn asg ${o.cr?'ok2':''}" data-asg="${esc(o.id)}">${o.cr?('🛵 '+esc(o.cr)):'توزيع'}</button></td>
      <td class="acts2"><button class="mbtn" data-oe="${esc(o.id)}">تعديل</button><button class="mbtn danger" data-od="${esc(o.id)}">حذف</button></td>
    </tr>`).join(''):'<tr><td colspan="8"><div class="empty">مفيش أوردرات مطابقة</div></td></tr>'}</tbody></table></div>${pager('orders',pg)}</div>`;
  const q=el.querySelector('#oQ');
  q.oninput=()=>{OQ=q.value.trim();PG.orders=1;const keep=q.selectionStart;renderAOrders();const nq=$('#oQ');nq.focus();try{nq.setSelectionRange(keep,keep);}catch(e){}};
  el.querySelector('#oSt').onchange=e=>{OST=e.target.value;PG.orders=1;renderAOrders();};
  el.querySelector('#oR').onchange=e=>{OREST=e.target.value;PG.orders=1;renderAOrders();};
  el.querySelector('#oD').onchange=e=>{ODATE=e.target.value;PG.orders=1;renderAOrders();};
  el.querySelector('#oClear').onclick=()=>{OQ='';OST='';OREST='';ODATE='';PG.orders=1;renderAOrders();};
  el.querySelectorAll('[data-st-sel]').forEach(s=>s.onchange=async()=>{
    const o=ORDERS.find(x=>String(x.id)===s.dataset.stSel);if(!o)return;
    o.st=s.value;await dbUpd('orders',{id:String(o.id)},{status:o.st});
    toast('حالة '+o.id+' → '+ASTL[o.st]);await syncLoad();renderAdmin();});
  el.querySelectorAll('[data-asg]').forEach(b=>b.onclick=()=>assignOrder(b.dataset.asg));
  el.querySelectorAll('[data-oe]').forEach(b=>b.onclick=()=>orderForm(b.dataset.oe));
  el.querySelectorAll('[data-od]').forEach(b=>b.onclick=()=>{
    const o=ORDERS.find(x=>String(x.id)===b.dataset.od);if(!o)return;
    confirmBox(`حذف الأوردر <b>${esc(o.id)}</b> بتاع <b>${esc(o.n)}</b> نهائياً؟ هياخد نسخة JSON تلقائية قبل الحذف، وبعدها الأوردر يختفي من عند العميل والمندوب.`,async()=>{
      ORDERS.splice(ORDERS.indexOf(o),1);
      await dbDel('orders',{id:String(o.id)});
      toast('اتحذف الأوردر '+o.id);await syncLoad();renderAdmin();renderCourier();});});
  el.querySelectorAll('[data-d]').forEach(c=>c.onclick=()=>orderDrill(c.dataset.d));
  bindPager(el,'orders',renderAOrders);
  $('#addOrder').onclick=()=>orderForm(null);
}
function assignOrder(id){
  const o=ORDERS.find(x=>String(x.id)===String(id)); if(!o)return;
  const opts=COURIERS.map(c=>`<button class="asgrow ${o.cr===c.n?'on':''}" data-pick="${esc(c.n)}"><b>${esc(c.n)}</b><small>${esc(c.ph||'')}${c.on?' · متاح':' · مش متاح'}</small></button>`).join('');
  const m=openModal(`<div class="m-h"><b>توزيع الأوردر ${esc(o.id)}</b><button class="x" onclick="closeModal()">✕</button></div>
    <p class="mp">${esc(o.n)} · ${money(o.amt)} · ${esc(o.z||'')}</p>
    <div class="asglist">${opts||'<div class="empty">مفيش مناديب</div>'}</div>
    <div class="m-acts"><button class="mbtn" id="asgNone">بدون مندوب</button><button class="mbtn" onclick="closeModal()">إلغاء</button></div>`);
  const set=async(name)=>{
    o.cr=name;
    /* التوزيع على مندوب = قبول الطلب، فالعميل بيشوف «تم قبول الطلب» فورًا */
    const patch={courier:name};
    if(name&&o.st==='new'){o.st='assigned';patch.status='assigned';}
    await dbUpd('orders',{id:String(o.id)},patch);
    closeModal();
    toast(name?('اتوزّع على '+name):'الأوردر بقى بدون مندوب');
    await syncLoad();renderAdmin();
    try{if(typeof renderCourier==='function')renderCourier();}catch(e){}
  };
  m.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>set(b.dataset.pick));
  m.querySelector('#asgNone').onclick=()=>set('');
}
function confirmBox(msg,fn){
  const c=openModal(`<div class="m-h"><b>تأكيد</b><button class="x" onclick="closeModal()">✕</button></div>
    <p style="margin:6px 0 14px">${msg}</p>
    <div class="m-acts"><button class="mbtn danger" id="cfYes">تأكيد</button><button class="mbtn" onclick="closeModal()">إلغاء</button></div>`);
  c.querySelector('#cfYes').onclick=()=>{closeModal();fn();};
}
function orderForm(id){
  const o=id?ORDERS.find(x=>String(x.id)===String(id)):null;
  let items=(o&&Array.isArray(o.items))?o.items.map(x=>({...x})):[];
  const c=openModal(`<div class="m-h"><b>${o?'تعديل أوردر '+esc(o.id):'إضافة طلب يدوي'}</b><button class="x" onclick="closeModal()">✕</button></div>
    ${fld('اسم العميل',`<input id="mN" value="${o?esc(o.n):''}">`)}
    ${fld('الموبايل',`<input id="mPh" class="ltr" inputmode="numeric" maxlength="11" value="${o?esc(o.ph||''):''}">`)}
    ${fld('العنوان',`<input id="mA" value="${o?esc(o.a):''}">`)}
    <div class="frow">
      ${fld('العلامة المميزة',`<input id="mLm" value="${o?esc(o.lm||''):''}" placeholder="جنب مسجد النور">`)}
      ${fld('المنطقة',`<select id="mZ">${ZONES.map(z=>`<option value="${esc(z.n)}" data-f="${z.f==null?'':z.f}" ${o&&o.z===z.n?'selected':''}>${esc(z.n)} · ${feeLbl(z)}</option>`).join('')}</select>`)}
    </div>
    <div class="frow">
      ${fld('الشريك',`<select id="mR">${selOpts(RESTS.map(r=>r.n),o?o.r:null)}</select>`)}
      ${fld('الحالة',`<select id="mSt">${selOpts(Object.keys(ASTL),o?o.st:'new',k=>ASTL[k])}</select>`)}
    </div>
    <div class="m-sec">أصناف الطلب</div>
    <div class="iadd">
      <select id="mPick"></select>
      <input id="mQ" class="ltr" type="number" min="1" step="1" value="1">
      <button class="mbtn" id="mAddItem">أضف</button>
    </div>
    <div id="mItems" class="ilist"></div>
    <div class="frow">
      ${fld('التوصيل (ج.م)',`<input id="mFee" class="ltr" type="number" min="0" step="1" value="${o?(o.fee||0):ZONES[0].f}">`)}
      ${fld('الإجمالي (ج.م)',`<input id="mAmt" class="ltr" type="number" min="0" step="1" value="${o?o.amt:''}">`)}
    </div>
    <div class="frow">
      ${fld('الدفع',`<select id="mPay">${selOpts(['كاش','أونلاين'],o?o.pay:'كاش')}</select>`)}
      ${fld('المندوب',`<select id="mCr"><option value="">—</option>${selOpts(COURIERS.map(x=>x.n),o?o.cr:'')}</select>`)}
    </div>
    ${fld('ملاحظات',`<input id="mNt" value="${o?esc(o.nt||''):''}">`)}
    <div class="err" id="mErr" hidden></div>
    <div class="m-acts"><button class="confirm" id="mSave">${o?'حفظ التعديلات':'إضافة الطلب'}</button></div>`);
  const $c=s=>c.querySelector(s);
  const pick=$c('#mPick'),listEl=$c('#mItems'),amtIn=$c('#mAmt'),feeIn=$c('#mFee');
  function fillPick(){
    const r=$c('#mR').value;
    const ps=PRODUCTS.filter(p=>p.c===r);
    pick.innerHTML=ps.length?ps.map(p=>`<option value="${p.id}">${esc(p.n)} · ${p.p} ج.م</option>`).join(''):'<option value="">مفيش أصناف للشريك ده</option>';
  }
  function itemsSum(){return items.reduce((a,x)=>a+(x.q|0)*(x.p|0),0);}
  function renderItems(){
    listEl.innerHTML=items.length?items.map((x,i)=>`<div class="irow">
      <span class="iname">${esc(x.name||x.n)}</span>
      <input class="iq ltr" type="number" min="1" step="1" value="${x.q}" data-iq="${i}">
      <span class="ip">${money((x.q|0)*(x.p|0))}</span>
      <button class="mbtn danger" data-idel="${i}">✕</button></div>`).join(''):'<div class="ihint">مفيش أصناف — تقدر تسجّل الطلب بالمبلغ بس</div>';
    listEl.querySelectorAll('[data-iq]').forEach(inp=>inp.onchange=()=>{
      const i=+inp.dataset.iq;items[i].q=Math.max(1,Math.round(+inp.value||1));renderItems();autoAmt();});
    listEl.querySelectorAll('[data-idel]').forEach(b=>b.onclick=()=>{items.splice(+b.dataset.idel,1);renderItems();autoAmt();});
  }
  function autoAmt(){
    if(!items.length)return;
    amtIn.value=itemsSum()+Math.round(+feeIn.value||0);
  }
  fillPick();renderItems();autoAmt();
  $c('#mR').onchange=()=>{fillPick();};
  $c('#mZ').onchange=e=>{const opt=e.target.selectedOptions[0];feeIn.value=opt.dataset.f;autoAmt();};
  feeIn.onchange=autoAmt;
  $c('#mAddItem').onclick=()=>{
    const pid=pick.value; if(!pid)return;
    const p=PRODUCTS.find(x=>String(x.id)===String(pid)); if(!p)return;
    const q=Math.max(1,Math.round(+$c('#mQ').value||1));
    const ex=items.find(x=>String(x.id)===String(pid));
    if(ex)ex.q+=q; else items.push({id:p.id,name:p.n,q:q,p:p.p});
    $c('#mQ').value=1;renderItems();autoAmt();
  };
  $c('#mSave').onclick=async()=>{
    const v=k=>$c(k).value.trim();
    const nm=v('#mN'),ph=v('#mPh').replace(/\D/g,''),ad=v('#mA'),fee=Math.round(+v('#mFee')||0);
    let amt=Math.round(+v('#mAmt')||0);
    if(items.length)amt=itemsSum()+fee;
    let msg='';
    if(nm.length<3)msg='اكتب اسم العميل';
    else if(ph&&!/^01\d{9}$/.test(ph))msg='رقم الموبايل 11 رقم ويبدأ بـ 01';
    else if(!ad)msg='اكتب العنوان';
    else if(amt<=0)msg='اكتب مبلغ صحيح أو أضف أصناف';
    if(msg){const e=$c('#mErr');e.textContent=msg;e.hidden=false;return;}
    const vals={n:nm,ph:ph,a:ad,lm:v('#mLm'),z:v('#mZ'),r:v('#mR'),amt:amt,fee:fee,pay:v('#mPay'),st:v('#mSt'),cr:v('#mCr'),nt:v('#mNt'),items:items};
    if(o){Object.assign(o,vals);await dbUpd('orders',{id:String(o.id)},orderRow(o));}
    else{
      const ord={id:newOrderId(),...vals,settled:false,ts:Date.now()};
      ORDERS.unshift(ord);await dbIns('orders',orderRow(ord));
      if(ph&&!CUSTOMERS.find(x=>x.ph===ph)){CUSTOMERS.push({id:Date.now(),n:nm,ph:ph});dbIns('customers',{name:nm,phone:ph});}
    }
    closeModal();toast(o?'تم حفظ التعديلات':'اتضاف الطلب');
    await syncLoad();renderAdmin();renderCourier();
  };
}
document.addEventListener('click',e=>{if(e.target.id==='modal')closeModal();});
document.querySelectorAll('#aTabs button').forEach(b=>b.onclick=()=>{
  ATAB=b.dataset.atab;
  document.querySelectorAll('#aTabs button').forEach(x=>x.classList.toggle('on',x===b));
  ['dash','orders','money','prods','rests','zones','couriers','custs','map','bk','staff'].forEach(t=>{
    const el=$('#atab-'+t);if(el)el.hidden=(t!==ATAB);});
  renderAdmin();
});
