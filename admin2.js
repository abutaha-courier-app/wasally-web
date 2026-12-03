/* ===== admin: products, partners, zones, couriers, customers ===== */
const EMOJIS=['🍢','🍖','🍗','🥟','🥩','🌭','🫓','🍛','🍝','🥣','🥗','🍮','🍕','🧀','☕','🥛','🥤','🍰','🥐','🍅','🍌','💧','🥚','🍚','🫒','🫖','🧂','🥔','💊','🧴','😷','🏪','🍽️'];
function pThumb(p){return `<img class="adm-thumb" src="${esc(p.img||'')}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">`;}
function rThumb(r){return `<img class="adm-thumb" src="${esc(r.img||'')}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">`;}

function renderAProds(){
  const el=$('#atab-prods');
  const pg=pgSlice('prods',PRODUCTS);
  el.innerHTML=`<div class="card"><div class="card-h"><b>المنتجات (${PRODUCTS.length})</b>
    <button class="btn" id="addProd">+ منتج</button></div>
    <div class="tablewrap"><table class="at"><thead><tr><th></th><th>الصنف</th><th>الشريك</th><th>القسم</th><th>السعر</th><th></th></tr></thead>
    <tbody>${pg.rows.map(p=>`<tr><td class="pico">${pThumb(p)}</td><td><b>${esc(p.n)}</b>${p.d?`<div class="adm-sub">${esc(p.d)}</div>`:''}</td><td>${esc(p.c)}</td><td>${esc(p.cat)}</td>
      <td><b>${money(p.p)}</b></td>
      <td class="acts2"><button class="mbtn" data-pe="${p.id}">تعديل</button><button class="mbtn danger" data-pd="${p.id}">حذف</button></td></tr>`).join('')}</tbody></table></div>${pager('prods',pg)}</div>`;
  el.querySelectorAll('[data-pe]').forEach(b=>b.onclick=()=>prodForm(+b.dataset.pe));
  el.querySelectorAll('[data-pd]').forEach(b=>b.onclick=()=>{
    const p=PRODUCTS.find(x=>x.id===+b.dataset.pd); if(!p)return;
    confirmBox(`حذف الصنف "${esc(p.n)}" نهائياً؟ مش هينفع نرجّعه.`,async()=>{
      await dbDel('products',{id:p.id});
      if(st.cart[p.id]){delete st.cart[p.id];renderProducts();renderCartBar();}
      toast('اتحذف '+p.n); await syncLoad(); renderAdmin();});
  });
  bindPager(el,'prods',renderAProds);
  $('#addProd').onclick=()=>prodForm(null);
}
function prodForm(id){
  const p=id?PRODUCTS.find(x=>x.id===id):null;
  const c=openModal(`<div class="m-h"><b>${p?'تعديل صنف':'إضافة صنف'}</b><button class="x" onclick="closeModal()">✕</button></div>
    ${fld('اسم الصنف',`<input id="mN" value="${p?esc(p.n):''}" placeholder="كباب مشوي (نص كيلو)">`)}
    ${fld('الوصف',`<textarea id="mD" rows="2" placeholder="لحمة بلدي على الفحم مع بقدونس">${p?esc(p.d||''):''}</textarea>`)}
    <div class="frow">
      ${fld('الشريك',`<select id="mR">${selOpts(RESTS.map(r=>r.n),p?p.c:null)}</select>`)}
      ${fld('القسم',`<input id="mCat" value="${p?esc(p.cat):''}" placeholder="مشويات، كشري...">`)}
    </div>
    <div class="frow">
      ${fld('السعر (ج.م)',`<input id="mP" class="ltr" type="number" min="1" step="1" value="${p?p.p:''}">`)}
      ${fld('الأيقونة',`<select id="mE">${selOpts(EMOJIS,p?p.e:'🍽️')}</select>`)}
    </div>
    ${fld('الصورة (مسار داخلي أو رابط)',`<input id="mImg" class="ltr" value="${p?esc(p.img||''):''}" placeholder="img/p/01.jpg">`)}
    <div class="imgprev"><img id="mPrev" src="${p?esc(p.img||''):''}" alt=""></div>
    <div class="err" id="mErr" hidden></div>
    <div class="m-acts"><button class="confirm" id="mSave">${p?'حفظ':'إضافة'}</button></div>`);
  const prev=c.querySelector('#mPrev'),imgIn=c.querySelector('#mImg');
  const upPrev=()=>{prev.src=imgIn.value.trim();prev.style.display=imgIn.value.trim()?'block':'none';};
  imgIn.oninput=upPrev;upPrev();
  c.querySelector('#mSave').onclick=async()=>{
    const v=k=>c.querySelector(k).value.trim();
    const nm=v('#mN'),pr=Math.round(+v('#mP')||0);
    let msg='';if(nm.length<2)msg='اكتب اسم الصنف';else if(pr<=0)msg='اكتب سعر صحيح';
    if(msg){const e=c.querySelector('#mErr');e.textContent=msg;e.hidden=false;return;}
    const vals={n:nm,d:v('#mD'),c:v('#mR'),cat:v('#mCat')||'عام',p:pr,e:v('#mE'),img:v('#mImg')};
    if(p){Object.assign(p,vals);
      await dbUpd('products',{id:p.id},{name:p.n,restaurant:p.c,category:p.cat,price:p.p,emoji:p.e,image:p.img,description:p.d});}
    else{PRODUCTS.push({id:Date.now(),...vals});
      await dbIns('products',productRow(vals));}
    closeModal();toast(p?'تم الحفظ':'اتضاف الصنف');
    await syncLoad();renderAdmin();renderCats();renderProducts();
  };
}
function renderARests(){
  const el=$('#atab-rests');
  const pg=pgSlice('rests',RESTS);
  el.innerHTML=`<div class="card"><div class="card-h"><b>الشركاء (${RESTS.length})</b>
    <button class="btn" id="addRest">+ شريك</button></div>
    <div class="tablewrap"><table class="at"><thead><tr><th></th><th>الاسم</th><th>النوع</th><th>المنطقة</th><th>التليفون</th><th>الأصناف</th><th>المبيعات</th><th></th></tr></thead>
    <tbody>${pg.rows.map(r=>{const ps=PRODUCTS.filter(p=>p.c===r.n).length;
      const sales=ORDERS.filter(o=>o.r===r.n&&o.st!=='cancel'&&o.st!=='rej').reduce((a,o)=>a+(o.amt-(o.fee||0)),0);
      return `<tr><td class="pico">${rThumb(r)}</td><td><b>${esc(r.n)}</b></td><td>${esc(r.t)}</td><td>${esc(r.area||'—')}</td><td class="ltr">${esc(r.ph||'—')}</td><td>${ps}</td>
      <td><b>${money(sales)}</b></td>
      <td class="acts2"><button class="mbtn" data-re="${r.id}">تعديل</button><button class="mbtn danger" data-rd="${r.id}">حذف</button></td></tr>`;}).join('')}</tbody></table></div>${pager('rests',pg)}</div>`;
  el.querySelectorAll('[data-re]').forEach(b=>b.onclick=()=>restForm(+b.dataset.re));
  el.querySelectorAll('[data-rd]').forEach(b=>b.onclick=()=>{
    const r=RESTS.find(x=>x.id===+b.dataset.rd); if(!r)return;
    const ps=PRODUCTS.filter(p=>p.c===r.n).length;
    if(!ps){confirmBox(`حذف الشريك "${esc(r.n)}" نهائياً؟`,async()=>{
      await dbDel('restaurants',{id:r.id});toast('اتحذف '+r.n);await syncLoad();renderAdmin();});return;}
    const c=openModal(`<div class="m-h"><b>الشريك عنده ${ps} صنف</b><button class="x" onclick="closeModal()">✕</button></div>
      <p class="mp">مش هينفع نحذف "${esc(r.n)}" وفيه ${ps} صنف مربوطين بيه. تقدر تحذف الأصناف الأول، أو تحذف الشريك وأصنافه مع بعض.</p>
      <div class="m-acts"><button class="mbtn danger" id="delAll">احذف الشريك وأصنافه (${ps})</button><button class="mbtn" onclick="closeModal()">إلغاء</button></div>`);
    c.querySelector('#delAll').onclick=()=>{closeModal();
      confirmBox(`تأكيد أخير: حذف "${esc(r.n)}" و${ps} صنف بتوعه نهائياً؟`,async()=>{
        await dbDel('products',{restaurant:r.n});
        await dbDel('restaurants',{id:r.id});
        Object.keys(st.cart).forEach(k=>{const p=PRODUCTS.find(x=>x.id==k);if(p&&p.c===r.n)delete st.cart[k];});
        if(st.rest===r.n)st.rest=null;
        toast('اتحذف '+r.n+' وأصنافه');await syncLoad();renderAdmin();renderRestaurants();renderCats();renderProducts();renderCartBar();});
    };
  });
  bindPager(el,'rests',renderARests);
  $('#addRest').onclick=()=>restForm(null);
}
function restForm(id){
  const r=id?RESTS.find(x=>x.id===id):null;
  const c=openModal(`<div class="m-h"><b>${r?'تعديل شريك':'إضافة شريك'}</b><button class="x" onclick="closeModal()">✕</button></div>
    ${fld('الاسم',`<input id="mN" value="${r?esc(r.n):''}" placeholder="مطعم البرنس">`)}
    <div class="frow">
      ${fld('النوع',`<input id="mT" value="${r?esc(r.t):''}" placeholder="مطاعم، كافيه...">`)}
      ${fld('التقييم',`<input id="mRt" class="ltr" value="${r?esc(r.r):'4.5'}">`)}
    </div>
    <div class="frow">
      ${fld('التليفون',`<input id="mPh" class="ltr" value="${r?esc(r.ph||''):''}" placeholder="01000000000">`)}
      ${fld('المنطقة',`<input id="mArea" value="${r?esc(r.area||''):''}" placeholder="قها">`)}
    </div>
    <div class="frow">
      ${fld('الأيقونة',`<select id="mE">${selOpts(['🍗','🍛','🍕','☕','🛒','💊','🏪','🍔','🧁','🐟','🧺','🥤','🥙'],r?r.e:'🏪')}</select>`)}
      ${fld('الصورة/اللوجو',`<input id="mImg" class="ltr" value="${r?esc(r.img||''):''}" placeholder="img/s/1.jpg">`)}
    </div>
    <div class="imgprev"><img id="mPrev" src="${r?esc(r.img||''):''}" alt=""></div>
    <div class="err" id="mErr" hidden></div>
    <div class="m-acts"><button class="confirm" id="mSave">${r?'حفظ':'إضافة'}</button></div>`);
  const prev=c.querySelector('#mPrev'),imgIn=c.querySelector('#mImg');
  const upPrev=()=>{prev.src=imgIn.value.trim();prev.style.display=imgIn.value.trim()?'block':'none';};
  imgIn.oninput=upPrev;upPrev();
  c.querySelector('#mSave').onclick=async()=>{
    const v=k=>c.querySelector(k).value.trim();
    if(v('#mN').length<2){const e=c.querySelector('#mErr');e.textContent='اكتب الاسم';e.hidden=false;return;}
    const vals={n:v('#mN'),t:v('#mT')||'مطاعم',r:v('#mRt')||'4.5',e:v('#mE'),ph:v('#mPh'),area:v('#mArea'),img:v('#mImg')};
    if(r){const old=r.n;Object.assign(r,vals);
      if(old!==r.n){PRODUCTS.forEach(p=>{if(p.c===old)p.c=r.n;});await dbUpd('products',{restaurant:old},{restaurant:r.n});}
      await dbUpd('restaurants',{id:r.id},{name:r.n,emoji:r.e,rating:r.r,type:r.t,phone:r.ph,area:r.area,photo:r.img});}
    else{RESTS.push({id:Date.now(),...vals});
      await dbIns('restaurants',{name:vals.n,emoji:vals.e,rating:vals.r,type:vals.t,phone:vals.ph,area:vals.area,photo:vals.img});}
    closeModal();toast(r?'تم الحفظ':'اتضاف الشريك');
    await syncLoad();renderAdmin();renderRestaurants();renderCats();renderProducts();
  };
}
function renderAZones(){
  const el=$('#atab-zones');
  el.innerHTML=`<div class="card"><div class="card-h"><b>سعر الشحن الثابت</b></div>
    <div style="padding:12px 14px">
      <label class="fld"><span>سعر التوصيل (ج.م)</span><input id="shipFee" class="ltr" type="number" min="0" step="1" value="${SHIP_DEFAULT==null?'':SHIP_DEFAULT}"></label>
      <label style="display:flex;align-items:center;gap:8px;font-size:12px;color:var(--mut);margin:2px 0 10px">
        <input type="checkbox" id="shipAll" ${SHIP_ALL?'checked':''} style="width:auto"><span>طبّق السعر ده على كل المناطق</span></label>
      <div class="hint" style="margin:0 0 10px">السعر اللي بتحدده هنا هو اللي العميل بيشوفه في شاشة تأكيد الطلب قبل ما يأكد.</div>
      <button class="btn" id="saveShip">حفظ سعر الشحن</button>
    </div></div>
    <div class="card"><div class="card-h"><b>المناطق وسعر التوصيل</b>
    <button class="btn" id="addZone">+ منطقة</button></div>
    <div class="tablewrap"><table class="at"><thead><tr><th>المنطقة</th><th>سعر التوصيل</th><th>عمولة المندوب</th><th>طلبات</th><th></th></tr></thead>
    <tbody>${ZONES.map((z,i)=>{const n=ORDERS.filter(o=>o.z===z.n&&o.st!=='cancel').length;
      return `<tr><td><b>${esc(z.n)}</b></td><td><b>${feeLbl(z)}</b></td><td><b>${commLbl(z.cm)}</b></td><td>${n}</td>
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
    ${fld('سعر التوصيل (ج.م)',`<input id="mF" class="ltr" type="number" min="0" step="1" value="${(z&&z.f!=null)?z.f:''}">`)}
    ${fld('عمولة المندوب على التسليم (ج.م)',`<input id="mC" class="ltr" type="number" min="0" step="1" value="${(z&&z.cm!=null)?z.cm:''}">`)}
    <div class="err" id="mErr" hidden></div>
    <div class="m-acts"><button class="confirm" id="mSave">${z?'حفظ':'إضافة'}</button></div>`);
  c.querySelector('#mSave').onclick=()=>{
    const v=k=>c.querySelector(k).value.trim();
    const nm=v('#mN'),fR=v('#mF'),cR=v('#mC');
    /* فاضي = مش محدد، مش 15 */
    const f=(fR===''?null:Math.round(+fR||0)),cm=(cR===''?null:Math.max(0,Math.round(+cR||0)));
    if(nm.length<2){const e=c.querySelector('#mErr');e.textContent='اكتب اسم المنطقة';e.hidden=false;return;}
    if(z){const old=z.n;z.n=nm;z.f=f;z.cm=cm;dbUpd('zones',{id:z.id},{name:nm,fee:f,commission:cm});
      ORDERS.forEach(o=>{if(o.z===old)o.z=nm;});dbUpd('orders',{zone:old},{zone:nm});}
    else{const nz={id:Date.now(),n:nm,f:f,cm:cm};ZONES.push(nz);dbIns('zones',{name:nm,fee:f,commission:cm}).then(()=>syncLoad());}
    closeModal();toast('تم');renderAdmin();
  };
}
function renderACouriers(){
  const el=$('#atab-couriers');
  const pg=pgSlice('couriers',COURIERS);
  el.innerHTML=`<div class="card"><div class="card-h"><b>المناديب (${COURIERS.length})</b>
    <button class="btn" id="addCour">+ مندوب</button></div>
    <div class="tablewrap"><table class="at"><thead><tr><th>الاسم</th><th>الموبايل</th><th>الحالة</th><th>جاري</th><th>اتسلّم</th><th>عمولته</th><th></th></tr></thead>
    <tbody>${pg.rows.map(c=>{const open=ORDERS.filter(o=>o.cr===c.n&&(o.st==='new'||o.st==='assigned'||o.st==='onway')).length;
      const dn=ORDERS.filter(o=>o.cr===c.n&&o.st==='done').length;
      return `<tr><td><b>${esc(c.n)}</b>${courierMapBtn(c.n)}</td><td class="ltr">${esc(c.ph||'—')}</td>
      <td><button class="mbtn ${c.on?'ok2':''}" data-ct="${c.id}">${c.on?'متصل':'غير متصل'}</button></td>
      <td>${open}</td><td>${dn}</td><td><b>${commLbl(commTotal(ORDERS.filter(o=>o.cr===c.n&&o.st==='done')))}</b></td>
      <td class="acts2"><button class="mbtn" data-ce="${c.id}">تعديل</button><button class="mbtn danger" data-cd="${c.id}">حذف</button></td></tr>`;}).join('')}</tbody></table></div>${pager('couriers',pg)}</div>`;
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
  bindPager(el,'couriers',renderACouriers);
  $('#addCour').onclick=()=>courForm(null);
}
function courForm(id){
  const cu=id?COURIERS.find(x=>x.id===id):null;
  const c=openModal(`<div class="m-h"><b>${cu?'تعديل مندوب':'إضافة مندوب'}</b><button class="x" onclick="closeModal()">✕</button></div>
    ${fld('الاسم',`<input id="mN" value="${cu?esc(cu.n):''}">`)}
    ${fld('الموبايل',`<input id="mPh" class="ltr" inputmode="numeric" maxlength="11" value="${cu?esc(cu.ph||''):''}">`)}
    ${cu?'':fld('اسم المستخدم للدخول',`<input id="mUser" class="ltr" autocapitalize="none" spellcheck="false" placeholder="رقم الموبايل">`)}
    ${cu?'':fld('كلمة السر',`<input id="mPw" class="ltr" type="text" autocomplete="new-password" placeholder="6 حروف على الأقل">`)}
    ${cu?'':'<div class="ihint">المندوب بيدخل بنفس اسم المستخدم وكلمة السر دول — الحساب بيتعمل دلوقتي.</div>'}
    <div class="err" id="mErr" hidden></div>
    <div class="m-acts"><button class="confirm" id="mSave">${cu?'حفظ':'إضافة'}</button></div>`);
  c.querySelector('#mSave').onclick=async()=>{
    const v=k=>{const el=c.querySelector(k);return el?el.value.trim():'';};
    const nm=v('#mN'),ph=v('#mPh').replace(/\D/g,'');
    const un=(v('#mUser')||ph).replace(/\s/g,''),pw=v('#mPw');
    const bad=m=>{const e=c.querySelector('#mErr');e.textContent=m;e.hidden=false;};
    if(nm.length<3)return bad('اكتب الاسم');
    if(!cu&&!/^01\d{9}$/.test(ph))return bad('رقم الموبايل لازم 11 رقم ويبدأ بـ 01');
    if(cu&&ph&&!/^01\d{9}$/.test(ph))return bad('رقم غير صحيح');
    if(cu){const old=cu.n;cu.n=nm;cu.ph=ph;dbUpd('couriers',{id:cu.id},{name:nm,phone:ph});
      if(old!==nm){ORDERS.forEach(o=>{if(o.cr===old)o.cr=nm;});dbUpd('orders',{courier:old},{courier:nm});}
      closeModal();toast('تم');renderAdmin();renderCourier();return;}
    if(un.length<4)return bad('اكتب اسم مستخدم للدخول');
    if(pw.length<6)return bad('كلمة السر 6 حروف على الأقل');
    const btn=c.querySelector('#mSave');btn.disabled=true;const lbl=btn.textContent;btn.textContent='بنعمل الحساب…';
    const res=await createCourierAccount({name:nm,phone:ph,user:un,pw:pw});
    btn.disabled=false;btn.textContent=lbl;
    if(!res||!res.ok)return bad((res&&res.msg)||'مش قادرين نعمل الحساب');
    try{await syncLoad();}catch(e){}
    closeModal();toast('المندوب اتضاف وحساب الدخول جاهز');renderAdmin();renderCourier();
  };
}
/* إنشاء حساب دخول للمندوب: signup على سوبابيز + ربط الدور وصف المندوب */
async function createCourierAccount(o){
  if(typeof DB==='undefined'||!DB)return {ok:false,msg:'مفيش اتصال بالسيرفر'};
  const em=(o.user.indexOf('@')>=0)?o.user.toLowerCase():((o.user.replace(/\D/g,'')||o.user)+'@wasally.app');
  let uid=null;
  try{
    const r=await fetch(SUPA_URL+'/auth/v1/signup',{method:'POST',headers:{'apikey':SUPA_KEY,'Content-Type':'application/json'},body:JSON.stringify({email:em,password:o.pw})});
    const j=await r.json().catch(()=>({}));
    if(!r.ok){
      const t=JSON.stringify(j||{});
      return {ok:false,msg:(/already|registered|exists/i.test(t)?'اسم المستخدم ده مستخدم بالفعل · جرّب غيره':'مش قادرين ننشئ الحساب · جرّب تاني')};
    }
    uid=j&&j.user&&j.user.id;
  }catch(e){return {ok:false,msg:'مش قادرين ننشئ الحساب · اتأكد من النت'};}
  if(!uid)return {ok:false,msg:'الحساب اتعمل بس مش مأكد · جرّب تاني'};
  try{await DB.rpc('admin_set_role',{p_uid:uid,p_role:'courier',p_courier:o.name});}catch(e){}
  const r2=await dbIns('couriers',{name:o.name,phone:o.phone,user_id:uid,online:false});
  if(r2&&r2.error)return {ok:false,msg:'الحساب اتعمل بس صف المندوب مش اتسجل · جرّب تاني'};
  return {ok:true,uid:uid};
}
let CUSTQ='';
function renderACusts(){
  const el=$('#atab-custs');
  const list=CUSTOMERS.filter(cu=>{const q=CUSTQ.trim();if(!q)return true;
    return String(cu.n||'').indexOf(q)>=0||String(cu.ph||'').indexOf(q)>=0;});
  const pg=pgSlice('custs',list);
  el.innerHTML=`<div class="card"><div class="card-h"><b>طلبات كلمة السر</b><small>اللي جاية من شاشة الدخول</small></div><div id="pwdResetsBox" class="ihint">بنحمّل…</div></div>
    <div class="card"><div class="card-h"><b>العملاء (${list.length}${CUSTQ?(' من '+CUSTOMERS.length):''})</b>
    <button class="btn" id="addCust">+ عميل</button></div>
    <div class="ofilters"><input class="osearch" id="custQ" placeholder="ابحث بالاسم أو رقم الموبايل" value="${esc(CUSTQ)}"></div>
    <div class="tablewrap"><table class="at"><thead><tr><th>الاسم</th><th>الموبايل</th><th>طلبات</th><th>إجمالي</th><th></th></tr></thead>
    <tbody>${pg.rows.map(cu=>{const os=ORDERS.filter(o=>o.ph===cu.ph&&o.st!=='cancel'&&o.st!=='rej');
      const tot=os.reduce((a,o)=>a+o.amt,0);
      return `<tr><td><b class="rlink" data-cu="${esc(cu.ph)}">${esc(cu.n)}</b></td><td class="ltr">${esc(cu.ph)}</td>
      <td>${os.length}</td><td><b>${money(tot)}</b></td>
      <td class="acts2"><button class="mbtn" data-ue="${cu.id}">تعديل</button><button class="mbtn danger" data-ud="${cu.id}">حذف</button></td></tr>`;}).join('')}</tbody></table></div>${pager('custs',pg)}</div>`;
  {const q=$('#custQ');if(q)q.oninput=()=>{CUSTQ=q.value;PG.custs=1;const pos=q.selectionStart;renderACusts();const n=$('#custQ');if(n){n.focus();try{n.setSelectionRange(pos,pos);}catch(e){}}};}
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
  bindPager(el,'custs',renderACusts);
  $('#addCust').onclick=()=>custForm(null);
  loadPwdResets();
}
/* ===== طلبات استرجاع كلمة السر (مفيش إيميل في النظام: الأدمن بيعيّن كلمة سر جديدة) ===== */
function loadPwdResets(){
  const box=document.getElementById('pwdResetsBox');if(!box)return;
  if(typeof DB==='undefined'||!DB){box.textContent='مفيش اتصال بالسيرفر';return;}
  DB.from('pwd_resets').select('id,ident,created_at').eq('status','pending').order('created_at',{ascending:false}).limit(30)
    .then(r=>{
      const b=document.getElementById('pwdResetsBox');if(!b)return;
      if(!r||r.error){b.textContent='مش قادرين نقرأ الطلبات دلوقتي';return;}
      const rows=r.data||[];
      if(!rows.length){b.innerHTML='<div class="ihint">مفيش طلبات دلوقتي</div>';return;}
      b.innerHTML=rows.map(x=>`<div class="prow"><b class="ltr">${esc(x.ident)}</b><small>${esc(String(x.created_at||'').slice(0,16).replace('T',' '))}</small><button class="mbtn" data-pr="${esc(x.ident)}">تعيين كلمة سر</button></div>`).join('');
      b.querySelectorAll('[data-pr]').forEach(btn=>btn.onclick=()=>pwdResetForm(btn.dataset.pr));
    }).catch(()=>{const b=document.getElementById('pwdResetsBox');if(b)b.textContent='مش قادرين نقرأ الطلبات دلوقتي';});
}
function pwdResetForm(ident){
  const c=openModal(`<div class="m-h"><b>كلمة سر جديدة</b><button class="x" onclick="closeModal()">✕</button></div>
    <div class="ihint">الحساب: <b class="ltr">${esc(ident)}</b></div>
    ${fld('كلمة السر الجديدة',`<input id="mPw" class="ltr" type="text" autocomplete="new-password" placeholder="6 حروف على الأقل">`)}
    <div class="err" id="mErr" hidden></div>
    <div class="m-acts"><button class="confirm" id="mSave">حفظ وتعليم الطلب كتم</button></div>
    <div id="mCreated" hidden></div>`);
  const bad=m=>{const e=c.querySelector('#mErr');e.textContent=m;e.hidden=false;};
  /* بعد الحفظ: بنعرض كلمة السر مرة واحدة بس مع نسخ وواتساب */
  const showPw=(pw,extra)=>{
    const phone=(String(ident||'').match(/^01\d{9}$/)?ident:((String(ident||'').split('@')[0].match(/^0?1\d{9}$/))?String(ident).split('@')[0]:''));
    const wa=phone?('https://wa.me/20'+phone.replace(/^0/,'')+'?text='+encodeURIComponent('كلمة السر الجديدة بتاعتك على وصلي: '+pw)):'';
    c.querySelector('#mSave').style.display='none';
    const box=c.querySelector('#mCreated');
    box.hidden=false;
    box.innerHTML=`<div class="pwdout"><div class="pwdout-h">✅ ${extra||'كلمة السر اتغيّرت'}</div>
      <div class="pwdout-v" id="pwdVal">${esc(pw)}</div>
      <div class="pwdout-acts">
        <button class="mbtn" id="pwdCopy">📋 انسخ</button>
        ${wa?`<a class="mbtn wa" href="${wa}" target="_blank" rel="noopener">واتساب</a>`:''}
        <button class="mbtn" onclick="closeModal()">تم</button>
      </div>
      <div class="hint" style="margin-top:8px">الكلمة دي بتظهر هنا مرة واحدة بس — انسخها أو ابعتها دلوقتي.</div></div>`;
    const cp=box.querySelector('#pwdCopy');
    if(cp)cp.onclick=()=>{const v=pw;try{navigator.clipboard.writeText(v);toast('اتنسخت');}catch(e){const t=document.createElement('textarea');t.value=v;document.body.appendChild(t);t.select();try{document.execCommand('copy');toast('اتنسخت');}catch(_){}t.remove();}};
  };
  c.querySelector('#mSave').onclick=async()=>{
    const pw=c.querySelector('#mPw').value.trim();
    if(pw.length<6)return bad('كلمة السر 6 حروف على الأقل');
    const btn=c.querySelector('#mSave');btn.disabled=true;const lbl=btn.textContent;btn.textContent='بنحفظ…';
    const res=(typeof adminResetPassword==='function')?await adminResetPassword(ident,pw):{ok:false,msg:'مش متاح'};
    btn.disabled=false;btn.textContent=lbl;
    if(res&&res.ok){showPw(pw);try{renderACusts();}catch(e){}return;}
    /* مفيش حساب بالرقم ده: بنقترح نعمله حساب بكلمة السر دي */
    if(res&&res.no_account){
      const e=c.querySelector('#mErr');e.hidden=true;
      const box=c.querySelector('#mCreated');box.hidden=false;
      box.innerHTML=`<div class="pwdout"><div class="pwdout-h">مفيش حساب بالرقم ده</div>
        <div class="hint">تقدر تعمله حساب جديد دلوقتي بنفس كلمة السر.</div>
        <div class="pwdout-acts"><button class="mbtn" id="mkAcc">إنشاء حساب جديد</button><button class="mbtn" onclick="closeModal()">إلغاء</button></div></div>`;
      box.querySelector('#mkAcc').onclick=async()=>{
        const b2=box.querySelector('#mkAcc');b2.disabled=true;b2.textContent='بنعمل الحساب…';
        const r2=(typeof adminCreateAccount==='function')?await adminCreateAccount(ident,pw):{ok:false,msg:'مش متاح'};
        if(r2&&r2.ok){showPw(pw,'اتعمل حساب جديد بكلمة السر دي');try{renderACusts();}catch(e){}}
        else{b2.disabled=false;b2.textContent='إنشاء حساب جديد';bad((r2&&r2.msg)||'مش قادرين نعمل الحساب');}
      };
      return;
    }
    return bad((res&&res.msg)||'مش قادرين نغيّر كلمة السر');
  };
}
function custForm(id){
  const cu=id?CUSTOMERS.find(x=>x.id===id):null;
  const c=openModal(`<div class="m-h"><b>${cu?'تعديل عميل':'إضافة عميل'}</b><button class="x" onclick="closeModal()">✕</button></div>
    ${fld('الاسم',`<input id="mN" value="${cu?esc(cu.n):''}">`)}
    ${fld('الموبايل',`<input id="mPh" class="ltr" inputmode="numeric" maxlength="11" value="${cu?esc(cu.ph):''}">`)}
    ${fld('المنطقة (بتحدد الشحن والعمولة)',`<select id="mArea"><option value="">— اختار المنطقة —</option>${selOpts(ZONES.map(z=>z.n),cu?esc(cu.area||''):'')}</select>`)}
    ${fld('العنوان',`<input id="mAd" value="${cu?esc(cu.address||''):''}" placeholder="الشارع، رقم العمارة، الدور">`)}
    <div class="err" id="mErr" hidden></div>
    <div class="m-acts"><button class="confirm" id="mSave">${cu?'حفظ':'إضافة'}</button></div>`);
  c.querySelector('#mSave').onclick=()=>{
    const v=k=>c.querySelector(k).value.trim();
    const nm=v('#mN'),ph=v('#mPh').replace(/\D/g,''),ar=v('#mArea'),ad=v('#mAd');
    let msg='';if(nm.length<3)msg='اكتب الاسم';else if(!/^01\d{9}$/.test(ph))msg='رقم غير صحيح';else if(!ar)msg='اختار المنطقة';
    if(msg){const e=c.querySelector('#mErr');e.textContent=msg;e.hidden=false;return;}
    if(cu){cu.n=nm;cu.ph=ph;cu.area=ar;cu.address=ad;dbUpd('customers',{id:cu.id},{name:nm,phone:ph,area:ar,address:ad});}
    else{CUSTOMERS.push({id:Date.now(),n:nm,ph:ph,area:ar,address:ad});dbIns('customers',{name:nm,phone:ph,area:ar,address:ad}).then(()=>syncLoad());}
    closeModal();toast('تم');renderAdmin();
  };
}


/* ===== موقع المندوب: أيقونة خريطة صغيرة في قايمة المناديب وفي صفوف الطلبات ===== */
function courierLocOf(name){
  try{return (typeof LOCS!=='undefined'&&LOCS)?LOCS.find(l=>l.courier===name)||null:null;}catch(e){return null;}
}
function locAgeMs(l){try{return Date.now()-new Date(l.updated_at).getTime();}catch(e){return null;}}
function ageTxt(ms){
  if(ms==null)return '';
  const s=Math.round(ms/1000);
  if(s<60)return 'قبل '+s+' ثانية';
  const m=Math.round(s/60);
  if(m<60)return 'قبل '+m+' دقيقة';
  const h=Math.round(m/60);
  return 'قبل '+h+' ساعة';
}
function courierMapBtn(name){
  return `<button class="cmapbtn" data-cmap="${esc(name)}" title="موقع ${esc(name)}">🗺️</button>`;
}
function openCourierMap(name){
  const l=courierLocOf(name);
  const age=l?locAgeMs(l):null;
  const FRESH=5*60000;
  const fresh=l&&age!=null&&age<FRESH;
  const head=`<div class="m-h"><b>موقع ${esc(name)}</b><button class="x" onclick="closeModal()">✕</button></div>`;
  if(!fresh){
    const body=l
      ? `<div class="locstale">آخر موقع وصّل من ${esc(name)} كان ${ageTxt(age)} — مش حديث، فمش بنعرضه على الخريطة.</div>`
      : `<div class="locstale">مفيش موقع للمندوب ${esc(name)} دلوقتي. الموقع بيتبعت وهو شغال على أوردر والتطبيق مفتوح عنده.</div>`;
    openModal(head+body+`<div class="m-acts"><button class="mbtn" onclick="closeModal()">تمام</button></div>`);
    return;
  }
  const lat=+l.lat,lng=+l.lng;
  openModal(head+`<div class="locfresh">آخر تحديث للموقع ${ageTxt(age)}${l.accuracy?' · دقة ≈ '+Math.round(l.accuracy)+' م':''}</div>
    <div id="cmap" class="cmap"></div>
    <div class="m-acts"><a class="mbtn" target="_blank" rel="noopener" href="https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=17/${lat}/${lng}">افتح في خريطة</a><button class="mbtn" onclick="closeModal()">تمام</button></div>`);
  setTimeout(()=>{try{
    const m=L.map('cmap',{zoomControl:true,attributionControl:true}).setView([lat,lng],16);
    L.tileLayer(TILE,{maxZoom:19,attribution:TILE_ATTR}).addTo(m);
    L.marker([lat,lng]).addTo(m);
    setTimeout(()=>m.invalidateSize(),120);
  }catch(e){}},80);
}
document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[data-cmap]');
  if(b){e.preventDefault();openCourierMap(b.dataset.cmap);}
});
