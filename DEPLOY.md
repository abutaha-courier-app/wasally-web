# النشر — نسختين متطابقتين

التطبيق متسجل في ريبووين، ولازم أي تعديل يروح للاتنين وبنفس الملفات بالحرف:

1. https://github.com/abutaha-courier-app/wasally-web  → https://abutaha-courier-app.github.io/wasally-web/
2. https://github.com/abutaha-courier-app/wasally-web-v2 → https://abutaha-courier-app.github.io/wasally-web-v2/

التانية نسخة أمان: لو حصلت مشكلة في واحدة نقدر نصلّح من التانية. ممنوع نسيب الاتنين يختلفوا.

## خطوات النشر
1. عدّل الملفات المصدرية (app.js / admin*.js / sync.js / styles.css) وبعدين اعمل minify لكل ملف اتغير باسم نسخة جديد (مثال app.v22.min.js) وحدّث رقم `?v=` في index.html — عشان كاش جيت هوب.
2. ادفع للريبووين في نفس الأمر:

```
B64=$(printf 'x-access-token:%s' "$(cat /path/to/pat)" | base64 -w0)
git -c http.extraHeader="Authorization: Basic $B64" push https://github.com/abutaha-courier-app/wasally-web.git HEAD:main
git -c http.extraHeader="Authorization: Basic $B64" push https://github.com/abutaha-courier-app/wasally-web-v2.git HEAD:main
```

3. استنى ٤٠–٦٠ ثانية وبعدين اتأكد إن الاتنين شغالين وبنفس رقم النسخة، وإن `window.__errs` فاضي.

## ملاحظات
- الريبووين بيستخدموا نفس مشروع Supabase ونفس المفاتيح، يعني نفس الداتابيز.
- مفيش GitHub Actions ولا مشروع أندرويد ولا keystore في الريبو؛ الـ APK بيتبني بره جيت هوب.
- أي ملف secrets أو مفتاح ممنوع يتكتب هنا.
