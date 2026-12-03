/* ===== حسابات الإدارة — شاشة المالك (owner) بس ===== */
const STAFF={rows:[],loaded:false};
async function loadStaff(){
  if(typeof DB==='undefined'||!DB||typeof ME==='undefined'||!ME)return [];
  try{const r=await DB.rpc('owner_list_staff');STAFF.rows=(r&&!r.error&&Array.isArray(r.data))?r.data:[];}
  catch(e){STAFF.rows=[];}
  STAFF.loaded=true;return STAFF.rows;
}
function staffRoleLabel(r){return r==='owner'?'المالك':(r==='admin'?'أدمن':(r==='courier'?'مندوب':'عميل'));}
function renderAStaff(){
  const el=document.getElementById('atab-staff');if(!el)return;
  if(typeof ME==='undefined'||!ME||ME.role!=='owner'){
    el.innerHTML='<div class="card"><div class="empty">الشاشة دي للمالك بس</div></div>';return;
  }
  el.innerHTML='<div class="card"><div class="card-h"><b>حسابات الإدارة</b><small id="staffCount"></small></div>'
    +'<div class="tablewrap"><table class="at"><thead><tr><th>رقم الموبايل</th><th>الدور</th><th>آخر دخول</th><th>الحالة</th><th></th></tr></thead><tbody id="staffBody"></tbody></table></div></div>'
    +'<div class="card"><div class="card-h"><b>إضافة أدمن</b><small>بموبايل وكلمة سر</small></div>'
    +'<div class="m-acts" style="padding:12px 14px"><button class="confirm" id="staffAdd">إضافة أدمن جديد</button></div></div>';
  const add=document.getElementById('staffAdd');if(add)add.onclick=staffAddForm;
  paintStaff();
  loadStaff().then(paintStaff);
}
function paintStaff(){
  const body=document.getElementById('staffBody');if(!body)return;
  const rows=STAFF.rows||[];
  const cnt=document.getElementById('staffCount');if(cnt)cnt.textContent=rows.length?rows.length+' حساب':'';
  if(!rows.length){body.innerHTML='<tr><td colspan="5"><div class="empty">مفيش حسابات إدارة</div></td></tr>';return;}
  body.innerHTML=rows.map(function(x){
    const ph=String(x.email||'').split('@')[0];
    const owner=x.role==='owner';
    const last=x.last_sign_in?new Date(x.last_sign_in).toLocaleString('ar-EG'):'—';
    const acts=owner?'<span class="hint">محمي — مفيش تعديل عليه</span>'
      :'<button class="mbtn" data-sa="pw" data-em="'+esc(x.email)+'">كلمة سر</button> '
       +'<button class="mbtn" data-sa="tog" data-em="'+esc(x.email)+'" data-off="'+(x.disabled?'0':'1')+'">'+(x.disabled?'تشغيل':'إيقاف')+'</button> '
       +'<button class="mbtn" data-sa="demote" data-em="'+esc(x.email)+'">تنزيل لدور عميل</button>';
    return '<tr><td class="ltr" style="white-space:nowrap">'+esc(ph)+'</td><td>'+(owner?'<b>المالك</b>':esc(staffRoleLabel(x.role)))+'</td>'
      +'<td class="ltr" style="font-size:11px;white-space:nowrap">'+esc(last)+'</td>'
      +'<td>'+(x.disabled?'<span class="st cancel">موقوف</span>':'<span class="st done">شغال</span>')+'</td>'
      +'<td>'+acts+'</td></tr>';
  }).join('');
  body.querySelectorAll('[data-sa]').forEach(function(b){
    b.onclick=function(){staffAction(b.dataset.sa,b.dataset.em,b.dataset.off==='1');};
  });
}
async function staffAction(act,email,off){
  try{
    if(act==='pw'){if(typeof pwdResetForm==='function')pwdResetForm(email);return;}
    if(act==='tog'){
      const r=await DB.rpc('owner_set_disabled',{p_email:email,p_disabled:!!off});
      if(r&&r.error){toast('مش قادرين نغيّر حالة الحساب');return;}
      toast(off?'الحساب اتوقف — مش هيدخل':'الحساب رجع شغال');
      await loadStaff();paintStaff();return;
    }
    if(act==='demote'){
      const r=await DB.rpc('owner_set_staff',{p_email:email,p_role:'customer'});
      if(r&&r.error){toast('مش قادرين نغيّر الدور');return;}
      toast('الحساب بقى عميل — مش هيدخل لوحة التحكم');
      await loadStaff();paintStaff();return;
    }
  }catch(e){toast('حصلت مشكلة · جرّب تاني');}
}
function staffAddForm(){
  const c=openModal('<div class="m-h"><b>إضافة أدمن جديد</b><button class="x" onclick="closeModal()">✕</button></div>'
    +fld('رقم الموبايل','<input id="stPh" class="ltr" type="tel" inputmode="numeric" maxlength="11" placeholder="01xxxxxxxxx">')
    +fld('كلمة السر','<input id="stPw" class="ltr" type="text" autocomplete="new-password" placeholder="6 حروف على الأقل">')
    +'<div class="ihint">الأدمن بيدخل برقم الموبايل ده وكلمة السر دي — الحساب بيتعمل دلوقتي.</div>'
    +'<div class="err" id="stErr" hidden></div>'
    +'<div class="m-acts"><button class="confirm" id="stSave">إضافة</button></div>');
  const bad=function(m){const e=c.querySelector('#stErr');e.textContent=m;e.hidden=false;};
  c.querySelector('#stSave').onclick=async function(){
    const ph=c.querySelector('#stPh').value.replace(/\D/g,''),pw=c.querySelector('#stPw').value.trim();
    if(!/^01\d{9}$/.test(ph))return bad('رقم الموبايل لازم 11 رقم ويبدأ بـ 01');
    if(pw.length<6)return bad('كلمة السر 6 حروف على الأقل');
    const b=c.querySelector('#stSave');b.disabled=true;const l=b.textContent;b.textContent='بنضيف…';
    let res=null;
    try{res=await DB.rpc('owner_create_admin',{p_phone:ph,p_new:pw});}catch(e){}
    b.disabled=false;b.textContent=l;
    const ok=res&&!res.error&&res.data&&res.data.ok;
    if(!ok)return bad((res&&res.data&&res.data.msg)||'مش قادرين نضيف الأدمن');
    closeModal();toast('الأدمن اتضاف · يدخل بالموبايل '+ph);
    await loadStaff();paintStaff();
  };
}
