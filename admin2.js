/* ===== admin: products, partners, zones, couriers, customers ===== */
const EMOJIS=['🍢','🍖','🍗','🥟','🥩','🌭','🫓','🍛','🍝','🥣','🥗','🍮','🍕','🧀','☕','🥛','🥤','🍰','🥐','🍅','🍌','💧','🥚','🍚','🫒','🫖','🧂','🥔','💊','🧴','😷','🏪','🍽️'];
function renderAProds(){
  const el=$('#atab-prods');
  el.innerHTML=`<div class="card"><div class="card-h"><b>المنتجات (${PRODUCTS.length})</b>
    <button class="btn" id="addProd">+ منتج</button></div>
    <div class="tablewrap"><table class="at"><thead><tr><th></th><th>الصنف</th><th>المتجر</th><th>القسم</th><th>السعر</th><th></th></tr></thead>
    <tbody>${PRODUCTS.map(p=>`<tr><td class="pico">${p.e}</td><td><b>${esc(p.n)}</b></td><td>${esc(p.c)}</td><td>${esc(p.cat)}</td>
      <td><b>${money(p.p)}</b></td>
      <td class="acts2"><button class="mbtn" data-pe="${p.id}">تعديل</button><button class="mbtn danger" data-pd="${p.id}">حذف</button></td></tr>`).join('')}</tbody></table></div></div>`;
  el.querySelectorAll('[data-pe]').forEach(b=>b.onclick=()=>prodForm(+b.dataset.pe));
  el.querySelectorAll('[data-pd]').forEach(b=>b.onclick=()=>{
    const p=PRODUCTS.find(x=>x.id===+b.dataset.pd);
    confirmBox(`حذف "${esc(p.n)}" نهائياً؟`,()=>{PRODUCTS.splice(PRODUCTS.indexOf(p),1);dbDel('products',{id:p.id});
      if(st.cart[p.id]){delete st.cart[p.id];renderProducts();renderCartBar();}
      toast('اتحذف '+p.n);renderAdmin();renderCats();renderProducts();});});
  $('#addProd').onclick=()=>prodForm(null);
}
function prodForm(id){
  const p=id?PRODUCTS.find(x=>x.id===id):null;
  const c=openModal(`<div class="m-h"><b>${p?'تعديل صنف':'إضافة صنف'}</b><button class="x" onclick="closeModal()">✕</button></div>
    ${fld('اسم الصنف',`<input id="mN" value="${p?esc(p.n):''}">`)}
    <div class="frow">
      ${fld('المتجر',`<select id="mR">${selOpts(RESTS.map(r=>r.n),p?p.c:null)}</select>`)}
      ${fld('القسم',`<input id="mCat" value="${p?esc(p.cat):''}" placeholder="مشويات، كشري...">`)}
    </div>
    <div class="frow">
      ${fld('السعر (ج.م)',`<input id="mP" class="ltr" type="number" min="1" step="1" value="${p?p.p:''}">`)}
      ${fld('الأيقونة',`<select id="mE">${selOpts(EMOJIS,p?p.e:'🍽️')}</select>`)}
    </div>
    <div class="err" id="mErr" hidden></div>
    <div class="m-acts"><button class="confirm" id="mSave">${p?'حفظ':'إضافة'}</button></div>`);
  c.querySelector('#mSave').onclick=()=>{
    const v=k=>c.querySelector(k).value.trim();
    const nm=v('#mN'),pr=Math.round(+v('#mP')||0);
    let msg='';if(nm.length<2)msg='اكتب اسم الصنف';else if(pr<=0)msg='اكتب سعر صحيح';
    if(msg){const e=c.querySelector('#mErr');e.textContent=msg;e.hidden=false;return;}
    const vals={n:nm,c:v('#mR'),cat:v('#mCat')||'عام',p:pr,e:v('#mE')};
    if(p){Object.assign(p,vals);dbUpd('products',{id:p.id},{name:p.n,restaurant:p.c,category:p.cat,price:p.p,emoji:p.e});}
    else{const np={id:Date.now(),...vals};PRODUCTS.push(np);
      dbIns('products',productRow(np)).then(()=>syncLoad());}
    closeModal();toast(p?'تم الحفظ':'اتضاف الصنف');renderAdmin();renderCats();renderProducts();
  };
}
function renderARests(){
  const el=$('#atab-rests');
  el.innerHTML=`<div class="card"><div class="card-h"><b>الشركاء (${RESTS.length})</b>
    <button class="btn" id="addRest">+ شريك</button></div>
    <div class="tablewrap"><table class="at"><thead><tr><th></th><th>الاسم</th><th>النوع</th><th>التقييم</th><th>الأصناف</th><th>المبيعات</th><th></th></tr></thead>
    <tbody>${RESTS.map(r=>{const ps=PRODUCTS.filter(p=>p.c===r.n).length;
      const sales=ORDERS.filter(o=>o.r===r.n&&o.st!=='cancel'&&o.st!=='rej').reduce((a,o)=>a+(o.amt-(o.fee||0)),0);
      return `<tr><td class="pico">${r.e}</td><td><b>${esc(r.n)}</b></td><td>${esc(r.t)}</td><td>★ ${esc(r.r)}</td><td>${ps}</td>
      <td><b>${money(sales)}</b></td>
      <td class="acts2"><button class="mbtn" data-re="${r.id}">تعديل</button><button class="mbtn danger" data-rd="${r.id}">حذف</button></td></tr>`;}).join('')}</tbody></table></div></div>`;
  el.querySelectorAll('[data-re]').forEach(b=>b.onclick=()=>restForm(+b.dataset.re));
  el.querySelectorAll('[data-rd]').forEach(b=>b.onclick=()=>{
    const r=RESTS.find(x=>x.id===+b.dataset.rd);
    const ps=PRODUCTS.filter(p=>p.c===r.n).length;
    if(ps){toast('امسح أصناف '+r.n+' الأول ('+ps+' صنف)');return;}
    confirmBox(`حذف الشريك "${esc(r.n)}"؟`,()=>{RESTS.splice(RESTS.indexOf(r),1);dbDel('restaurants',{id:r.id});
      toast('اتحذف '+r.n);renderAdmin();renderRestaurants();});});
  $('#addRest').onclick=()=>restForm(null);
}
function restForm(id){
  const r=id?RESTS.find(x=>x.id===id):null;
  const c=openModal(`<div class="m-h"><b>${r?'تعديل شريك':'إضافة شريك'}</b><button class="x" onclick="closeModal()">✕</button></div>
    ${fld('الاسم',`<input id="mN" value="${r?esc(r.n):''}">`)}
    <div class="frow">
      ${fld('النوع',`<input id="mT" value="${r?esc(r.t):''}" placeholder="مشويات، كافيه...">`)}
      ${fld('التقييم',`<input id="mRt" class="ltr" value="${r?esc(r.r):'4.5'}">`)}
    </div>
    ${fld('الأيقونة',`<select id="mE">${selOpts(['🍗','🍛','🍕','☕','🛒','💊','🏪','🍔','🧁','🐟'],r?r.e:'🏪')}</select>`)}
    <div class="err" id="mErr" hidden></div>
    <div class="m-acts"><button class="confirm" id="mSave">${r?'حفظ':'إضافة'}</button></div>`);
  c.querySelector('#mSave').onclick=()=>{
    const v=k=>c.querySelector(k).value.trim();
    if(v('#mN').length<2){const e=c.querySelector('#mErr');e.textContent='اكتب الاسم';e.hidden=false;return;}
    const vals={n:v('#mN'),t:v('#mT'),r:v('#mRt')||'4.5',e:v('#mE')};
    if(r){const old=r.n;Object.assign(r,vals);
      if(old!==r.n){PRODUCTS.forEach(p=>{if(p.c===old)p.c=r.n;});dbUpd('products',{restaurant:old},{restaurant:r.n});}
      dbUpd('restaurants',{id:r.id},{name:r.n,emoji:r.e,rating:r.r,type:r.t});}
    else{const nr={id:Date.now(),...vals};RESTS.push(nr);dbIns('restaurants',{name:nr.n,emoji:nr.e,rating:nr.r,type:nr.t}).then(()=>syncLoad());}
    closeModal();toast('تم');renderAdmin();renderRestaurants();renderCats();renderProducts();
  };
}
function renderAZones(){
  const el=$('#atab-zones');
  el.innerHTML=`<div class="card"><div class="card-h"><b>سعر الشحن الثابت</b></div>
    <div style="padding:12px 14px">
      <label class="fld"><span>سعر التوصيل (ج.م)</span><input id="shipFee" class="ltr" type="number" min="0" step="1" value="${SHIP_DEFAULT}"></label>
      <label style="display:flex;align-items:center;gap:8px;font-size:12px;color:var(--mut);margin:2px 0 10px">
        <input type="checkbox" id="shipAll" ${SHIP_ALL?'checked':''} style="width:auto"><span>طبّق السعر ده على كل المناطق</span></label>
      <div class="hint" style="margin:0 0 10px">السعر اللي بتحدده هنا هو اللي العميل بيشوفه في شاشة تأكيد الطلب قبل ما يأكد.</div>
      <button class="btn" id="saveShip">حفظ سعر الشحن</button>
    </div></div>
    <div class="card"><div class="card-h"><b>المناطق وسعر التوصيل</b>
    <button class="btn" id="addZone">+ منطقة</button></div>
    <div class="tablewrap"><table class="at"><thead><tr><th>المنطقة</th><th>سعر التوصيل</th><th>طلبات</th><th></th></tr></thead>
    <tbody>${ZONES.map((z,i)=>{const n=ORDERS.filter(o=>o.z===z.n&&o.st!=='cancel').length;
      return `<tr><td><b>${esc(z.n)}</b></td><td><b>${z.f} ج.م</b></td><td>${n}</td>
      <td class="acts2"><button class="mbtn" data-ze="${i}">تعديل</button><button class="mbtn danger" data-zd="${i}">حذف</button></td></tr>`;}).join('')}</tbody></table></div></div>`;
  el.querySelectorAll('[data-ze]').forEach(b=>b.onclick=()=>zoneForm(+b.dataset.ze));
  el.querySelectorAll('[data-zd]').forEach(b=>b.onclick=()=>{
    const i=+b.dataset.zd,z=ZONES[i];
    confirmBox(`حذف منطقة "${esc(z.n)}"؟`,()=>{ZONES.splice(i,1);dbDel('zones',{id:z.id});
      if(st.zone>=ZONES.length)st.zone=0;
      toast('اتحذفت '+z.n);renderAdmin();});});
  $('#addZone').onclick=()=>zoneForm(null);
  $('#saveShip').onclick=async()=>{
    const fee=Math.max(0,Math.round(+($('#shipFee').value||0)));
    const all=$('#shipAll').checked;
    if(SHIP_ROW_ID==null)await dbIns('zones',{name:'__ship',fee:fee});
    else await dbUpd('zones',{id:SHIP_ROW_ID},{fee:fee});
    if(all&&SHIP_ALL_ROW_ID==null)await dbIns('zones',{name:'__all',fee:0});
    if(!all&&SHIP_ALL_ROW_ID!=null)await dbDel('zones',{id:SHIP_ALL_ROW_ID});
    await syncLoad();renderAdmin();toast('سعر الشحن اتحدد: '+fee+' ج.م');
  };
}
function zoneForm(i){
  const z=(i!=null)?ZONES[i]:null;
  const c=openModal(`<div class="m-h"><b>${z?'تعديل منطقة':'إضافة منطقة'}</b><button class="x" onclick="closeModal()">✕</button></div>
    ${fld('اسم المنطقة',`<input id="mN" value="${z?esc(z.n):''}">`)}
    ${fld('سعر التوصيل (ج.م)',`<input id="mF" class="ltr" type="number" min="0" step="1" value="${z?z.f:15}">`)}
    <div class="err" id="mErr" hidden></div>
    <div class="m-acts"><button class="confirm" id="mSave">${z?'حفظ':'إضافة'}</button></div>`);
  c.querySelector('#mSave').onclick=()=>{
    const v=k=>c.querySelector(k).value.trim();
    const nm=v('#mN'),f=Math.round(+v('#mF')||0);
    if(nm.length<2){const e=c.querySelector('#mErr');e.textContent='اكتب اسم المنطقة';e.hidden=false;return;}
    if(z){const old=z.n;z.n=nm;z.f=f;dbUpd('zones',{id:z.id},{name:nm,fee:f});
      ORDERS.forEach(o=>{if(o.z===old)o.z=nm;});dbUpd('orders',{zone:old},{zone:nm});}
    else{const nz={id:Date.now(),n:nm,f:f};ZONES.push(nz);dbIns('zones',{name:nm,fee:f}).then(()=>syncLoad());}
    closeModal();toast('تم');renderAdmin();
  };
}
function renderACouriers(){
  const el=$('#atab-couriers');
  el.innerHTML=`<div class="card"><div class="card-h"><b>المناديب (${COURIERS.length})</b>
    <button class="btn" id="addCour">+ مندوب</button></div>
    <div class="tablewrap"><table class="at"><thead><tr><th>الاسم</th><th>الموبايل</th><th>الحالة</th><th>جاري</th><th>اتسلّم</th><th></th></tr></thead>
    <tbody>${COURIERS.map(c=>{const open=ORDERS.filter(o=>o.cr===c.n&&o.st==='new').length;
      const dn=ORDERS.filter(o=>o.cr===c.n&&o.st==='done').length;
      return `<tr><td><b>${esc(c.n)}</b></td><td class="ltr">${esc(c.ph||'—')}</td>
      <td><button class="mbtn ${c.on?'ok2':''}" data-ct="${c.id}">${c.on?'متصل':'غير متصل'}</button></td>
      <td>${open}</td><td>${dn}</td>
      <td class="acts2"><button class="mbtn" data-ce="${c.id}">تعديل</button><button class="mbtn danger" data-cd="${c.id}">حذف</button></td></tr>`;}).join('')}</tbody></table></div></div>`;
  el.querySelectorAll('[data-ct]').forEach(b=>b.onclick=()=>{
    const c=COURIERS.find(x=>x.id===+b.dataset.ct);c.on=!c.on;
    dbUpd('couriers',{id:c.id},{online:c.on});toast(c.n+': '+(c.on?'متصل':'غير متصل'));renderAdmin();});
  el.querySelectorAll('[data-ce]').forEach(b=>b.onclick=()=>courForm(+b.dataset.ce));
  el.querySelectorAll('[data-cd]').forEach(b=>b.onclick=()=>{
    const c=COURIERS.find(x=>x.id===+b.dataset.cd);
    confirmBox(`حذف المندوب "${esc(c.n)}"؟ أوردراته تفضل بدون مندوب.`,()=>{
      COURIERS.splice(COURIERS.indexOf(c),1);dbDel('couriers',{id:c.id});
      ORDERS.forEach(o=>{if(o.cr===c.n)o.cr='';});dbUpd('orders',{courier:c.n},{courier:''});
      toast('اتحذف '+c.n);renderAdmin();renderCourier();});});
  $('#addCour').onclick=()=>courForm(null);
}
function courForm(id){
  const cu=id?COURIERS.find(x=>x.id===id):null;
  const c=openModal(`<div class="m-h"><b>${cu?'تعديل مندوب':'إضافة مندوب'}</b><button class="x" onclick="closeModal()">✕</button></div>
    ${fld('الاسم',`<input id="mN" value="${cu?esc(cu.n):''}">`)}
    ${fld('الموبايل',`<input id="mPh" class="ltr" inputmode="numeric" maxlength="11" value="${cu?esc(cu.ph||''):''}">`)}
    <div class="err" id="mErr" hidden></div>
    <div class="m-acts"><button class="confirm" id="mSave">${cu?'حفظ':'إضافة'}</button></div>`);
  c.querySelector('#mSave').onclick=()=>{
    const v=k=>c.querySelector(k).value.trim();
    const nm=v('#mN'),ph=v('#mPh').replace(/\D/g,'');
    let msg='';if(nm.length<3)msg='اكتب الاسم';else if(ph&&!/^01\d{9}$/.test(ph))msg='رقم غير صحيح';
    if(msg){const e=c.querySelector('#mErr');e.textContent=msg;e.hidden=false;return;}
    if(cu){const old=cu.n;cu.n=nm;cu.ph=ph;dbUpd('couriers',{id:cu.id},{name:nm,phone:ph});
      if(old!==nm){ORDERS.forEach(o=>{if(o.cr===old)o.cr=nm;});dbUpd('orders',{courier:old},{courier:nm});}}
    else{const nc={id:Date.now(),n:nm,ph:ph,on:true,s:''};COURIERS.push(nc);
      dbIns('couriers',{name:nm,phone:ph,online:true}).then(()=>syncLoad());}
    closeModal();toast('تم');renderAdmin();renderCourier();
  };
}
function renderACusts(){
  const el=$('#atab-custs');
  el.innerHTML=`<div class="card"><div class="card-h"><b>العملاء (${CUSTOMERS.length})</b>
    <button class="btn" id="addCust">+ عميل</button></div>
    <div class="tablewrap"><table class="at"><thead><tr><th>الاسم</th><th>الموبايل</th><th>طلبات</th><th>إجمالي</th><th></th></tr></thead>
    <tbody>${CUSTOMERS.map(cu=>{const os=ORDERS.filter(o=>o.ph===cu.ph&&o.st!=='cancel');
      const tot=os.reduce((a,o)=>a+o.amt,0);
      return `<tr><td><b class="rlink" data-cu="${esc(cu.ph)}">${esc(cu.n)}</b></td><td class="ltr">${esc(cu.ph)}</td>
      <td>${os.length}</td><td><b>${money(tot)}</b></td>
      <td class="acts2"><button class="mbtn" data-ue="${cu.id}">تعديل</button><button class="mbtn danger" data-ud="${cu.id}">حذف</button></td></tr>`;}).join('')}</tbody></table></div></div>`;
  el.querySelectorAll('[data-cu]').forEach(b=>b.onclick=()=>{
    const ph=b.dataset.cu,cu=CUSTOMERS.find(x=>x.ph===ph);
    const os=ORDERS.filter(o=>o.ph===ph);
    openModal(`<div class="m-h"><b>${esc(cu.n)}</b><button class="x" onclick="closeModal()">✕</button></div>
      <div class="osum">${os.map(o=>`<div><span>${esc(o.id)} · ${ASTL[o.st]||o.st}</span><b>${money(o.amt)} · ${esc(o.pay)}</b></div>`).join('')||'<div><span>لا طلبات</span><b>—</b></div>'}</div>`);});
  el.querySelectorAll('[data-ue]').forEach(b=>b.onclick=()=>custForm(+b.dataset.ue));
  el.querySelectorAll('[data-ud]').forEach(b=>b.onclick=()=>{
    const cu=CUSTOMERS.find(x=>x.id===+b.dataset.ud);
    confirmBox(`حذف العميل "${esc(cu.n)}" من السجلات؟ (طلباته تفضل)`,()=>{
      CUSTOMERS.splice(CUSTOMERS.indexOf(cu),1);dbDel('customers',{id:cu.id});toast('اتحذف');renderAdmin();});});
  $('#addCust').onclick=()=>custForm(null);
}
function custForm(id){
  const cu=id?CUSTOMERS.find(x=>x.id===id):null;
  const c=openModal(`<div class="m-h"><b>${cu?'تعديل عميل':'إضافة عميل'}</b><button class="x" onclick="closeModal()">✕</button></div>
    ${fld('الاسم',`<input id="mN" value="${cu?esc(cu.n):''}">`)}
    ${fld('الموبايل',`<input id="mPh" class="ltr" inputmode="numeric" maxlength="11" value="${cu?esc(cu.ph):''}">`)}
    <div class="err" id="mErr" hidden></div>
    <div class="m-acts"><button class="confirm" id="mSave">${cu?'حفظ':'إضافة'}</button></div>`);
  c.querySelector('#mSave').onclick=()=>{
    const v=k=>c.querySelector(k).value.trim();
    const nm=v('#mN'),ph=v('#mPh').replace(/\D/g,'');
    let msg='';if(nm.length<3)msg='اكتب الاسم';else if(!/^01\d{9}$/.test(ph))msg='رقم غير صحيح';
    if(msg){const e=c.querySelector('#mErr');e.textContent=msg;e.hidden=false;return;}
    if(cu){cu.n=nm;cu.ph=ph;dbUpd('customers',{id:cu.id},{name:nm,phone:ph});}
    else{CUSTOMERS.push({id:Date.now(),n:nm,ph:ph});dbIns('customers',{name:nm,phone:ph}).then(()=>syncLoad());}
    closeModal();toast('تم');renderAdmin();
  };
}
