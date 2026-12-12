import { createClient } from '@supabase/supabase-js';
import crypto from 'node:crypto';

const headers = {'content-type':'application/json; charset=utf-8','cache-control':'no-store'};
const reply = (status, data) => new Response(JSON.stringify(data), {status, headers});
const supa = () => {
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('إعدادات Supabase غير مكتملة في Netlify Environment Variables.');
  return createClient(url, key, {auth:{persistSession:false,autoRefreshToken:false}});
};
const clean = (v, max=5000) => String(v ?? '').trim().slice(0,max);

export default async (request) => {
 try {
  if (request.method === 'OPTIONS') return new Response('', {status:204,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'authorization,content-type','access-control-allow-methods':'GET,POST,OPTIONS'}});
  const db=supa();
  const token=(request.headers.get('authorization')||'').replace(/^Bearer\s+/i,'');
  if(!token) return reply(401,{error:'سجّل الدخول أولًا.'});
  const {data:{user:authUser},error:authError}=await db.auth.getUser(token);
  if(authError||!authUser) return reply(401,{error:'جلسة الدخول غير صالحة. سجّل الدخول مجددًا.'});
  const {data:me,error:profileError}=await db.from('profiles').select('*').eq('id',authUser.id).single();
  if(profileError||!me) return reply(403,{error:'تعذر تحميل ملف الحساب.'});
  if(me.status!=='active') return reply(403,{error:'الحساب موقوف. تواصل مع الدعم.'});
  const url=new URL(request.url), action=url.searchParams.get('action')||'';
  const body=request.method==='POST'?await request.json().catch(()=>({})):{};
  const isAdmin=me.role==='admin';
  const audit=async(a,d='')=>{await db.from('audit_logs').insert({actor_id:me.id,action:a,details:d});};
  const adminOnly=()=>{if(!isAdmin) throw Object.assign(new Error('هذه العملية متاحة للمدير فقط.'),{status:403});};

  if(action==='me') return reply(200,{profile:me});
  if(action==='services') {const {data,error}=await db.from('services').select('*').eq('active',true).order('id',{ascending:false});if(error)throw error;return reply(200,{services:data});}
  if(action==='dashboard') {
   const [orders,tickets]=await Promise.all([
    db.from('orders').select('id,status',{count:'exact'}).eq('user_id',me.id),
    db.from('support_tickets').select('id,status',{count:'exact'}).eq('user_id',me.id).neq('status','closed')
   ]);
   return reply(200,{profile:me,orders:orders.count||0,pending:(orders.data||[]).filter(x=>x.status==='pending').length,tickets:tickets.count||0});
  }
  if(action==='orders') {const {data,error}=await db.from('orders').select('*,services(name)').eq('user_id',me.id).order('id',{ascending:false});if(error)throw error;return reply(200,{orders:data});}
  if(action==='wallet') {const {data,error}=await db.from('wallet_transactions').select('*').eq('user_id',me.id).order('id',{ascending:false});if(error)throw error;return reply(200,{transactions:data,balance:me.balance});}
  if(action==='new_order') {
   const serviceId=Number(body.service_id),qty=Number(body.quantity),target=clean(body.target_url,500);
   if(!Number.isInteger(serviceId)||!Number.isInteger(qty)||!/^https?:\/\//i.test(target))return reply(400,{error:'راجع الخدمة والكمية والرابط.'});
   const {data:s,error:se}=await db.from('services').select('*').eq('id',serviceId).eq('active',true).single();
   if(se||!s||qty<s.min_quantity||qty>s.max_quantity)return reply(400,{error:'الخدمة أو الكمية غير صحيحة.'});
   const amount=Number((Number(s.price_per_unit)*qty).toFixed(2));
   const {data:rpc,error}=await db.rpc('create_paid_order',{p_user_id:me.id,p_service_id:serviceId,p_target_url:target,p_quantity:qty,p_amount:amount});
   if(error)throw error;return reply(200,{message:'تم تسجيل الطلب.',order:rpc});
  }
  if(action==='deposit') {
   const amount=Number(body.amount),reference=clean(body.reference,190),details=clean(body.details,3000);
   if(!Number.isFinite(amount)||amount<10||amount>50000||!reference)return reply(400,{error:'أدخل مبلغًا بين 10 و50000 جنيه ورقم العملية.'});
   const {data,error}=await db.from('wallet_transactions').insert({user_id:me.id,type:'deposit',amount,status:'pending',reference,details}).select().single();if(error)throw error;
   return reply(200,{message:'تم إرسال طلب الشحن للمراجعة.',transaction:data});
  }
  if(action==='support') {
   const subject=clean(body.subject,190),message=clean(body.message,5000);if(!subject||!message)return reply(400,{error:'اكتب عنوان التذكرة والرسالة.'});
   const {data,error}=await db.from('support_tickets').insert({user_id:me.id,subject,message}).select().single();if(error)throw error;return reply(200,{message:'تم إرسال التذكرة.',ticket:data});
  }
  if(action==='tickets') {const {data,error}=await db.from('support_tickets').select('*').eq('user_id',me.id).order('id',{ascending:false});if(error)throw error;return reply(200,{tickets:data});}
  if(action==='change_password') {const pass=clean(body.password,200);if(pass.length<10)return reply(400,{error:'كلمة المرور يجب ألا تقل عن 10 أحرف.'});const {error}=await db.auth.admin.updateUserById(me.id,{password:pass});if(error)throw error;return reply(200,{message:'تم تغيير كلمة المرور.'});}
  if(action==='create_key') {
   if(!['developer','admin'].includes(me.role))return reply(403,{error:'هذه الميزة لحسابات المطورين.'});
   const raw='trm_'+crypto.randomBytes(32).toString('hex'),prefix=raw.slice(0,12),hash=crypto.createHash('sha256').update(raw).digest('hex');
   const {data,error}=await db.from('api_keys').insert({user_id:me.id,label:clean(body.label||'API Key',100),key_prefix:prefix,key_hash:hash}).select('id,label,key_prefix,created_at').single();if(error)throw error;return reply(200,{key:raw,record:data,message:'احفظ المفتاح الآن؛ لن يظهر مرة أخرى.'});
  }
  if(action==='keys') {const {data,error}=await db.from('api_keys').select('id,label,key_prefix,created_at,revoked_at').eq('user_id',me.id).order('id',{ascending:false});if(error)throw error;return reply(200,{keys:data});}
  if(action==='revoke_key') {const {error}=await db.from('api_keys').update({revoked_at:new Date().toISOString()}).eq('id',Number(body.id)).eq('user_id',me.id).is('revoked_at',null);if(error)throw error;return reply(200,{message:'تم إلغاء المفتاح.'});}
  if(action==='admin') {
   adminOnly();
   const [users,orders,deposits,services,tickets,logs]=await Promise.all([
    db.from('profiles').select('*').order('created_at',{ascending:false}).limit(150),
    db.from('orders').select('*,profiles(name),services(name)').order('id',{ascending:false}).limit(100),
    db.from('wallet_transactions').select('*,profiles(name,email)').eq('type','deposit').eq('status','pending').order('id'),
    db.from('services').select('*').order('id',{ascending:false}),
    db.from('support_tickets').select('*,profiles(name,email)').order('id',{ascending:false}).limit(100),
    db.from('audit_logs').select('*').order('id',{ascending:false}).limit(50)
   ]);
   for(const r of [users,orders,deposits,services,tickets,logs])if(r.error)throw r.error;
   return reply(200,{users:users.data,orders:orders.data,deposits:deposits.data,services:services.data,tickets:tickets.data,logs:logs.data,stats:{users:users.data.length,orders:orders.data.length,deposits:deposits.data.length,services:services.data.length}});
  }
  if(action==='admin_service') {
   adminOnly();const row={name:clean(body.name,150),category:clean(body.category||'عام',100),description:clean(body.description,3000),price_per_unit:Number(body.price),min_quantity:Number(body.min||1),max_quantity:Number(body.max||1000),active:body.active!==false};
   if(!row.name||!Number.isFinite(row.price_per_unit)||row.price_per_unit<0||!Number.isInteger(row.min_quantity)||!Number.isInteger(row.max_quantity)||row.min_quantity<1||row.max_quantity<row.min_quantity)return reply(400,{error:'بيانات الخدمة غير صحيحة.'});
   let q=body.id?db.from('services').update(row).eq('id',Number(body.id)):db.from('services').insert(row);const {error}=await q;if(error)throw error;await audit('service_saved',row.name);return reply(200,{message:'تم حفظ الخدمة.'});
  }
  if(action==='admin_toggle_service') {adminOnly();const {data:s,error:e}=await db.from('services').select('active').eq('id',Number(body.id)).single();if(e)throw e;const {error}=await db.from('services').update({active:!s.active}).eq('id',Number(body.id));if(error)throw error;await audit('service_toggle',String(body.id));return reply(200,{message:'تم تحديث حالة الخدمة.'});}
  if(action==='admin_deposit') {adminOnly();const id=Number(body.id),decision=body.decision;if(!['approve','reject'].includes(decision))return reply(400,{error:'قرار غير صالح.'});const {data:t,error:e}=await db.from('wallet_transactions').select('*').eq('id',id).eq('type','deposit').eq('status','pending').single();if(e||!t)return reply(404,{error:'طلب الشحن غير موجود أو تمت مراجعته.'});const {error}=await db.rpc('admin_review_deposit',{p_transaction_id:id,p_admin_id:me.id,p_decision:decision});if(error)throw error;await audit('deposit_'+decision,String(id));return reply(200,{message:'تمت مراجعة طلب الشحن.'});}
  if(action==='admin_order') {adminOnly();const id=Number(body.id),status=body.status;if(!['pending','processing','completed','cancelled'].includes(status))return reply(400,{error:'حالة غير صحيحة.'});const {data:o,error:e}=await db.from('orders').select('*').eq('id',id).single();if(e||!o)return reply(404,{error:'الطلب غير موجود.'});if(status==='cancelled'&&!o.refunded_at){const {error}=await db.rpc('refund_order_once',{p_order_id:id});if(error)throw error;}const {error}=await db.from('orders').update({status,note:clean(body.note,1000)}).eq('id',id);if(error)throw error;await audit('order_'+status,String(id));return reply(200,{message:'تم تحديث الطلب.'});}
  if(action==='admin_user') {adminOnly();const id=body.id;if(id===me.id)return reply(400,{error:'لا يمكنك إيقاف حسابك من هنا.'});const status=body.status;if(!['active','suspended'].includes(status))return reply(400,{error:'حالة غير صحيحة.'});const {error}=await db.from('profiles').update({status}).eq('id',id).neq('role','admin');if(error)throw error;await audit('user_'+status,String(id));return reply(200,{message:'تم تحديث الحساب.'});}
  if(action==='admin_balance') {adminOnly();const id=body.id,amount=Number(body.amount);if(!Number.isFinite(amount)||amount===0||Math.abs(amount)>50000)return reply(400,{error:'المبلغ غير صحيح.'});const {error}=await db.rpc('admin_adjust_balance',{p_user_id:id,p_amount:amount,p_reason:clean(body.reason||'تعديل إداري',500)});if(error)throw error;await audit('balance_adjustment',String(id)+' '+amount);return reply(200,{message:'تم تعديل الرصيد.'});}
  if(action==='admin_ticket') {adminOnly();const status=body.status;if(!['open','answered','closed'].includes(status))return reply(400,{error:'حالة التذكرة غير صحيحة.'});const {error}=await db.from('support_tickets').update({status,admin_reply:clean(body.reply,5000),replied_at:new Date().toISOString()}).eq('id',Number(body.id));if(error)throw error;await audit('ticket_updated',String(body.id));return reply(200,{message:'تم تحديث التذكرة.'});}
  return reply(404,{error:'المسار غير موجود.'});
 } catch(e) {console.error(e);return reply(e.status||500,{error:e.message||'حدث خطأ غير متوقع.'});}
};
