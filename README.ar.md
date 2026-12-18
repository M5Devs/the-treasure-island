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

- **خليج الحروف** — ٨ جولات: اختر الحرف الذي تبدأ به كلمة المثال (عربي أو إنجليزي).
- **شعاب الأرقام** — ٦ جولات: عُدّ العملات والأحجار الكريمة؛ أرقام عربية شرقية في الوضع العربي وأرقام غربية في الوضع الإنجليزي.
- **بحيرة الأشكال** — ٦ جولات: طابِق الدائرة والمثلث والمربع والنجمة والمعيّن، وكل إجابة صحيحة تمنح قطعة من الكنز.
- **الخريطة** — بحر متحرك، وسحاب ينجرف، وطيور نورس، ومسار إبحار منقّط، وقارب شراعي ينزلق
  على منحنى ويرسو بجانب الجزيرة المختارة.
- **التقدّم** — من ١ إلى ٣ نجوم لكل جزيرة تُحفظ في `localStorage`، وتُفتح الجزر بالتدريج،
  وينبض صندوق الكنز بهالة ذهبية عند إكمال الجزر الثلاث.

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
| الحالة | `localStorage` — `ti.progress.v1` و `ti.lang.v1` و `ti.muted.v1` |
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

## كيف تضيف جزيرة جديدة (خطوة بخطوة)

المثال: جزيرة «غابة الألوان» بمعرّف `colors`.

1. **سجّل المعرّف** في `src/core/progress.ts`:

   ```ts
   export type IslandId = 'letters' | 'numbers' | 'shapes' | 'colors';
   export const ISLAND_ORDER: IslandId[] = ['letters', 'numbers', 'shapes', 'colors'];
   ```

   وأضف السجل الافتراضي `colors: { stars: 0, plays: 0 }` داخل `emptyProgress()`.
   منطق الفتح (`islandUnlocked`) يعتمد على ترتيب `ISLAND_ORDER`، لذا تُفتح الجزيرة الجديدة
   بعد إنهاء الجزيرة التي قبلها.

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
     x: 900,      // inside the 1280×720 design box
     y: 620,
     scale: 1,
     icon: 'shape', // 'letter' | 'coin' | 'shape'
   }
   ```

4. **أضف النصوص** في `src/i18n/index.ts`: أضف المفاتيح إلى اتحاد `TKey` ثم إلى `STRINGS`
   بالعربية والإنجليزية (`island.colors.name` و `island.colors.sub` وأي نصوص خاصة باللعبة).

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

   يوفّر `QuizScene`: شريط العنوان، وزر الرجوع، ومفتاحي اللغة والصوت، وعدّاد الجولات،
   ونقاط التقدّم، وتأثير الفرح، وحساب النجوم وحفظها، وشاشة الاحتفال.

6. **سجّل المشهد** في `src/main.ts` داخل مصفوفة `scene: [...]`.

7. **أضف مرفأ القارب** في `src/scenes/MapScene.ts`: أضف نقطة في `DOCKS` وفي
   `Phaser.Curves.Spline`، وحدّث `dockT()` لتُرجع موضع النقطة على المنحنى (النقاط موزّعة
   بالتساوي على `i / (n - 1)`). تأكد أن المرفأ لا يغطي لوحة اسم الجزيرة أو نجومها.

8. **اختبر**: شغّل `npm run build` ثم تحقق من:
   - ظهور الجزيرة في مكانها وفتحها بعد إنهاء الجزيرة السابقة وظهور النجوم المحفوظة؛
   - إبحار القارب ورسوّه بجانبها وظهور زر «هيا نلعب!»؛
   - استجابة كل بطاقة من أطرافها الأربعة (منطقة النقر كاملة)؛
   - حفظ النجوم في `ti.progress.v1` بعد إنهاء الجولات.

> نصيحة: لتصفير سريع استخدم زر التصفير في الخريطة أو
> `localStorage.removeItem('ti.progress.v1')`.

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
6. **التخزين**: المفاتيح `ti.progress.v1` و `ti.lang.v1` و `ti.muted.v1` فقط، مع `try/catch` دائماً.
7. **اللمس المتعدد**: `activePointers: 4` مُفعّل؛ لا تفترض مؤشراً واحداً.

## الاختبار والتحقق

- يشغّل `npm run build` الأمر `tsc --noEmit` ثم بناء Vite، ويجب أن ينجح دون أخطاء.
- تحقّق يدوياً من: تبديل اللغة (AR/EN)، وكتم الصوت، وحفظ التقدّم بعد إعادة التحميل،
  وإعادة التحميل بدون إنترنت (Service Worker)، ونسبة العرض 16:9 داخل شاشة 4:3.
- تعرض واجهة التشخيص `window.__ti` المشهد الحالي والنصوص وعناصر اللمس: يسرد `__ti.targets()`
  العناصر التفاعلية، ويُبلغ `__ti.hitTestAt(x, y)` عن العنصر الواقع تحت نقطة في فضاء التصميم.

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
