إصلاح TERMUX RASHQ ULTRA — Netlify

محتويات الحزمة:
- ملفات المشروع الكاملة في المجلد الرئيسي: netlify.toml و package.json و public/ و netlify/ و supabase/ و legacy-php/.
- manual-upload/: ملفات الواجهة فقط للنشر الثابت والمعاينة.

التشغيل الكامل (الموصى به):
1) ارفع محتويات هذه الحزمة إلى مستودع GitHub (بحيث يكون netlify.toml في جذر المستودع).
2) في Netlify اختر Add new site > Import an existing project واربط المستودع.
3) Build command: npm run build
4) Publish directory: public
5) Functions directory: netlify/functions (موجود في netlify.toml).
6) أنشئ مشروع Supabase ونفّذ supabase/schema.sql كاملًا في SQL Editor.
7) افتح public/config.js وضع SUPABASE_URL و SUPABASE_ANON_KEY (المفتاح العام anon فقط).
8) أضف في Netlify Environment variables:
   SUPABASE_URL
   SUPABASE_SERVICE_ROLE_KEY
9) أعد النشر Deploy.

تنبيه: رفع manual-upload بالسحب والإفلات ينشر الواجهة فقط. تسجيل الدخول والطلبات والمحفظة ولوحة الإدارة تحتاج Netlify Functions وSupabase، لذلك استخدم GitHub/Netlify Import لتشغيل المشروع كاملًا.

مهم أمنيًا: لا تضع SUPABASE_SERVICE_ROLE_KEY داخل public/config.js أو أي ملف عام.
