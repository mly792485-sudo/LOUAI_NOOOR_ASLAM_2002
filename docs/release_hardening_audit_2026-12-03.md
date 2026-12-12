

## تحديث الجولة الثالثة — إصلاح المزامنة والتحقق الكامل

تم تعديل `src/utils/firebase.ts` فعليًا في هذه الجولة:

- بعد تسجيل OAuth في البيئة المدعومة، يبدأ المسار باستعادة بيانات الحساب ومقارنتها بدل كتابة بيانات الجهاز فوق الحساب مباشرة.
- أضيف `updatedAt` موثوق نسبيًا إلى مستند المستخدم وإلى التخزين المحلي بعد المزامنة.
- عند الاستعادة، إذا كانت نسخة الجهاز أحدث من النسخة السحابية المعروفة، تُرفع نسخة الجهاز بدل استبدالها بصمت.
- هذه سياسة **last-known-sync-wins** وليست دمجًا حقليًا كاملًا؛ يلزم اختبار متعدد الأجهزة على Firebase Production قبل اعتبار فضّ التعارض مكتملًا نهائيًا.

نتيجة الجولة الثالثة:

- `npm run validate:functional` — ناجح: 114 سورة، 6236 آية، 23 قسم أذكار، 12 حديثًا بنيويًا، اختبار قبلة البحرين، واختبار الزكاة.
- `npm run validate:quran` — ناجح.
- `npm run validate:adhkar-audio` — ناجح للملفات الأربعة المفهرسة.
- `npm run lint` — ناجح.
- `npx tsc --noEmit` — ناجح.
- `npm run build` — ناجح.
- `npx cap sync` — ناجح لمنصتي Android وiOS.
- `git diff --check` — ناجح.

### قيود لم تُغلق لأنها خارج Sandbox

- لا توجد بيانات Firebase Production أو ملفات `google-services.json` و`GoogleService-Info.plist`.
- لا توجد حسابات OAuth أو Authorized Domains/Redirect URLs مهيأة، ولا يمكن إثبات Google/Apple/Facebook على Web أو Native.
- لا توجد شهادات APNs أو FCM أو keystore أو Apple signing، لذلك لا يوجد Signed IPA/AAB.
- لا يوجد iPhone أو Android فعلي لاختبار الخلفية والقفل وFocus/Silent Mode والبوصلة والصوت.
- `signInWithPopup` مسار Web؛ OAuth الأصلي يحتاج إعدادات ومكونات واختبار منصة فعلي.
- نص القرآن المحلي Offline، أما صور الصفحات والتفسير فهما Online مع cache/download اختياري، وليسا قاعدة صور/تفسير كاملة مضمنة مسبقًا.
- فحص الصوت بـ`ffprobe` يثبت سلامة الملفات ومددها، ولا يثبت المطابقة الشرعية للنص أو حقوق التسجيل.
