const ZONES=[{n:'المنصورة',f:15},{n:'طلخا',f:20},{n:'ميت غمر',f:25},{n:'شربين',f:30}];
/* سعر الشحن: بيتحدد من لوحة الإدارة (جدول zones). __ship = السعر الثابت، __all = طبّقه على كل المناطق */
var SHIP_DEFAULT=15, SHIP_ALL=false, SHIP_ROW_ID=null, SHIP_ALL_ROW_ID=null;
function shipFee(z){ if(SHIP_ALL)return SHIP_DEFAULT; return (z&&z.f>0)?z.f:SHIP_DEFAULT; }
function shipLabel(z){ return SHIP_ALL?'التوصيل':('التوصيل ('+((z&&z.n)||'')+')'); }
const PRODUCTS=[
 {id:1,n:'كباب مشوي (نص كيلو)',c:'مطعم البرنس',cat:'مشويات',p:180,e:'🍢'},
 {id:2,n:'كفتة مشوية (نص كيلو)',c:'مطعم البرنس',cat:'مشويات',p:160,e:'🍖'},
 {id:3,n:'فراخ مشوية (نص)',c:'مطعم البرنس',cat:'مشويات',p:140,e:'🍗'},
 {id:4,n:'رقاق باللحمة',c:'مطعم البرنس',cat:'مشويات',p:120,e:'🥟'},
 {id:5,n:'طرب مشوي',c:'مطعم البرنس',cat:'مشويات',p:150,e:'🥩'},
 {id:6,n:'سجق شرقي',c:'مطعم البرنس',cat:'مشويات',p:110,e:'🌭'},
 {id:7,n:'عيش بلدي (5 أرغفة)',c:'مطعم البرنس',cat:'مشويات',p:10,e:'🫓'},
 {id:8,n:'كشري وسط',c:'كشري التحرير',cat:'كشري',p:45,e:'🍛'},
 {id:9,n:'كشري كبير',c:'كشري التحرير',cat:'كشري',p:65,e:'🍛'},
 {id:10,n:'مكرونة بالصلصة',c:'كشري التحرير',cat:'كشري',p:35,e:'🍝'},
 {id:11,n:'حمص بالشطة',c:'كشري التحرير',cat:'كشري',p:25,e:'🥣'},
 {id:12,n:'سلطة خضرا',c:'كشري التحرير',cat:'كشري',p:15,e:'🥗'},
 {id:13,n:'رز بلبن',c:'كشري التحرير',cat:'كشري',p:20,e:'🍮'},
 {id:14,n:'بيتزا مارجريتا وسط',c:'بيتزا روميو',cat:'بيتزا',p:120,e:'🍕'},
 {id:15,n:'بيتزا سجق وسط',c:'بيتزا روميو',cat:'بيتزا',p:145,e:'🍕'},
 {id:16,n:'بيتزا فراخ رانش',c:'بيتزا روميو',cat:'بيتزا',p:155,e:'🍕'},
 {id:17,n:'باستا ألفريدو',c:'بيتزا روميو',cat:'بيتزا',p:135,e:'🍝'},
 {id:18,n:'موزاريلا ستيكس',c:'بيتزا روميو',cat:'بيتزا',p:75,e:'🧀'},
 {id:19,n:'كول سلو',c:'بيتزا روميو',cat:'بيتزا',p:25,e:'🥗'},
 {id:20,n:'قهوة تركي',c:'كافيه لافيرنا',cat:'كافيه',p:35,e:'☕'},
 {id:21,n:'لاتيه',c:'كافيه لافيرنا',cat:'كافيه',p:45,e:'🥛'},
 {id:22,n:'كابتشينو',c:'كافيه لافيرنا',cat:'كافيه',p:40,e:'☕'},
 {id:23,n:'عصير مانجو',c:'كافيه لافيرنا',cat:'كافيه',p:50,e:'🥤'},
 {id:24,n:'تشيز كيك',c:'كافيه لافيرنا',cat:'كافيه',p:65,e:'🍰'},
 {id:25,n:'كرواسون بالشوكولاتة',c:'كافيه لافيرنا',cat:'كافيه',p:30,e:'🥐'},
 {id:26,n:'طماطم (كيلو)',c:'بقالة الأسرة',cat:'بقالة',p:18,e:'🍅'},
 {id:27,n:'موز (كيلو)',c:'بقالة الأسرة',cat:'بقالة',p:25,e:'🍌'},
 {id:28,n:'مياه 6 × 1.5 لتر',c:'بقالة الأسرة',cat:'بقالة',p:30,e:'💧'},
 {id:29,n:'لبن رايب (كيلو)',c:'بقالة الأسرة',cat:'بقالة',p:22,e:'🥛'},
 {id:30,n:'بيض (طبق 30)',c:'بقالة الأسرة',cat:'بقالة',p:95,e:'🥚'},
 {id:31,n:'أرز مصري (كيلو)',c:'بقالة الأسرة',cat:'بقالة',p:32,e:'🍚'},
 {id:32,n:'زيت عافية 1 لتر',c:'بقالة الأسرة',cat:'بقالة',p:85,e:'🫒'},
 {id:33,n:'شاي العروسة',c:'بقالة الأسرة',cat:'بقالة',p:45,e:'🫖'},
 {id:34,n:'سكر (كيلو)',c:'بقالة الأسرة',cat:'بقالة',p:30,e:'🧂'},
 {id:35,n:'جبنة بيضا (نص كيلو)',c:'بقالة الأسرة',cat:'بقالة',p:55,e:'🧀'},
 {id:36,n:'بطاطس (كيلو)',c:'بقالة الأسرة',cat:'بقالة',p:15,e:'🥔'},
 {id:37,n:'بانادول 24 قرص',c:'صيدلية النور',cat:'صيدلية',p:45,e:'💊'},
 {id:38,n:'فيتامين سي',c:'صيدلية النور',cat:'صيدلية',p:60,e:'🧴'},
 {id:39,n:'كمامات (50)',c:'صيدلية النور',cat:'صيدلية',p:40,e:'😷'},
 {id:40,n:'مطهر يدين',c:'صيدلية النور',cat:'صيدلية',p:35,e:'🧴'}
];
const COMM=15;
const CUSTOMERS=[
 {id:1,n:'محمد السيد',ph:'01012340001'},{id:2,n:'سارة أحمد',ph:'01012340002'},
 {id:3,n:'كريم فؤاد',ph:'01012340003'},{id:4,n:'هبة مصطفى',ph:'01012340004'},
 {id:5,n:'أنس عبد الرحمن',ph:'01012340005'},{id:6,n:'مي حسن',ph:'01012340006'}
];
let ORDERS=[
 {id:'1048',n:'محمد السيد',r:'مطعم البرنس',a:'شارع الجيش، المنصورة · عمارة 12، الدور 3',amt:210,fee:15,pay:'كاش',st:'new',cr:'أحمد سمير',nt:'',settled:false,ts:Date.now()-10*60000},
 {id:'1047',n:'سارة أحمد',r:'كشري التحرير',a:'تقسيم الشهداء، المنصورة · بلوك 5',amt:85,fee:15,pay:'أونلاين',st:'new',cr:'',nt:'',settled:false,ts:Date.now()-40*60000},
 {id:'1046',n:'كريم فؤاد',r:'بيتزا روميو',a:'المشاية السفلية، المنصورة · برج النيل',amt:130,fee:15,pay:'كاش',st:'new',cr:'محمود عبد الله',nt:'',settled:false,ts:Date.now()-60*60000},
 {id:'1045',n:'هبة مصطفى',r:'كافيه لافيرنا',a:'طلخا، شارع بورسعيد · فوق الصيدلية',amt:95,fee:20,pay:'أونلاين',st:'done',cr:'أحمد سمير',nt:'',settled:false,ts:Date.now()-2*3600000},
 {id:'1044',n:'أنس عبد الرحمن',r:'مطعم البرنس',a:'شارع الجمهورية، المنصورة · الدور 2',amt:145,fee:15,pay:'كاش',st:'done',cr:'سيد إبراهيم',nt:'',settled:true,ts:Date.now()-3*3600000},
 {id:'1043',n:'مي حسن',r:'بقالة الأسرة',a:'ميت غمر، شارع 23 يوليو',amt:60,fee:25,pay:'أونلاين',st:'late',cr:'محمود عبد الله',nt:'',settled:false,ts:Date.now()-5*3600000}
];
const RESTS=[
 {n:'مطعم البرنس',e:'🍗',r:'4.8',t:'مشويات'},
 {n:'كشري التحرير',e:'🍛',r:'4.6',t:'كشري'},
 {n:'بيتزا روميو',e:'🍕',r:'4.7',t:'بيتزا'},
 {n:'كافيه لافيرنا',e:'☕',r:'4.5',t:'كافيه'},
 {n:'بقالة الأسرة',e:'🛒',r:'4.9',t:'بقالة'},
 {n:'صيدلية النور',e:'💊',r:'4.8',t:'صيدلية'}
];
const AROWS=[
 {id:'1051',c:'منى عبد الله',z:'المنصورة',d:'أحمد سمير',amt:145,st:'جاري التوصيل',k:'new'},
 {id:'1050',c:'طارق حسن',z:'طلخا',d:'محمود ع.',amt:320,st:'مع المندوب',k:'new'},
 {id:'1049',c:'نورا سالم',z:'المنصورة',d:'أحمد سمير',amt:95,st:'تم التسليم',k:'done'},
 {id:'1048',c:'عمرو زكي',z:'ميت غمر',d:'سيد إ.',amt:180,st:'تم التسليم',k:'done'},
 {id:'1047',c:'دينا فتحي',z:'شربين',d:'محمود ع.',amt:60,st:'مؤجل لبكرة',k:'late'},
 {id:'1046',c:'حسام الدين',z:'المنصورة',d:'لم يُوزّع',amt:75,st:'جديد',k:'new'}
];
const CHART=[{h:'10ص',v:14},{h:'11ص',v:22},{h:'12م',v:31},{h:'1م',v:27},{h:'2م',v:18},{h:'3م',v:24},{h:'4م',v:35},{h:'5م',v:28}];
const COURIERS=[{n:'أحمد سمير',s:'متصل · 3 أوردرات',on:1},{n:'محمود عبد الله',s:'متصل · 2 أوردر',on:1},{n:'سيد إبراهيم',s:'متصل · 4 أوردرات',on:1},{n:'خالد منصور',s:'استراحة',on:0},{n:'يوسف عادل',s:'متصل · 1 أوردر',on:1}];
const STLBL={new:'جديد',done:'تم التسليم',late:'مؤجل',rej:'مرفوض'};
const st={zone:0,cart:{},cat:'الكل',q:'',confirmed:null,pay:'cash',rest:null,form:{n:'',ph:'',ad:'',nt:''}};
function renderRestaurants(){
  $('#restCount').textContent=RESTS.length+' شركاء';
  $('#rests').innerHTML=RESTS.map(r=>`<div class="rest ${st.rest===r.n?'sel':''}" data-rest="${r.n}"><div class="rthumb">${r.e}</div>
    <b>${r.n}</b><small><span class="rate">★ ${r.r}</span> · ${r.t}</small></div>`).join('');
  $('#rests').querySelectorAll('[data-rest]').forEach(el=>el.onclick=()=>{
    st.rest=(st.rest===el.dataset.rest)?null:el.dataset.rest;
    st.cat='الكل';renderCats();renderRestaurants();renderProducts();renderMenuHead();
    toast(st.rest?('منيو '+st.rest):'كل الشركاء');
  });
}
function renderMenuHead(){
  const mh=$('#menuhead');
  const sel=!!st.rest;
  $('#restHead').hidden=sel;$('#rests').hidden=sel;
  if(!sel){mh.hidden=true;mh.innerHTML='';return;}
  mh.hidden=false;
  mh.innerHTML=`<span>منيو <b>${st.rest}</b></span><button id="clearRest">كل الشركاء ✕</button>`;
  $('#clearRest').onclick=()=>{st.rest=null;renderCats();renderRestaurants();renderProducts();renderMenuHead();};
}
const $=s=>document.querySelector(s);
const money=n=>n.toLocaleString('en-US')+' ج.م';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cartItems=()=>Object.keys(st.cart).map(k=>PRODUCTS.find(p=>p.id==k)).filter(Boolean).map(p=>({...p,q:st.cart[p.id]}));
const subTotal=()=>cartItems().reduce((a,i)=>a+i.p*i.q,0);
const itemsCount=()=>cartItems().reduce((a,i)=>a+i.q,0);

function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('on'),1800);}

function renderCats(){
  const cats=['الكل',...new Set(PRODUCTS.map(p=>p.cat))];
  $('#cats').innerHTML=cats.map(c=>`<button class="cat ${c===st.cat?'on':''}" data-cat="${c}">${c}</button>`).join('');
  $('#cats').querySelectorAll('.cat').forEach(b=>b.onclick=()=>{st.cat=b.dataset.cat;renderCats();renderProducts();});
}
function renderProducts(){
  const list=PRODUCTS.filter(p=>(!st.rest||p.c===st.rest)&&(st.cat==='الكل'||p.cat===st.cat)&&(!st.q||p.n.includes(st.q)));
  $('#prodCount').textContent=list.length+' صنف';
  $('#products').innerHTML=list.map(p=>{
    const q=st.cart[p.id]||0;
    return `<div class="pcard">${q?`<span class="qbadge">${q}</span>`:''}
      <div class="thumb">${p.e}</div>
      <div class="pname">${p.n}</div><div class="pcat">${p.c}</div>
      <div class="prow"><span class="price">${money(p.p)}</span><button class="add" data-add="${p.id}">+</button></div></div>`;
  }).join('')||'<div class="empty">مفيش نتايج للبحث ده</div>';
  $('#products').querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>addToCart(+b.dataset.add));
}
function addToCart(id){
  st.cart[id]=(st.cart[id]||0)+1;
  const p=PRODUCTS.find(x=>x.id===id);
  toast('اتضاف: '+p.n);
  renderProducts();renderCartBar();if($('#sheet').classList.contains('on'))renderSheet();
}
function renderCartBar(){
  const c=itemsCount();
  $('#cartCount').textContent=c?`${c} أصناف في السلة`:'السلة فاضية';
  $('#cartSub').textContent=c?'كمّل طلبك':'اختار حاجة تبدأ';
  $('#cartTotal').textContent=money(subTotal());
}
function renderSheet(){
  const body=$('#sheetBody');
  if(st.confirmed){
    const c=st.confirmed;
    body.innerHTML=`<div class="done"><div class="ok">✓</div><h3>تم استلام طلبك</h3>
      <p>رقم الطلب ${c.no} · ${money(c.total)} · ${c.pay==='cash'?'كاش عند الاستلام':'مدفوع أونلاين'}</p>
      <div class="osum">
        <div><span>الاسم</span><b>${esc(c.n)}</b></div>
        <div><span>الموبايل</span><b>${esc(c.ph)}</b></div>
        <div><span>العنوان</span><b>${esc(c.ad)}</b></div>
        ${c.lm?`<div><span>علامة مميزة</span><b>${esc(c.lm)}</b></div>`:''}
        ${c.nt?`<div><span>ملاحظات</span><b>${esc(c.nt)}</b></div>`:''}
      </div>
      <div class="osum">
        <div><span>الشحن</span><b>${money(c.fee||0)}</b></div>
        <div><span>الحالة</span><b id="confSt">${CSTL[(ORDERS.find(o=>String(o.id)===String(c.no))||{}).st]||'تم استلام طلبك'}</b></div>
      </div>
      <div class="sync">✓ الطلب وصل للوحة التحكم وتطبيق المندوب</div>
      <button class="confirm" id="goMyOrders" style="margin-top:10px">تتبّع الطلب في «طلباتي»</button></div>
      <div class="track">
        <div class="tstep on"><span class="tdot"></span><div><b>تم استلام الطلب</b><small>دلوقتي · ${c.no}</small></div></div>
        <div class="tstep"><span class="tdot"></span><div><b>جاري التجهيز</b><small>المتجر بيجهّز طلبك</small></div></div>
        <div class="tstep"><span class="tdot"></span><div><b>مع المندوب</b><small>${c.courier} · في الطريق ليك</small></div></div>
        <div class="tstep"><span class="tdot"></span><div><b>اتسلّم</b><small>${c.pay==='cash'?'الدفع كاش عند الاستلام':'مدفوع أونلاين'}</small></div></div>
      </div>
      <button class="confirm" id="newOrder">طلب جديد</button>`;
    $('#newOrder').onclick=()=>{st.cart={};st.confirmed=null;closeSheet();renderProducts();renderCartBar();};
    {const g=$('#goMyOrders');if(g)g.onclick=()=>{closeSheet();openMyOrders();};}
    return;
  }
  const items=cartItems();
  if(!items.length){body.innerHTML='<div class="empty">السلة فاضية، ضيف أصناف الأول</div>';return;}
  const f=st.form, zone0=ZONES[st.zone], fee=shipFee(zone0), total=subTotal()+fee;
  body.innerHTML=items.map(i=>`<div class="ci"><span class="th">${i.e}</span>
      <div class="nm">${i.n}<small>${money(i.p)} × ${i.q}</small></div>
      <div class="qty"><button data-minus="${i.id}">−</button><b>${i.q}</b><button data-plus="${i.id}">+</button></div></div>`).join('')
    +`<div class="frm">
        <div class="frm-h">بيانات التوصيل</div>
        <label class="fld"><span>الاسم</span><input id="fName" type="text" autocomplete="name" placeholder="اسمك بالكامل" value="${esc(f.n)}"></label>
        <label class="fld"><span>رقم الموبايل</span><input id="fPhone" type="tel" inputmode="numeric" maxlength="11" autocomplete="tel" placeholder="01xxxxxxxxx" value="${esc(f.ph)}"></label>
        <label class="fld"><span>العنوان</span><input id="fAddr" type="text" autocomplete="street-address" placeholder="الشارع، رقم العمارة، الدور" value="${esc(f.ad)}"></label>
        <label class="fld"><span>علامة مميزة (قريبة من العنوان)</span><input id="fLm" type="text" placeholder="مثال: جنب صيدلية الأمل، قدام مسجد النور" value="${esc(f.lm||'')}"></label>
        <label class="fld"><span>ملاحظات على الطلب (اختياري)</span><input id="fNote" type="text" placeholder="مثال: الجرس مش شغال، كلمني قبل الوصول" value="${esc(f.nt)}"></label>
        <div class="locpick">
          <div class="lp-h"><b>📍 موقعك على الخريطة (اختياري)</b><span>يساعد المندوب يوصلك أسرع</span></div>
          ${(f.lat!=null)?`<div class="lp-set">تم تحديد الموقع · ${esc(f.lbl||'')}<button type="button" class="lp-c" id="clearLoc">مسح</button></div>`:`<button type="button" class="lp-btn" id="pickLoc">حدّد موقعك على الخريطة</button>`}
          <div id="locBox" hidden>
            <div id="pickMap" class="pickmap"></div>
            <div class="lp-row"><button type="button" id="useMyPos">📍 موقعي الحالي</button><button type="button" id="closeLoc">تم</button></div>
            <div id="locTxt" class="lp-txt">دوس على الخريطة تحدّد مكانك أو اسحب الدبوس</div>
          </div>
        </div>
        <div class="err" id="fErr" hidden></div>
      </div>
      <div class="selwrap"><span>منطقة التوصيل</span><select id="zoneSel">${ZONES.map((z,i)=>`<option value="${i}" ${i===st.zone?'selected':''}>${z.n} · ${shipFee(z)} ج.م</option>`).join('')}</select></div>
      <div class="payopts">
        <div class="payopt ${st.pay==='cash'?'on':''}" data-pay="cash"><span class="dot"></span><div>كاش عند الاستلام<small>المندوب بيحصّل المبلغ</small></div></div>
        <div class="payopt ${st.pay==='online'?'on':''}" data-pay="online"><span class="dot"></span><div>دفع أونلاين<small>فوري أو كارت</small></div></div>
      </div>
      <div class="tot"><span>المنتجات</span><span>${money(subTotal())}</span></div>
      <div class="tot"><span id="feeLbl">${shipLabel(zone0)}</span><span id="feeVal">${money(fee)}</span></div>
      <div class="tot big"><span>الإجمالي</span><span id="totVal">${money(total)}</span></div>
      <button class="confirm" id="doConfirm">تأكيد الطلب · ${st.pay==='cash'?'كاش عند الاستلام':'دفع أونلاين'}</button>`;
  const bind=(sel,k)=>{const el=$(sel);el.oninput=()=>{st.form[k]=el.value;const e=$('#fErr');if(e)e.hidden=true;};};
  bind('#fName','n');bind('#fPhone','ph');bind('#fAddr','ad');bind('#fNote','nt');bind('#fLm','lm');
  {const b=$('#pickLoc');if(b)b.onclick=()=>openPickMap();}
  {const b=$('#useMyPos');if(b)b.onclick=()=>{try{navigator.geolocation.getCurrentPosition(function(p){setPick(p.coords.latitude,p.coords.longitude);},function(){toast('مش قادر أجيب موقعك، دوس على الخريطة');});}catch(e){}};}
  {const b=$('#closeLoc');if(b)b.onclick=()=>{const bx=$('#locBox');if(bx)bx.hidden=true;renderSheet();};}
  {const b=$('#clearLoc');if(b)b.onclick=()=>clearPick();}
  body.querySelectorAll('[data-pay]').forEach(el=>el.onclick=()=>{
    st.pay=el.dataset.pay;
    body.querySelectorAll('[data-pay]').forEach(x=>x.classList.toggle('on',x.dataset.pay===st.pay));
    $('#doConfirm').textContent='تأكيد الطلب · '+(st.pay==='cash'?'كاش عند الاستلام':'دفع أونلاين');
  });
  body.querySelectorAll('[data-plus]').forEach(b=>b.onclick=()=>{st.cart[b.dataset.plus]++;renderProducts();renderCartBar();renderSheet();});
  body.querySelectorAll('[data-minus]').forEach(b=>b.onclick=()=>{
    const k=b.dataset.minus;st.cart[k]--;if(st.cart[k]<=0)delete st.cart[k];
    renderProducts();renderCartBar();renderSheet();});
  $('#zoneSel').onchange=e=>{
    st.zone=+e.target.value;const nf=shipFee(ZONES[st.zone]);
    $('#feeLbl').textContent=shipLabel(ZONES[st.zone]);
    $('#feeVal').textContent=money(nf);
    $('#totVal').textContent=money(subTotal()+nf);
    toast('التوصيل لـ '+ZONES[st.zone].n+' · '+nf+' ج.م');
  };
  $('#doConfirm').onclick=async()=>{
    const nm=(st.form.n||'').trim(), ph=(st.form.ph||'').replace(/\D/g,''), ad=(st.form.ad||'').trim(), lm=(st.form.lm||'').trim();
    let msg='';
    if(nm.length<3)msg='اكتب اسمك بالكامل';
    else if(!/^01\d{9}$/.test(ph))msg='رقم الموبايل لازم 11 رقم ويبدأ بـ 01';
    else if(ad.length<8)msg='اكتب العنوان بالتفصيل: الشارع ورقم العمارة والدور';
    if(msg){
      const e=$('#fErr');e.textContent=msg;e.hidden=false;
      const tgt=nm.length<3?$('#fName'):(!/^01\d{9}$/.test(ph)?$('#fPhone'):$('#fAddr'));
      if(tgt)tgt.focus();return;
    }
    const items2=cartItems(), z=ZONES[st.zone], tt=subTotal()+shipFee(z);
    const num=(typeof newOrderId==='function')?newOrderId():String(Date.now()).slice(-6);
    const restName=items2.length?items2[0].c:'طلب';
    const lp=(typeof ME!=='undefined'&&ME&&ME.role==='customer')?ME.phone:ph;
    const ord={id:num,n:nm,ph:lp,r:restName,a:z.n+' · '+ad+(lm?' · علامة مميزة: '+lm:''),z:z.n,amt:tt,fee:shipFee(z),pay:(st.pay==='cash'?'كاش':'أونلاين'),st:'new',cr:'',nt:((st.form.nt||'').trim()+(lp!==ph?' · رقم للتواصل: '+ph:'')).trim(),settled:false,ts:Date.now(),lat:(st.form.lat!=null?+st.form.lat:null),lng:(st.form.lng!=null?+st.form.lng:null),lblr:(st.form.lbl||'')};
    const btn=$('#doConfirm');
    if(btn&&btn.dataset.busy)return;
    if(btn){btn.dataset.busy='1';btn.textContent='جاري إرسال الطلب…';}
    let sent=true;
    if(typeof dbIns==='function'){
      try{const r=await dbIns('orders',orderRow(ord));sent=!(r&&r.error);}catch(e){sent=false;}
    }
    if(!sent){
      if(btn){delete btn.dataset.busy;btn.textContent='تأكيد الطلب';}
      const e=$('#fErr');e.textContent='تعذّر إرسال الطلب. اتأكد من الاتصال وحاول تاني، سلتك زي ما هي.';e.hidden=false;
      toast('الطلب مابعتش، حاول تاني');return;
    }
    ORDERS.unshift(ord);
    AROWS.unshift({id:num,c:nm,ph:ph,z:z.n,d:'لم يُوزّع',amt:tt,st:'جديد',k:'new'});
    let cu=CUSTOMERS.find(x=>x.ph===ph);
    if(!cu){cu={id:Date.now(),n:nm,ph:ph};CUSTOMERS.push(cu);if(typeof dbIns==='function')dbIns('customers',{name:nm,phone:ph});}
    else if(cu.n!==nm){cu.n=nm;if(typeof dbUpd==='function')dbUpd('customers',{phone:ph},{name:nm});}
    st.cart={};
    st.confirmed={no:num,total:tt,fee:shipFee(z),zone:z.n,courier:'',pay:st.pay,n:nm,ph:ph,ad:z.n+' · '+ad,lm:lm,nt:(st.form.nt||'').trim()};
    if(btn)delete btn.dataset.busy;
    renderSheet();renderCartBar();renderProducts();renderCourier();if(typeof renderAdmin==='function')renderAdmin();
    toast('تم تأكيد الطلب ✓');
    if(typeof syncLoad==='function')syncLoad().then(()=>{renderMyOrders();}).catch(()=>{});
  };
}
function openSheet(){
  var sh=document.getElementById('sheet');
  try{sh.classList.add('on');}catch(e){}
  try{renderSheet();}catch(e){console.warn('renderSheet',e);}
  var ok=false;
  try{if(typeof sh.showModal==='function'){if(!sh.open)sh.showModal();ok=sh.open;}}catch(e){console.warn('showModal',e);}
  if(!ok){sh.classList.add('fb');try{sh.setAttribute('open','');}catch(e){}document.body.classList.add('lock');}
  try{var bd=document.getElementById('sheetBody');if(bd)bd.scrollTop=0;}catch(e){}
}
function closeSheet(){
  var sh=document.getElementById('sheet');
  try{if(typeof sh.close==='function'&&sh.open)sh.close();}catch(e){}
  try{sh.removeAttribute('open');sh.classList.remove('on','fb');document.body.classList.remove('lock','co-open');}catch(e){}
}

function renderCourier(){
  const done=ORDERS.filter(o=>o.st==='done');
  const coll=done.reduce((a,o)=>a+o.amt,0);
  $('#cKpis').innerHTML=[
    ['أوردرات النهاردة',ORDERS.length,''],
    ['اتسلّم',done.length,'t'],
    ['التحصيل',money(coll),'t'],
    ['عمولتي',money(done.length*15),'c']
  ].map(([l,v,c])=>`<div class="kpi ${c}"><small>${l}</small><b>${v}</b></div>`).join('');
  $('#cOpen').textContent=ORDERS.filter(o=>o.st==='new').length+' مستنيين التسليم · '+ORDERS.filter(o=>o.st!=='new').length+' متحلّين';
  $('#cOrders').innerHTML=ORDERS.map(o=>`
    <div class="ocard is-${o.st}">
      <div class="oh"><span class="oid">أوردر رقم ${o.id}</span><span class="st ${o.st}">${STLBL[o.st]}</span></div>
      <div class="oname">${o.n}</div>
      <div class="ostops"><span>🏪 استلام من: ${o.r}</span><span>🏠 تسليم: ${o.a}</span>${o.ph?`<span>📞 ${o.ph}</span>`:''}<span>💵 ${o.pay} · ${money(o.amt)}</span>${(o.lat!=null&&o.lng!=null)?`<span>📍 ${(+o.lat).toFixed(5)}, ${(+o.lng).toFixed(5)} · <a href="https://www.openstreetmap.org/?mlat=${o.lat}&mlon=${o.lng}#map=17/${o.lat}/${o.lng}" target="_blank" style="color:#e8b944">ملاحة</a></span>`:''}</div>
      <div class="ofoot"><span class="amt">${money(o.amt)}</span>
        <div class="acts">${(o.st==='new'||o.st==='assigned')?`<button class="go" data-st="onway" data-id="${o.id}">🛵 بدء التوصيل</button>`:''}<button class="ok" data-st="done" data-id="${o.id}">تم التسليم</button>
        <button class="wa" data-st="late" data-id="${o.id}">تأجيل</button>
        <button class="no" data-st="rej" data-id="${o.id}">رفض</button></div></div></div>`).join('');
  $('#cOrders').querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{
    const o=ORDERS.find(x=>x.id===b.dataset.id);if(!o)return;o.st=b.dataset.st;
    if(typeof dbUpd==='function')dbUpd('orders',{id:String(o.id)},{status:o.st});
    if(typeof startShare==='function'){
      if(o.st==='onway')startShare(o.id);
      else if(!ORDERS.some(x=>x.st==='onway'))stopShare();
    }
    toast('أوردر #'+o.id+' · '+STLBL[o.st]);renderCourier();if(typeof renderAdmin==='function')renderAdmin();});
}
/* renderAdmin lives in admin.js */
const auth={customer:false,courier:false,admin:false};
function show(v){
  const dash=v==='admin-dash';
  const view=dash?'admin':v;
  const key=(v==='clogin'?'customer':(v==='klogin'?'courier':view));
  document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('on',t.dataset.view===key));
  document.querySelectorAll('.view').forEach(s=>s.classList.toggle('on',s.id==='v-'+view));
  if(view==='admin'){$('#adminLogin').hidden=dash;$('#adminPanel').hidden=!dash;if(dash&&typeof renderAdmin==='function')renderAdmin();}
  if(location.hash!=='#'+v)history.replaceState(null,'','#'+v);
}
function goto(v){
  if(v==='customer'&&!auth.customer)v='clogin';
  if(v==='courier'&&!auth.courier)v='klogin';
  if(v==='admin-dash'&&!auth.admin)v='admin';
  if(v==='myorders'&&!auth.customer)v='clogin';
  show(v);
}
const okPhone=s=>/^01\d{9}$/.test(s);
$('#cLogin').onclick=()=>{
  const ph=$('#cPhone').value.replace(/\s/g,''), cd=$('#cCode').value.trim();
  if(!okPhone(ph)){toast('اكتب رقم موبايل مصري صحيح · 11 رقم');return;}
  if(!/^\d{4}$/.test(cd)){toast('اكتب كود الدخول · 4 أرقام');return;}
  appLogin('customer',ph+'@wasally.app','w'+cd+ph,true);
};
$('#kLogin').onclick=()=>{
  const ph=$('#kPhone').value.replace(/\s/g,''), pw=$('#kPass').value;
  if(!okPhone(ph)){toast('اكتب رقم موبايل المندوب · 11 رقم');return;}
  if(pw.length<6){toast('اكتب كلمة السر');return;}
  appLogin('courier','c'+ph+'@wasally.app',pw,false);
};
$('#doLogin').onclick=()=>{
  const em=$('#aEmail').value.trim().toLowerCase(), pw=$('#aPass').value;
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){toast('اكتب البريد الإلكتروني');return;}
  if(pw.length<6){toast('كلمة السر 6 حروف على الأقل');return;}
  appLogin('admin',em,pw,false);
};
document.querySelectorAll('.tab').forEach(t=>t.onclick=()=>goto(t.dataset.view));
$('#q').oninput=e=>{st.q=e.target.value.trim();renderProducts();};
$('#locBtn').onclick=()=>{st.zone=(st.zone+1)%ZONES.length;$('#locName').textContent=ZONES[st.zone].n;toast('منطقتك: '+ZONES[st.zone].n+' · التوصيل '+ZONES[st.zone].f+' ج.م');};
$('#openCart').onclick=openSheet;
{const ob=document.getElementById('openBar');if(ob)ob.onclick=openSheet;}
$('#closeCart').onclick=closeSheet;
{const b=document.getElementById('myOrdersBtn');if(b)b.onclick=()=>openMyOrders();}
{const b=document.getElementById('moBack');if(b)b.onclick=()=>goto('customer');}
document.querySelectorAll('.roleseg .rs').forEach(b=>b.onclick=()=>show(b.dataset.go));
{const sh=document.getElementById('sheet');sh.addEventListener('cancel',function(){closeSheet();});sh.addEventListener('click',function(e){if(e.target===sh)closeSheet();});}
const h0=location.hash;
const isWelcome=(!h0||h0==='#welcome');
const cartDemo=(h0==='#cart');
const doneDemo=(h0==='#done');
const menuDemo=(h0==='#menu');
if(cartDemo||doneDemo){st.cart={1:1,2:1,6:1};}
if(menuDemo){st.rest='مطعم البرنس';}
if(!isWelcome)$('#splash').classList.add('off');
$('#startDemo').onclick=()=>{$('#splash').classList.add('off');};
renderRestaurants();renderCats();renderProducts();renderMenuHead();renderCartBar();renderCourier();if(typeof renderAdmin==='function')renderAdmin();
goto((isWelcome||cartDemo||doneDemo||menuDemo)?'customer':h0.slice(1));
if(cartDemo||doneDemo){renderCartBar();renderProducts();openSheet();}
if(doneDemo){st.confirmed={no:'1058',total:465,courier:'أحمد سمير',pay:'cash'};renderSheet();}

/* logout */
function logout(role){
  if(typeof authSignOut==='function')authSignOut();auth[role]=false;closeSheet();closeModal&&closeModal();
  if(typeof st!=='undefined')st.confirmed=null;
  show(role==='admin'?'admin':(role==='courier'?'klogin':'clogin'));
  toast('تم تسجيل الخروج');
}
const _lb=(id,role)=>{const b=$(id);if(b)b.onclick=()=>logout(role);};
_lb('#cLogout','customer');_lb('#kLogout','courier');_lb('#aLogout','admin');


/* ===== طلباتي (العميل) ===== */
const CSTL={new:'تم استلام طلبك',assigned:'تم قبول الطلب',onway:'مع المندوب',done:'تم التسليم',cancel:'ملغي',rej:'ملغي',late:'متأخر'};
function fmtWhen(ts){try{return new Date(ts||Date.now()).toLocaleString('ar-EG',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});}catch(e){return '';}}
function payLbl(v){return (v==='كاش'||v==='cash')?'كاش عند الاستلام':'مدفوع أونلاين';}
function myOrders(){
  if(typeof ME==='undefined'||!ME)return [];
  const ph=ME.phone||'';
  return ORDERS.filter(o=>o.ph===ph||(o.nt||'').indexOf(ph)>=0).slice().sort((a,b)=>(b.ts||0)-(a.ts||0));
}
function activeMyOrder(){
  const l=myOrders();
  return l.find(o=>o.st==='onway')||l.find(o=>o.st==='assigned')||null;
}
let MOM=null,MOK=null,MOCK=null,MOKEY='';
function renderMyTrack(){
  const box=$('#myTrack');if(!box)return;
  const o=activeMyOrder();
  if(!o||!o.cr){box.hidden=true;box.innerHTML='';MOM=null;MOK=null;MOCK=null;MOKEY='';return;}
  const key=String(o.id)+'|'+o.cr;
  const loc=LOCS.find(l=>l.courier===o.cr);
  const fresh=!!(loc&&(Date.now()-new Date(loc.updated_at||0).getTime())<10*60000);
  const cou=(typeof COURIERS!=='undefined'?COURIERS:[]).find(c=>c.n===o.cr)||{};
  if(key!==MOKEY){
    box.hidden=false;
    box.innerHTML='<div class="trackbox">'
      +'<div class="tb-h"><b>🛵 المندوب في الطريق ليك</b><span>أوردر #'+esc(String(o.id))+'</span></div>'
      +'<div id="moTrackMap" class="tb-map"></div>'
      +'<div class="tb-f"><span>المندوب: <b>'+esc(o.cr)+'</b></span>'
      +(cou.ph?'<a class="callbtn" href="tel:'+esc(cou.ph)+'">📞 '+esc(cou.ph)+'</a>':'<span class="tb-s">📞 رقم المندوب في تطبيق المندوب</span>')
      +'</div>'
      +'<div class="tb-n" id="moTrackNote">'+(fresh?'بيتحرك ناحيتك · بيتحدّث تلقائي':'لسه بيحدّد موقعه')+'</div>'
      +'</div>';
    MOKEY=key;MOK=null;MOCK=null;MOM=null;
    if(window.L)MOM=mkMap('moTrackMap');
  }else{
    const n=$('#moTrackNote');if(n)n.textContent=fresh?'بيتحرك ناحيتك · بيتحدّث تلقائي':'لسه بيحدّد موقعه';
  }
  if(!window.L||!MOM)return;
  setTimeout(function(){try{MOM.invalidateSize();}catch(e){}},60);
  if(!fresh)return;
  const ll=[loc.lat,loc.lng];
  if(!MOK)MOK=L.marker(ll,{icon:mk()}).addTo(MOM).bindTooltip(o.cr);
  else MOK.setLatLng(ll);
  const home=(o.lat!=null&&o.lng!=null)?[+o.lat,+o.lng]:window.MYPOS;
  if(home){
    if(!MOCK)MOCK=L.marker(home,{icon:mkHome()}).addTo(MOM).bindTooltip('انت هنا');
    else MOCK.setLatLng(home);
  }
  if(!MOM._fit){
    const pts=[ll].concat(home?[home]:[]);
    try{MOM.fitBounds(pts,{maxZoom:16,padding:[40,40]});}catch(e){MOM.setView(ll,15);}
    MOM._fit=1;
  }
}
const mkHome=()=>window.L&&L.divIcon({className:'mkh',html:'🏠',iconSize:[30,30],iconAnchor:[15,15]});
function renderMyOrders(){
  const el=$('#myOrders');if(!el)return;
  const list=myOrders();
  if(!list.length){el.innerHTML='<div class="empty">لسه مفيش طلبات. اطلب من الصفحة الرئيسية.</div>';renderMyTrack();return;}
  el.innerHTML=list.map(function(o){
    const st=o.st||'new';
    return '<div class="moc" data-mo="1">'
      +'<div class="moc-h"><b>طلب رقم '+esc(String(o.id))+'</b><span class="cst st-'+esc(st)+'">'+(CSTL[st]||'تم استلام طلبك')+'</span></div>'
      +'<div class="moc-m">'+fmtWhen(o.ts)+' · '+money(o.amt)+' · '+payLbl(o.pay)+'</div>'
      +'<div class="moc-d">'+esc(o.r||'')+' · '+esc(o.a||'')+'</div>'
      +'<div class="moc-x" hidden>'
      +'<div><span>الاسم</span><b>'+esc(o.n||'')+'</b></div>'
      +'<div><span>الموبايل</span><b>'+esc(o.ph||'')+'</b></div>'
      +'<div><span>العنوان</span><b>'+esc(o.a||'')+'</b></div>'
      +'<div><span>الشحن</span><b>'+money(o.fee||0)+'</b></div>'
      +'<div><span>الإجمالي</span><b>'+money(o.amt)+'</b></div>'
      +'<div><span>المندوب</span><b>'+esc(o.cr||'لسه بيتوزّع')+'</b></div>'
      +(o.nt?'<div><span>ملاحظات</span><b>'+esc(o.nt)+'</b></div>':'')
      +'</div></div>';
  }).join('');
  el.querySelectorAll('[data-mo]').forEach(function(c){c.onclick=function(){const x=c.querySelector('.moc-x');if(x)x.hidden=!x.hidden;};});
  renderMyTrack();
}
function askMyPos(){
  try{
    if(window.MYPOS||!navigator.geolocation)return;
    navigator.geolocation.getCurrentPosition(function(p){
      window.MYPOS=[p.coords.latitude,p.coords.longitude];renderMyTrack();
    },function(){},{enableHighAccuracy:false,timeout:8000,maximumAge:60000});
  }catch(e){}
}
function openMyOrders(){renderMyOrders();show('myorders');askMyPos();if(typeof syncLoad==='function')syncLoad().then(renderMyOrders).catch(function(){});}
let MYORD_CH=null,MYORD_T=null;
function watchMyOrders(){
  if(typeof DB==='undefined'||!DB||typeof ME==='undefined'||!ME)return;
  const refresh=function(){if(typeof syncLoad==='function')syncLoad().then(function(){renderMyOrders();if(st.confirmed)renderSheet();}).catch(function(){});};
  try{if(!MYORD_CH){MYORD_CH=DB.channel('w-myord').on('postgres_changes',{event:'*',schema:'public',table:'orders'},refresh).subscribe();}}catch(e){}
  if(!MYORD_T){MYORD_T=setInterval(function(){if(typeof ME==='undefined'||!ME||ME.role!=='customer')return;refresh();},20000);}
}

/* ===== اختيار الموقع (اختياري) ===== */
let PMAP=null, PMARK=null;
function locLabelFrom(lat,lng){ return lat.toFixed(5)+','+lng.toFixed(5); }
function openPickMap(){
  const box=$('#locBox'); if(!box) return;
  box.hidden=false;
  if(!window.L){ $('#locTxt').textContent='الخريطة محتاجة اتصال بالإنترنت'; return; }
  if(!PMAP){
    PMAP=L.map('pickMap',{zoomControl:true,attributionControl:true}).setView([31.0409,31.3785],13);
    L.tileLayer(TILE,{maxZoom:19,attribution:TILE_ATTR}).addTo(PMAP);
    PMAP.on('click',function(e){ setPick(e.latlng.lat,e.latlng.lng); });
  }
  setTimeout(function(){try{PMAP.invalidateSize();}catch(e){}},80);
  if(st.form.lat!=null){ setPick(st.form.lat,st.form.lng,true); }
}
function setPick(lat,lng,quiet){
  st.form.lat=+lat; st.form.lng=+lng;
  st.form.lbl=locLabelFrom(+lat,+lng);
  if(window.L&&PMAP){
    if(!PMARK) PMARK=L.marker([lat,lng],{icon:mkHome(),draggable:true}).addTo(PMAP);
    else PMARK.setLatLng([lat,lng]);
    PMARK.off('dragend');
    PMARK.on('dragend',function(){const p=PMARK.getLatLng();setPick(p.lat,p.lng,true);});
    PMAP.setView([lat,lng],16);
  }
  const t=$('#locTxt'); if(t) t.textContent='الموقع اتحدد: '+st.form.lbl;
  if(!quiet) toast('الموقع اتحدد ✓');
}
function clearPick(){
  st.form.lat=null; st.form.lng=null; st.form.lbl='';
  if(PMARK&&PMAP){PMAP.removeLayer(PMARK);PMARK=null;}
  const t=$('#locTxt'); if(t) t.textContent='دوس على الخريطة تحدّد مكانك';
  renderSheet();
}

/* ===== تنبيه الأوردر الجديد (ديسكتوب + موبايل) ===== */
let KNOWN_IDS=null, UNREAD=0;
function pushBanner(o){
  let host=document.getElementById('pushHost');
  if(!host){host=document.createElement('div');host.id='pushHost';document.body.appendChild(host);}
  const el=document.createElement('div');
  el.className='pushcard';
  el.innerHTML='<div class="pc-ic">🔔</div><div class="pc-tx"><b>أوردر جديد · '+esc(String(o.id))+'</b>'
    +'<span>'+esc(o.n||'')+' · '+money(o.amt)+' · '+(o.z?esc(o.z):'')+'</span></div>'
    +'<button class="pc-x">✕</button>';
  el.querySelector('.pc-x').onclick=function(){el.remove();};
  host.appendChild(el);
  setTimeout(function(){try{el.remove();}catch(e){}},9000);
}
let _notifAudio=null;
function playNotifSound(){
  try{
    if(!_notifAudio){_notifAudio=new Audio('./sound/notify.mp3');_notifAudio.preload='auto';_notifAudio.volume=0.9;}
    _notifAudio.currentTime=0;
    const p=_notifAudio.play();
    if(p&&p.catch)p.catch(function(){try{if(typeof beep==='function')beep();}catch(e){}});
  }catch(e){try{if(typeof beep==='function')beep();}catch(e2){}}
}
function updateUnread(){
  const tab=document.querySelector('[data-atab="orders"]');
  if(tab){
    let b=tab.querySelector('.unread');
    if(UNREAD>0){ if(!b){b=document.createElement('i');b.className='unread';tab.appendChild(b);} b.textContent=UNREAD; }
    else if(b) b.remove();
  }
  const chip=document.getElementById('cOpen');
  if(chip&&UNREAD>0){ /* الكارت بيتحدّث لوحده */ }
}
function clearUnread(){UNREAD=0;updateUnread();}
function checkNewOrders(){
  if(typeof ME==='undefined'||!ME)return;
  if(ME.role==='customer')return;
  const list=(ME.role==='courier')?ORDERS.filter(o=>o.cr===ME.courier):ORDERS;
  const ids=new Set(list.map(o=>String(o.id)));
  if(KNOWN_IDS){
    const fresh=list.filter(o=>!KNOWN_IDS.has(String(o.id)));
    if(fresh.length){
      fresh.sort(function(a,b){return (b.ts||0)-(a.ts||0);});
      fresh.slice(0,3).forEach(function(o){
        pushBanner(o);
        playNotifSound();
        try{if(document.hidden&&window.Notification&&Notification.permission==='granted')new Notification('أوردر جديد · '+String(o.id),{body:(o.n||'')+' · '+money(o.amt)});}catch(e){}
      });
      UNREAD+=fresh.length;updateUnread();
    }
  }
  KNOWN_IDS=ids;
}

document.addEventListener('click',function(ev){
  const t=ev.target&&ev.target.closest?ev.target.closest('[data-atab="orders"]'):null;
  if(t){try{clearUnread();}catch(e){}}
},true);
