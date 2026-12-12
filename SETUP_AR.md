# TERMUX RASHQ ULTRA — Netlify Edition V4

هذه نسخة نقل من تطبيق PHP/MySQL إلى واجهة ثابتة + Netlify Functions (Node.js) + Supabase (PostgreSQL/Auth). تم الاحتفاظ بملف CSS وصورة البانر والهوية النصية، ووضعت نسخة PHP الأصلية كاملة داخل `legacy-php/` للرجوع إليها.

## النشر
1. أنشئ مشروعًا جديدًا في Supabase.
2. افتح SQL Editor ونفّذ الملف `supabase/schema.sql` كاملًا.
3. من Supabase Project Settings > API انسخ Project URL و anon/public key.
4. افتح `public/config.js` وضع القيمتين في `SUPABASE_URL` و`SUPABASE_ANON_KEY`. هذان مفتاحان عامان مخصصان للواجهة.
5. ارفع مجلد المشروع إلى GitHub أو اربطه بمستودع Git.
6. في Netlify اختر Add new site > Import an existing project، ثم اترك Build command فارغًا أو `npm run build`، وPublish directory = `public`.
7. في Netlify > Site configuration > Environment variables أضف:
   - `SUPABASE_URL` = رابط مشروع Supabase
   - `SUPABASE_SERVICE_ROLE_KEY` = مفتاح service_role من Supabase (سري جدًا، لا تضعه في config.js أو GitHub)
8. أعد Deploy للموقع.

## تعيين أول مدير
بعد التسجيل من الموقع، افتح Supabase SQL Editor ونفّذ الاستعلام التالي مع بريد الحساب الذي سجلته:

```sql
update public.profiles set role='admin' where email='YOUR_EMAIL_HERE';
```

استبدل `YOUR_EMAIL_HERE` ببريدك الفعلي.

## ما يعمل في هذه النسخة
- إنشاء حساب وتسجيل دخول عبر Supabase Auth.
- لوحة المستخدم والإحصائيات الأساسية.
- عرض الخدمات النشطة وإنشاء الطلبات مع خصم الرصيد ذريًا.
- المحفظة وطلبات الشحن اليدوي ومراجعتها من المدير.
- سجل الطلبات وحالاتها، مع استرداد مرة واحدة عند الإلغاء.
- تذاكر الدعم ورد الإدارة.
- إدارة الخدمات والمستخدمين والأرصدة والطلبات من لوحة المدير.
- مفاتيح API: الإنشاء والعرض المختصر والإلغاء.
- سجل العمليات الإدارية.
- نفس ملف CSS والبانر الأصليين، وملفات PHP الأصلية محفوظة كما هي في `legacy-php/`.

## ملاحظات مهمة قبل الإنتاج
- لا تضع `SUPABASE_SERVICE_ROLE_KEY` في أي ملف داخل `public/`.
- النسخة تنفّذ إدارة الخدمات والطلبات والمحفظة والدعم الأساسية، لكن بوابة API للمطورين لا تزال تحتاج endpoint للتحقق من API key وتسجيل الاستدعاءات قبل استخدامها من تطبيق خارجي.
- نظام صلاحيات المشرفين التفصيلي الموجود في نسخة PHP محفوظ في `legacy-php/` لكنه لم يُنقل كاملًا بعد؛ إدارة Netlify الحالية للوحة الإدارية تعتمد دور `admin`.
- إعدادات الدفع الإلكتروني (Paymob/Fawry) غير مفعّلة تلقائيًا. الشحن الحالي يدوي مع مراجعة الإدارة، ولا يوجد تكامل دفع حتى تضيف مفاتيح مزود الدفع وWebhook موثّقًا.
- نفّذ المشروع أولًا على نسخة اختبارية، واختبر إنشاء الحساب والطلب والشحن والإلغاء قبل استقبال مستخدمين أو أموال حقيقية.

## التطوير المحلي
```bash
npm install
npx netlify dev
```

لا تشغّل ملفات PHP القديمة على Netlify؛ هي محفوظة داخل `legacy-php/` كمرجع فقط.
