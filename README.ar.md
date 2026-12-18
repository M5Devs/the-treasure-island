[English](./README.md) | العربية

# مغامرة الكنز

<p align="center">
  <img src="public/icons/icon-192.png" width="120" alt="أيقونة مغامرة الكنز" />
</p>

<p align="center">
  لعبة تعليمية ثنائية اللغة (عربية / إنجليزية) للأطفال، مبنية بـ <b>Phaser 3 و TypeScript و Vite</b>.
</p>

<p align="center">
  <img alt="license" src="https://img.shields.io/badge/license-GPLv3-blue" />
  <img alt="engine" src="https://img.shields.io/badge/engine-Phaser%203-2b7bb9" />
  <img alt="pwa" src="https://img.shields.io/badge/PWA-offline%20ready-5a0fc8" />
</p>

---

## عن اللعبة

قرصان صغير يبحر بين الجزر لإكمال تحديات تعليمية حتى يصل إلى الكنز. اسم اللعبة بالإنجليزية
«The Treasure Island». اللعبة مصممة للأجهزة اللوحية أولاً (iPad / Android) وتعمل باللمس،
وتعمل أيضاً بالفأرة، وتُثبَّت على الشاشة الرئيسية وتعمل بدون إنترنت.

خمس جزر، لكل جزيرة ثلاث مراحل وثلاثة مستويات صعوبة، ولكل مرحلة نجومها الخاصة، فتكبر اللعبة
مع الطفل.

- **خليج الحروف** (`letters`) — اختر الحرف الذي تبدأ به كلمة المثال.
- **شعاب الأرقام** (`numbers`) — عُدّ العملات والأحجار الكريمة؛ أرقام عربية شرقية في الوضع العربي وأرقام غربية في الوضع الإنجليزي.
- **بحيرة الأشكال** (`shapes`) — طابِق الدائرة والمثلث والمربع والنجمة والمعيّن.
- **خليج الكلمات** (`words`) — كوّن الكلمة من حروف أو مقاطع، والمرحلة الثالثة بحث عن الكلمات.
- **جزيرة الألغاز** (`riddles`) — اقرأ التلميح ثم انقر المقاطع من صندوق مشترك لتكوين الإجابة.
- **المراحل والصعوبة** — ثلاث مراحل لكل جزيرة، ومستويات سهل/متوسط/صعب تغيّر عدد الجولات
  وصعوبة الكلمات (`ti.difficulty.v1`).
- **الخريطة** — بحر متحرك، وسحاب ينجرف، وطيور نورس، ومسار إبحار منقّط، وقارب شراعي ينزلق
  على منحنى ويرسو بجانب الجزيرة المختارة.
- **التقدّم** — من ١ إلى ٣ نجوم لكل مرحلة تُحفظ في `localStorage` (`ti.progress.v2`)، وتُفتح
  المراحل والجزر بالتدريج، وينبض صندوق الكنز بهالة ذهبية عند إكمال كل شيء.

## التقنيات المستخدمة

| الطبقة | الاختيار |
| --- | --- |
| المحرك | [Phaser 3](https://phaser.io/) — WebGL مع رجوع تلقائي إلى Canvas |
| اللغة | TypeScript 5 (وضع صارم، هدف ES2021) |
| البناء | Vite 7 (`tsc --noEmit && vite build`) |
| تطبيق ويب تقدمي | `vite-plugin-pwa` + Workbox (`generateSW`) |
| الصوت | WebAudio API — نغمات مولّدة برمجياً، بدون ملفات صوت |
| الرسومات | رسم إجرائي بالكامل عبر Phaser `Graphics` — بدون صور |
| الخط | Cairo (عربي + لاتيني بصيغة `woff2`) مرفق محلياً برخصة SIL OFL 1.1 |
| الحالة | `localStorage` — `ti.progress.v2` و `ti.lang.v1` و `ti.muted.v1` و `ti.difficulty.v1` |
| المحتوى | حزم أسئلة JSON في `src/data/packs/` مع أنواع في `src/data/schema.ts` |
| اعتماديات التشغيل | `phaser` فقط |

## التشغيل والبناء

```bash
npm install
npm run dev        # dev server on port 12000
npm run build      # tsc --noEmit && vite build -> dist/
npm run preview    # preview the production build on port 12000
npm run icons      # regenerate PWA icons in public/icons
```

ثم افتح `http://localhost:12000`.

## التحكم

| الإجراء | الطريقة |
| --- | --- |
| اختيار جزيرة | المس الجزيرة، ثم المس زر «هيا نلعب!» |
| تغيير اللغة | زر الكرة الأرضية (EN / ع) — يُحفظ في `ti.lang.v1` |
| كتم الصوت | زر السماعة — يُحفظ في `ti.muted.v1` |
| تصفير التقدّم | زر السهم الدائري — يظهر مربع تأكيد |
| الرجوع للخريطة | زر السهم أعلى يسار شاشة الجزيرة |

## بنية المشروع

```
src/
  main.ts                 Phaser bootstrap (1280×720, FIT 16:9, 4 touch pointers)
  config/game.ts          Design size, scene/storage keys, round counts
  i18n/index.ts           AR/EN strings, t(), Eastern-Arabic digits, text styles
  data/
    packs/*.json          حزم الأسئلة: حروف، أرقام، أشكال، كلمات، ألغاز، بحث كلمات
    schema.ts             أنواع ومحمّلات، فلاتر اللغة والصعوبة، خلط ثابت بالبذرة
    README.md             شرح حقول الحزم للمساهمين
  core/
    islands.ts            سجل الجزر (الاسم، الألوان، الموضع، الأيقونة، مرسى القارب)
    progress.ts           التقدّم في localStorage (٣ مراحل لكل جزيرة)، النجوم، فتح المراحل
    settings.ts           إعداد الصعوبة
    wordsearch.ts         مولّد شبكة البحث عن الكلمات
    audio.ts              مؤثرات WebAudio مع حفظ حالة الكتم
    debug.ts              واجهة تشخيص واختبار (window.__ti)
  gfx/                    رسم إجرائي آمن على Canvas: البحر، السحاب، النورس، الجزر،
                          القارب، الكنز، العملات، الأشكال، الجزيئات
  ui/                     الثيم، البطاقات والأزرار السميكة، النجوم، الأقراص، الحوارات،
                          الاحتفال، منتقي المراحل، مفاتيح اللغة والصوت
  scenes/
    BootScene, MapScene   التحميل وخريطة الإبحار
    StageScene            الواجهة العلوية المشتركة، النقاط، حفظ النجوم، الاحتفال
    QuizScene             حلقة الاختيار من متعدد (الحروف، الأرقام، الأشكال)
    LettersIsland, NumbersIsland, ShapesIsland
    WordsIsland           تكوين الكلمات + البحث عن الكلمات
    RiddlesIsland         لوحات الألغاز مع صندوق مقاطع مشترك
public/icons/             أيقونات PWA المولّدة (عادية + maskable)
src/assets/fonts/         خط Cairo المحلي + OFL.txt
```

## حزم الأسئلة (محتوى بدون كود)

كل محتوى التمارين موجود في ملفات JSON، فيستطيع المعلمون والمترجمون تعديله دون لمس TypeScript.
تُستورد الحزم وقت البناء وتُعرَّف أنواعها في `src/data/schema.ts`:

| الحزمة | المحتوى |
| --- | --- |
| `letters.json` | ٣٦ حرفاً مع كلمات مثال ورموز تعبيرية |
| `numbers.json` | العدّ، والرقم الناقص، وجمع وطرح صغير |
| `shapes.json` | مطابقة الأشكال، وإيجاد الشكل، والأنماط |
| `words.json` | ٧٢ كلمة (عربي/إنجليزي) مع مقاطع حروف أو مقاطع صوتية مختارة |
| `fathal.json` | ١٨ لوحة ألغاز (٧٢ تلميحاً) لجزيرة الألغاز |
| `wordsearch.json` | ١٢ موضوعاً تستخدمها مرحلة البحث عن الكلمات |

كل عنصر يحمل `lang` (`ar` / `en`) و`difficulty` (`easy` / `medium` / `hard`)، فتحتوي الحزمة ما
تشاء من العناصر. دوال مثل `lettersFor(lang, difficulty)` تُرشّح الحزمة، و`pickRounds(pool, count, seed)`
تخلط العناصر بشكل ثابت لكل مرحلة. راجع [`src/data/README.md`](src/data/README.md) لقائمة الحقول.

**لإضافة أسئلة:** أضف عناصر إلى ملف JSON، ثم `npm run build`، وجرّب الجزيرة. لا شيء آخر يتغيّر —
لا معرّفات تُسجَّل ولا كود يُعدَّل.

## كيف تضيف جزيرة جديدة (خطوة بخطوة)

مثال: جزيرة «غابة الألوان» بمعرّف `colors`.

1. **سجّل المعرّف** في `src/core/progress.ts`: أضف `'colors'` إلى نوع `IslandId` وإلى
   `ISLAND_ORDER`، ثم أضف `colors: emptyIsland()` داخل `emptyProgress()`. كل جزيرة تحصل تلقائياً
   على `STAGES_PER_ISLAND` مراحل.

2. **أضف مفتاح مشهد** في `src/config/game.ts` (`SCENE_KEYS.colors = 'ColorsIsland'`) وعدد جولات
   في `ROUNDS` (`colors: 6`).

3. **(اختياري) أضف حزمة JSON** في `src/data/packs/`، وعرّف نوعها في `src/data/schema.ts`، وأضف
   دالة ترشيح مثل `colorsFor(difficulty)` — انظر `src/data/README.md`.

4. **أضف تعريف الجزيرة** في `src/core/islands.ts`: المعرّف، و`nameKey`، و`subKey`، و`sceneKey`،
   وألوان التمييز، والموضع داخل مساحة ١٢٨٠×٧٢٠، و`scale`، و`icon`
   (`'letter' | 'coin' | 'shape' | 'word' | 'riddle'`)، ونقطة مرسى القارب `dock`.

5. **أضف النصوص** في `src/i18n/index.ts`: وسّع نوع `TKey` و`STRINGS` بالنص العربي والإنجليزي.

6. **أنشئ المشهد** `src/scenes/ColorsIsland.ts`. ورّث `QuizScene` إذا كانت الإجابة بطاقات، أو
   `StageScene` إذا احتجت لوحة مخصّصة:

   ```ts
   export class ColorsIsland extends QuizScene {
     protected readonly islandId = 'colors' as const;
     protected readonly islandNameKey = 'island.colors.name' as const;
     protected readonly totalRounds = ROUNDS.colors;
     protected readonly accent = COLORS.red;

     constructor() {
       super(SCENE_KEYS.colors); // كل مشهد له مفتاح فريد
     }

     protected buildRound(): void {
       // ارسم السؤال وبطاقات الإجابة داخل this.roundLayer
       // استخدم new ChunkyCard(...) للبطاقات التفاعلية ثم:
       //   if (correct) this.correct(card); else this.wrong(card);
     }
   }
   ```

   يمنحك `StageScene` الواجهة العلوية (رجوع، لغة، صوت، شريط المرحلة، نقاط التقدّم)، وانفجارات
   النجوم، وحساب النجوم، وحفظها عبر `recordResult()`، وشاشة الاحتفال. ويضيف `QuizScene` حلقة
   الاختيار من متعدد وبطاقات الإجابات وأدوات التشخيص.

7. **سجّل المشهد** في `src/main.ts` داخل مصفوفة `scene: [...]`.

8. **أضف مرسى للقارب** في `src/scenes/MapScene.ts`: أضف النقطة إلى `DOCKS` وإلى
   `Phaser.Curves.Spline` وإلى `dockT()` (النقاط متساوية التباعد عند `i / (n - 1)`). أبقِ المرسى
   بعيداً عن لوحة الجزيرة ونقاط المراحل.

9. **تحقّق**: `npm run build`، ثم تأكد من ظهور الجزيرة، وفتحها بعد الجزيرة السابقة، وعرض ثلاث
   نقاط مراحل، ولعب كل المراحل، وحفظ النجوم في `ti.progress.v2`، واستجابة كل بطاقة من زواياها.

> نصيحة: أعد الضبط سريعاً بزر إعادة الضبط في الخريطة أو بـ
> `localStorage.removeItem('ti.progress.v2')`.

## قواعد التصميم (مهمة للمساهمين)

1. **كل مشهد** له `constructor()` يستدعي `super({ key: 'UniqueKey' })` بمفتاح فريد — لا تكرار للمفاتيح.
2. **مناطق النقر**: تستخدم البطاقات والأزرار `setSize(w, h)` ثم
   `setInteractive(new Phaser.Geom.Rectangle(0, 0, w, h), Phaser.Geom.Rectangle.Contains)`.
   هذه الإحداثيات بإزاحة `displayOrigin`، أي أن المستطيل يغطي العنصر كاملاً. ويقوم `ChunkyCard`
   بذلك تلقائياً ويضيف تأثيرات الضغط والاهتزاز.
3. **رسم آمن على Canvas**: لا تستخدم `fillGradientStyle` أو `setTint`. ارسم التدرّجات كشرائح
   ألوان، و«اخبز» الألوان البديلة (نجوم ذهبية/رمادية، إبرازات) كأشكال مرسومة.
4. **الخط**: خط Cairo مرفق محلياً في `src/assets/fonts/` (رخصة OFL). استخدم `textStyle()` من
   `i18n` لضبط الحجم واللون والاتجاه (RTL) تلقائياً.
5. **الأرقام**: استخدم `digits()` لعرض الأرقام العربية الشرقية في الوضع العربي والأرقام
   الغربية في الوضع الإنجليزي.
6. **التخزين**: المفاتيح `ti.progress.v2` و `ti.lang.v1` و `ti.muted.v1` و `ti.difficulty.v1` فقط، مع `try/catch` دائماً.
7. **المحتوى**: الأسئلة تعيش في `src/data/packs/*.json` ولا تُكتب داخل المشهد.
8. **اللمس المتعدد**: `activePointers: 4` مُفعّل؛ لا تفترض مؤشراً واحداً.

## الاختبار والتحقق

- يشغّل `npm run build` الأمر `tsc --noEmit` ثم بناء Vite، ويجب أن ينجح دون أخطاء.
- أضف `?renderer=canvas` إلى الرابط لإجبار Phaser على استخدام Canvas بدل WebGL، وتأكد أن
  المظهر سليم بدون تدرّجات أو تلوين.
- تحقّق من: تبديل اللغة (AR/EN)، وكتم الصوت، وحفظ التقدّم بعد إعادة التحميل، وإعادة التحميل
  بدون إنترنت (Service Worker)، ونسبة العرض 16:9 داخل شاشة 4:3. وانقر كل بطاقة قرب زواياها —
  يجب أن تستجيب البطاقة كاملة.
- يشغّل `npm run e2e` حزم الفحص الآلي في `tools/e2e/` (٦٣ فحصاً: الخريطة، المراحل، الكلمات،
  الألغاز، الصعوبة، مناطق النقر، العربية/الإنجليزية، كتم الصوت، العمل بدون إنترنت، والمحرّكان).
  شغّل خادماً لمجلد `dist/` أولاً — انظر [`tools/e2e/README.md`](tools/e2e/README.md).
- واجهة التشخيص `window.__ti` تُستخدم في تلك الفحوص: `__ti.state()` (المشهد، المرحلة، الجولة،
  اللغة، الكتم، الصعوبة، النجوم)، و`__ti.targets()` (العناصر التفاعلية وحدودها)، و`__ti.texts()`،
  و`__ti.answer()`، و`__ti.data(key)` لبيانات اختبار المشهد مثل مقاطع الكلمة الحالية.

## التثبيت على الجهاز (PWA)

انشر مجلد `dist/` على أي استضافة ثابتة تعمل بـ HTTPS، ثم افتح الموقع في Safari على iPad أو
Chrome على Android واختر «إضافة إلى الشاشة الرئيسية». الاتجاه أفقي (landscape) والوضع
standalone، ويعمل بدون إنترنت بفضل Workbox. يُولَّد ملف manifest من `vite.config.ts`
(`VitePWA.manifest`) إلى `dist/manifest.webmanifest`، ويُولَّد الـ Service Worker بواسطة
Workbox `generateSW` إلى `dist/sw.js`.

## الترخيص والاعتمادات

- الكود: **GNU GPLv3** — انظر [LICENSE](LICENSE).
- الخط: **Cairo** برخصة SIL Open Font License 1.1 — انظر [src/assets/fonts/OFL.txt](src/assets/fonts/OFL.txt).
- مستوحى من [GCompris](https://gcompris.net/) (GPLv3).
