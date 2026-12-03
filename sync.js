/* ===== Wasally sync layer (Supabase) ===== */
const SUPA_URL='https://kjizkbhbnwjezxlemlda.supabase.co';
const SUPA_KEY='sb_publishable_jtWPPDaAZwV40sO_3AmaTg_WuyaLVkN';
let DB=null, SYNC_ON=false;
try{ if(window.supabase && SUPA_URL) DB=window.supabase.createClient(SUPA_URL,SUPA_KEY); }catch(e){ DB=null; }

const mapOrder=o=>({id:String(o.id),n:o.name,ph:o.phone,a:o.address,z:o.zone,r:o.restaurant,
  amt:o.amount|0,fee:o.fee|0,pay:o.pay,st:o.status,cr:o.courier||'',nt:o.note||'',settled:!!o.settled,
  ts:o.ts?new Date(o.ts).getTime():Date.now()});
const mapProduct=p=>({id:p.id,n:p.name,c:p.restaurant,cat:p.category,p:p.price|0,e:p.emoji});
const mapRest=r=>({id:r.id,n:r.name,e:r.emoji,r:r.rating,t:r.type});
const mapZone=z=>({id:z.id,n:z.name,f:z.fee|0});
const mapCourier=c=>({id:c.id,n:c.name,ph:c.phone||'',on:!!c.online,s:''});
const mapCustomer=c=>({id:c.id,n:c.name,ph:c.phone});
const replaceArr=(arr,rows)=>{arr.splice(0,arr.length,...rows);};

async function syncLoad(){
  if(!DB)return;
  try{
    const [o,p,r,z,c,cu]=await Promise.all([
      DB.from('orders').select('*').order('ts',{ascending:false}),
      DB.from('products').select('*').order('id'),
      DB.from('restaurants').select('*').order('id'),
      DB.from('zones').select('*').order('id'),
      DB.from('couriers').select('*').order('id'),
      DB.from('customers').select('*').order('id')]);
    if(o.error)throw o.error;
    replaceArr(ORDERS,o.data.map(mapOrder));
    replaceArr(PRODUCTS,p.data.map(mapProduct));
    replaceArr(RESTS,r.data.map(mapRest));
    replaceArr(ZONES,z.data.map(mapZone));
    replaceArr(COURIERS,c.data.map(mapCourier));
    replaceArr(CUSTOMERS,cu.data.map(mapCustomer));
    SYNC_ON=true;
    renderCats();renderRestaurants();renderProducts();renderMenuHead();renderCartBar();renderCourier();renderAdmin();
    const b=$('#syncChip'); if(b){b.textContent='● مباشر · متزامن';b.classList.add('live');}
  }catch(e){ console.warn('sync load failed, local demo data',e); }
}
function syncSub(){
  if(!DB)return;
  const apply=(table,msg)=>{
    const row=msg.new||{}, old=msg.old||{};
    const A={orders:ORDERS,products:PRODUCTS,restaurants:RESTS,zones:ZONES,couriers:COURIERS,customers:CUSTOMERS}[table];
    const M={orders:mapOrder,products:mapProduct,restaurants:mapRest,zones:mapZone,couriers:mapCourier,customers:mapCustomer}[table];
    if(!A)return;
    const key=v=>String(v.id);
    if(msg.eventType==='DELETE'){const i=A.findIndex(x=>key(x)===key(old));if(i>=0)A.splice(i,1);}
    else{
      const v=M(row);const i=A.findIndex(x=>key(x)===key(v));
      if(i>=0)A[i]=v; else if(table==='orders')A.unshift(v); else A.push(v);
    }
    if(table==='products'){renderCats();renderProducts();}
    if(table==='restaurants'){renderRestaurants();}
    if(table==='orders'){renderCourier();}
    renderAdmin();
  };
  ['orders','products','restaurants','zones','couriers','customers'].forEach(t=>{
    DB.channel('w-'+t).on('postgres_changes',{event:'*',schema:'public',table:t},m=>apply(t,m)).subscribe();
  });
}
/* write-through helpers: local change is applied by caller; these persist + report */
function dbIns(table,row){ if(!DB)return Promise.resolve(); return DB.from(table).insert(row).then(r=>{if(r.error)console.warn('db insert',table,r.error);}); }
function dbUpd(table,match,patch){ if(!DB)return Promise.resolve(); return DB.from(table).update(patch).match(match).then(r=>{if(r.error)console.warn('db update',table,r.error);}); }
function dbDel(table,match){ if(!DB)return Promise.resolve(); return DB.from(table).delete().match(match).then(r=>{if(r.error)console.warn('db delete',table,r.error);}); }
const orderRow=o=>({id:String(o.id),name:o.n,phone:o.ph||'',address:o.a,zone:o.z,restaurant:o.r,
  amount:o.amt|0,fee:o.fee|0,pay:o.pay,status:o.st,courier:o.cr||'',note:o.nt||'',settled:!!o.settled,
  ts:new Date(o.ts||Date.now()).toISOString()});
const productRow=p=>({name:p.n,restaurant:p.c,category:p.cat,price:p.p|0,emoji:p.e});
const newOrderId=()=>'W'+Date.now().toString(36).toUpperCase();

syncLoad().then(syncSub);
