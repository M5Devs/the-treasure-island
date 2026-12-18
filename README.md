# The Treasure Island · مغامرة الكنز

<p align="center">
  <img src="public/icons/icon-192.png" width="120" alt="Treasure Island icon" />
</p>

<p align="center">
  A bilingual (Arabic / English) educational 2D game for kids, built with <b>Phaser 3 + TypeScript + Vite</b>.<br />
  لعبة تعليمية ثنائية اللغة (عربية / إنجليزية) للأطفال، مبنية بـ Phaser 3 و TypeScript و Vite.
</p>

<p align="center">
  <img alt="license" src="https://img.shields.io/badge/license-GPLv3-blue" />
  <img alt="engine" src="https://img.shields.io/badge/engine-Phaser%203-2b7bb9" />
  <img alt="pwa" src="https://img.shields.io/badge/PWA-offline%20ready-5a0fc8" />
</p>

---

## العربية

### عن اللعبة

قرصان صغير يبحر بين الجزر لإكمال تحديات تعليمية حتى يصل إلى الكنز.
اللعبة مصممة للأجهزة اللوحية أولاً (iPad / Android) وتعمل باللمس، وتعمل أيضاً بالفأرة ولوحة المفاتيح،
وتُثبَّت على الشاشة الرئيسية وتعمل بدون إنترنت.

- **خليج الحروف**: ٨ جولات للتعرف على الحروف العربية (أو الإنجليزية في الوضع الإنجليزي) مع كلمة مثال.
- **شعاب الأرقام**: ٦ جولات لعدّ العملات والأحجار الكريمة، مع أرقام عربية شرقية في الوضع العربي.
- **بحيرة الأشكال**: ٦ جولات لمطابقة الدائرة والمثلث والمربع والنجمة والمعيّن، وكل إجابة صحيحة تمنح قطعة من الكنز.
- **الخريطة**: بحر متحرك، سحاب، طيور نورس، مسار منقّط، وقارب شراعي يبحر بسلاسة ويرسو بجانب الجزيرة المختارة.
- **التقدّم**: ١–٣ نجوم لكل جزيرة، تُحفظ محلياً، مع فتح الجزر بالتدريج وصندوق كنز نهائي بهالة ذهبية نابضة.

### التشغيل

```bash
npm install
npm run dev        # خادم تطوير على المنفذ 12000
npm run build      # فحص الأنواع ثم بناء الإنتاج في dist/
npm run preview    # معاينة نسخة الإنتاج (المنفذ 12000)
npm run icons      # إعادة توليد أيقونات PWA في public/icons
```

ثم افتح `http://localhost:12000`.

### التحكم

| الإجراء | الطريقة |
| --- | --- |
| اختيار جزيرة | المس الجزيرة، ثم المس زر «هيا نلعب!» |
| تغيير اللغة | زر الكرة الأرضية (EN / ع) — يُحفظ في `ti.lang.v1` |
| كتم الصوت | زر السماعة — يُحفظ في `ti.muted.v1` |
| تصفير التقدّم | زر السهم الدائري — يظهر مربع تأكيد |
| الرجوع للخريطة | زر السهم أعلى يسار شاشة الجزيرة |

### بنية المشروع

```
src/
  main.ts                 تهيئة Phaser (1280×720، FIT 16:9، 4 مؤشرات لمس)
  config/game.ts          أبعاد التصميم، مفاتيح المشاهد والتخزين، عدد الجولات
  i18n/index.ts           نصوص AR/EN، t()، الأرقام العربية الشرقية، أنماط النص
  core/
    islands.ts            سجل الجزر (الاسم، الألوان، الموضع، الأيقونة)
    progress.ts           التقدّم في localStorage + النجوم + فتح الجزر
    letters.ts            بيانات الحروف وكلمات الأمثلة
    shapes.ts             مسارات الأشكال الهندسية
    audio.ts              مؤثرات WebAudio مع حفظ حالة الكتم
    debug.ts              واجهة تشخيص صغيرة للاختبارات (window.__ti)
  gfx/                    رسم إجرائي آمن على Canvas: البحر، السحاب، النورس،
                          الجزر، القارب، الصندوق، العملات، الأشكال، الجزيئات
  ui/                     الثيم، البطاقات والأزرار السميكة، النجوم، الشرائط،
                          الحوارات، شاشة الاحتفال، مفاتيح اللغة والصوت
  scenes/                 BootScene → MapScene → Letters / Numbers / Shapes
public/icons/             أيقونات PWA (عادية + maskable) مُولَّدة بسكربت
src/assets/fonts/         خط Cairo محلي + OFL.txt
```

### كيف تضيف جزيرة جديدة (دليل خطوة بخطوة)

المثال: جزيرة «غابة الألوان» بمعرّف `colors`.

1. **سجّل المعرّف** في `src/core/progress.ts`:

   ```ts
   export type IslandId = 'letters' | 'numbers' | 'shapes' | 'colors';
   export const ISLAND_ORDER: IslandId[] = ['letters', 'numbers', 'shapes', 'colors'];
   ```

   وأضف السجل الافتراضي `colors: { stars: 0, plays: 0 }` داخل `emptyProgress()`.
   منطق الفتح (`islandUnlocked`) يعتمد على ترتيب `ISLAND_ORDER`، لذا الجزيرة الجديدة تُفتح بعد إنهاء التي قبلها.

2. **أضف مفتاح المشهد** في `src/config/game.ts` داخل `SCENE_KEYS` (مثل `colors: 'ColorsIsland'`)،
   وعدد الجولات في `ROUNDS` (مثل `colors: 6`).

3. **أضف تعريف الجزيرة** في `src/core/islands.ts`:

   ```ts
   {
     id: 'colors',
     nameKey: 'island.colors.name',
     subKey: 'island.colors.sub',
     sceneKey: SCENE_KEYS.colors,
     accent: 0xe4572e,
     accentDark: 0xb03a1b,
     x: 900,      // داخل صندوق التصميم 1280×720
     y: 620,
     scale: 1,
     icon: 'shape', // 'letter' | 'coin' | 'shape'
   }
   ```

4. **أضف النصوص** في `src/i18n/index.ts`: أضف المفاتيح إلى اتحاد `TKey` ثم إلى `STRINGS`
   بالعربية والإنجليزية (`island.colors.name`, `island.colors.sub`, وأي نصوص خاصة باللعبة).

5. **أنشئ المشهد** `src/scenes/ColorsIsland.ts`:

   ```ts
   import { QuizScene, type QuizCarry } from './QuizScene';
   import { ROUNDS, SCENE_KEYS } from '../config/game';
   import { COLORS } from '../ui/theme';

   export class ColorsIsland extends QuizScene {
     protected readonly islandId = 'colors' as const;
     protected readonly islandNameKey = 'island.colors.name' as const;
     protected readonly totalRounds = ROUNDS.colors;
     protected readonly accent = COLORS.red;

     constructor() {
       super(SCENE_KEYS.colors); // مفتاح فريد لكل مشهد
     }

     override create(data?: QuizCarry): void {
       // جهّز أسئلة الجولات هنا
       super.create(data);
     }

     protected buildRound(): void {
       // ارسم السؤال والخيارات داخل this.roundLayer
       // استخدم new ChunkyCard(...) لبطاقات قابلة للنقر
       // ثم: if (correct) this.correct(card); else this.wrong(card);
       // ولأجل الاختبارات: this.data.set('tiAnswer', answerId);
     }
   }
   ```

   `QuizScene` يوفّر: شريط العنوان، زر الرجوع، مفاتيح اللغة والصوت، عدّاد الجولات،
   نقاط التقدّم، تأثير الفرح، حساب النجوم وحفظها، وشاشة الاحتفال.

6. **سجّل المشهد** في `src/main.ts` داخل مصفوفة `scene: [...]`.

7. **أضف مرفأ القارب** في `src/scenes/MapScene.ts`: أضف نقطة في `DOCKS` وفي `Phaser.Curves.Spline`،
   وحدّث `dockT()` لتُرجع موضع النقطة على المنحنى (النقاط تتوزّع بالتساوي على `i / (n - 1)`).
   تأكد أن المرفأ لا يغطي لوحة اسم الجزيرة أو النجوم.

8. **اختبر**: `npm run build` ثم افتح اللعبة وتحقق من:
   - ظهور الجزيرة في مكانها وفتحها بعد إنهاء الجزيرة السابقة.
   - إبحار القارب ورسوّه بجانبها وظهور زر «هيا نلعب!».
   - عمل كل بطاقة من أطرافها الأربعة (منطقة النقر كاملة).
   - حفظ النجوم في `ti.progress.v1` بعد إنهاء الجولات.

> نصيحة: لتجربة سريعة، امسح التقدّم من زر التصفير في الخريطة أو من `localStorage.removeItem('ti.progress.v1')`.

### قواعد التصميم (مهمة للمساهمين)

1. **كل مشهد** له `constructor()` يستدعي `super({ key: '...' })` بمفتاح فريد — لا تكرار للمفاتيح.
2. **مناطق النقر**: البطاقات والأزرار تستخدم `Container.setSize(w, h)` ثم
   `setInteractive(new Phaser.Geom.Rectangle(0, 0, w, h), Phaser.Geom.Rectangle.Contains)`.
   الإحداثيات هنا بإزاحة `displayOrigin` (أي أن المستطيل يغطي العنصر كاملاً). استخدم `ChunkyCard`
   لتحصل على ذلك تلقائياً مع تأثيرات الضغط والاهتزاز.
3. **رسم آمن على Canvas**: لا تستخدم `fillGradientStyle` أو `setTint`. ارسم التدرّجات كشرائح ألوان،
   و«اخبز» الألوان البديلة (نجوم ذهبية/رمادية، إبرازات) كأشكال مرسومة.
4. **الخط**: خط Cairo مرفق محلياً في `src/assets/fonts/` (رخصة OFL). استخدم `textStyle()` من `i18n`
   لضبط الحجم واللون والاتجاه (RTL) تلقائياً.
5. **الأرقام**: استخدم `digits()` لعرض الأرقام العربية الشرقية في الوضع العربي والأرقام الغربية في الإنجليزي.
6. **التخزين**: المفاتيح `ti.progress.v1` و `ti.lang.v1` و `ti.muted.v1` فقط، مع `try/catch` دائماً.
7. **اللمس المتعدد**: `activePointers: 4` مُفعّل؛ لا تفترض مؤشراً واحداً.

### الاختبار والتحقق

- `npm run build` يشغّل `tsc --noEmit` ثم بناء Vite ويجب أن ينجح دون أخطاء.
- تحقّق يدوياً من: تبديل اللغة (AR/EN)، كتم الصوت، حفظ التقدّم بعد إعادة التحميل،
  إعادة التحميل بدون إنترنت (Service Worker)، ونسبة العرض 16:9 داخل شاشة 4:3.
- واجهة التشخيص `window.__ti` تعرض المشهد الحالي، النصوص، عناصر اللمس، وتسمح باختبار
  مناطق النقر: `__ti.hitTestAt(x, y)` و `__ti.targets()`.

### التثبيت على الجهاز (PWA)

بعد النشر على أي استضافة ثابتة (HTTPS)، افتح الموقع في Safari على iPad أو Chrome على Android
واختر «إضافة إلى الشاشة الرئيسية». الاتجاه أفقي (landscape) والوضع standalone، ويعمل بدون إنترنت
بفضل Workbox.

### الترخيص والاعتمادات

- الكود: **GNU GPLv3** — انظر [LICENSE](LICENSE).
- الخط: **Cairo** برخصة SIL Open Font License 1.1 — انظر [src/assets/fonts/OFL.txt](src/assets/fonts/OFL.txt).
- مستوحى من [GCompris](https://gcompris.net/) (GPLv3).

---

## English

### About

A little pirate sails between islands to finish educational challenges and reach the treasure.
The game is touch-first for tablets (iPad / Android), also works with a mouse, installs to the
home screen, and runs fully offline.

- **Letters Cove** — 8 rounds: pick the letter that starts the example word (Arabic or English).
- **Numbers Reef** — 6 rounds: count coins and gems; Eastern-Arabic digits in AR, Western in EN.
- **Shapes Lagoon** — 6 rounds: match circle, triangle, square, star, diamond; every correct
  answer earns a treasure piece.
- **Map** — animated sea, drifting clouds, seagulls, a dotted sailing route, and a pirate boat
  that glides along a spline and docks beside the selected island.
- **Progress** — 1–3 stars per island in `localStorage`, islands unlock progressively, and a final
  chest pulses with a golden halo when all three are complete.

### Run it

```bash
npm install
npm run dev        # dev server on port 12000
npm run build      # tsc --noEmit && vite build -> dist/
npm run preview    # preview the production build on port 12000
npm run icons      # regenerate PWA icons in public/icons
```

Then open `http://localhost:12000`.

### Controls

| Action | How |
| --- | --- |
| Choose an island | Tap the island, then tap “Let’s play!” |
| Switch language | Globe button (EN / ع) — saved in `ti.lang.v1` |
| Mute / unmute | Speaker button — saved in `ti.muted.v1` |
| Reset progress | Circular-arrow button — asks for confirmation |
| Back to the map | Arrow button, top-left of every island screen |

### Project structure

```
src/
  main.ts                 Phaser bootstrap (1280×720, FIT 16:9, 4 touch pointers)
  config/game.ts          Design size, scene/storage keys, round counts
  i18n/index.ts           AR/EN strings, t(), Eastern-Arabic digits, text styles
  core/
    islands.ts            Island registry (names, colours, position, icon)
    progress.ts           localStorage progress, stars, unlock rules
    letters.ts            Letter data and example words
    shapes.ts             Shape outlines
    audio.ts              WebAudio SFX with persisted mute state
    debug.ts              Tiny debug/test surface (window.__ti)
  gfx/                    Canvas-safe procedural art: sea, clouds, gulls, islands,
                          boat, chest, coins, shapes, particles
  ui/                     Theme, chunky cards/buttons, stars, pills, dialogs,
                          celebration, language and sound toggles
  scenes/                 BootScene → MapScene → Letters / Numbers / Shapes
public/icons/             Generated PWA icons (regular + maskable)
src/assets/fonts/         Local Cairo font + OFL.txt
```

### Add a new island (step by step)

Example: a “Colours Forest” island with the id `colors`.

1. **Register the id** in `src/core/progress.ts`:

   ```ts
   export type IslandId = 'letters' | 'numbers' | 'shapes' | 'colors';
   export const ISLAND_ORDER: IslandId[] = ['letters', 'numbers', 'shapes', 'colors'];
   ```

   Add its default record `colors: { stars: 0, plays: 0 }` in `emptyProgress()`.
   `islandUnlocked()` follows `ISLAND_ORDER`, so the new island unlocks after the previous one.

2. **Add a scene key** in `src/config/game.ts` (`SCENE_KEYS.colors = 'ColorsIsland'`) and a round
   count in `ROUNDS` (`colors: 6`).

3. **Add the island definition** in `src/core/islands.ts`:

   ```ts
   {
     id: 'colors',
     nameKey: 'island.colors.name',
     subKey: 'island.colors.sub',
     sceneKey: SCENE_KEYS.colors,
     accent: 0xe4572e,
     accentDark: 0xb03a1b,
     x: 900,      // inside the 1280×720 design box
     y: 620,
     scale: 1,
     icon: 'shape', // 'letter' | 'coin' | 'shape'
   }
   ```

4. **Add strings** in `src/i18n/index.ts`: extend the `TKey` union and `STRINGS` with Arabic and
   English text (`island.colors.name`, `island.colors.sub`, plus your question/prompt strings).

5. **Create the scene** `src/scenes/ColorsIsland.ts`:

   ```ts
   import { QuizScene, type QuizCarry } from './QuizScene';
   import { ROUNDS, SCENE_KEYS } from '../config/game';
   import { COLORS } from '../ui/theme';

   export class ColorsIsland extends QuizScene {
     protected readonly islandId = 'colors' as const;
     protected readonly islandNameKey = 'island.colors.name' as const;
     protected readonly totalRounds = ROUNDS.colors;
     protected readonly accent = COLORS.red;

     constructor() {
       super(SCENE_KEYS.colors); // every scene gets a unique key
     }

     override create(data?: QuizCarry): void {
       // build the round queue here
       super.create(data);
     }

     protected buildRound(): void {
       // draw the prompt and the answer cards inside this.roundLayer
       // use new ChunkyCard(...) for interactive cards, then:
       //   if (correct) this.correct(card); else this.wrong(card);
       // for automated checks: this.data.set('tiAnswer', answerId);
     }
   }
   ```

   `QuizScene` gives you the title pill, back button, language/sound toggles, round counter,
   progress dots, star bursts, star scoring/persistence, and the celebration overlay.

6. **Register the scene** in `src/main.ts` inside the `scene: [...]` array.

7. **Add a boat dock** in `src/scenes/MapScene.ts`: add a point to `DOCKS` and to the
   `Phaser.Curves.Spline`, and update `dockT()` with that point’s position on the curve
   (points are evenly spaced at `i / (n - 1)`). Make sure the dock does not cover the island
   plaque or its stars.

8. **Verify**: `npm run build`, then check that
   - the island appears, unlocks after the previous island, and shows saved stars;
   - the boat sails and docks beside it, revealing the “Let’s play!” button;
   - every card responds from all four corners (full hit area);
   - stars persist in `ti.progress.v1` after finishing the rounds.

> Tip: reset quickly with the map’s reset button or
> `localStorage.removeItem('ti.progress.v1')`.

### Design rules (important)

1. **Every scene** defines `constructor()` with `super({ key: 'UniqueKey' })` — no duplicate keys.
2. **Hit areas**: containers use `setSize(w, h)` and
   `setInteractive(new Phaser.Geom.Rectangle(0, 0, w, h), Phaser.Geom.Rectangle.Contains)`.
   Those coordinates are offset by `displayOrigin`, so the rectangle covers the whole widget.
   `ChunkyCard` already does this and adds press/shake animations.
3. **Canvas-safe rendering**: never use `fillGradientStyle` or `setTint`. Paint gradients as colour
   bands and bake colour variants (gold/grey stars, highlights) as drawn shapes.
4. **Fonts**: Cairo is bundled locally in `src/assets/fonts/` (OFL). Use `textStyle()` from `i18n`
   for size, colour and RTL handling.
5. **Digits**: use `digits()` so Arabic mode shows Eastern-Arabic numerals and English mode Western.
6. **Storage**: only `ti.progress.v1`, `ti.lang.v1`, `ti.muted.v1`, always wrapped in `try/catch`.
7. **Multi-touch**: `activePointers: 4` is enabled; never assume a single pointer.

### Testing and verification

- `npm run build` runs `tsc --noEmit` and the Vite build; it must pass with zero errors.
- Manually verify: AR/EN switching, mute, progress after reload, offline reload (service worker),
  and 16:9 letterboxing inside a 4:3 window.
- The debug surface `window.__ti` exposes the active scene, texts and hit targets:
  `__ti.targets()` lists the interactive widgets and `__ti.hitTestAt(x, y)` reports which widget
  sits under a point in design space.

### Install as an app (PWA)

Deploy the `dist/` folder to any static host over HTTPS, open it on an iPad (Safari) or Android
(Chrome), and choose “Add to Home Screen”. The app is landscape, standalone, and works offline
thanks to Workbox. The web app manifest is generated from `vite.config.ts`
(`VitePWA.manifest`) into `dist/manifest.webmanifest`, and the service worker is generated by
Workbox `generateSW` into `dist/sw.js`.

### License and credits

- Code: **GNU GPLv3** — see [LICENSE](LICENSE).
- Font: **Cairo**, SIL Open Font License 1.1 — see [src/assets/fonts/OFL.txt](src/assets/fonts/OFL.txt).
- Inspired by [GCompris](https://gcompris.net/) (GPLv3).
