import Phaser from 'phaser';
import { DESIGN_HEIGHT, DESIGN_WIDTH, SCENE_KEYS } from '../config/game';
import { createSea, type SeaLayer } from '../gfx/sea';
import { createClouds } from '../gfx/clouds';
import { createSeagulls } from '../gfx/seagulls';
import { createIslandArt } from '../gfx/island';
import { createBoat, sailAlong, type Boat } from '../gfx/boat';
import { createChest, createTreasureHalo } from '../gfx/chest';
import { confettiRain, starBurst } from '../gfx/particles';
import { ChunkyCard } from '../ui/card';
import { makeButton, makeIconButton } from '../ui/button';
import { makePill } from '../ui/pill';
import { createStarRow } from '../ui/stars';
import { createLanguageButton, createSoundButton } from '../ui/toggles';
import { openDialog, showToast } from '../ui/dialog';
import { celebrate } from '../ui/celebration';
import { trackHitTarget } from '../ui/hitTargets';
import { COLORS, hex } from '../ui/theme';
import { ISLANDS, TREASURE_POS, type IslandDef } from '../core/islands';
import {
  allIslandsComplete,
  islandUnlocked,
  loadProgress,
  resetProgress,
  totalStars,
  type IslandId,
  type Progress,
} from '../core/progress';
import { digits, getLang, t, textStyle } from '../i18n';
import { sfx } from '../core/audio';

interface IslandNode {
  def: IslandDef;
  container: Phaser.GameObjects.Container;
  ring: Phaser.GameObjects.Graphics;
}

const DOCKS: Record<IslandId, { x: number; y: number }> = {
  letters: { x: 474, y: 536 },
  numbers: { x: 826, y: 340 },
  shapes: { x: 1178, y: 532 },
};

const BAR_Y = DESIGN_HEIGHT - 72;

export class MapScene extends Phaser.Scene {
  private sea!: SeaLayer;
  private progress!: Progress;
  private boat!: Boat;
  private route!: Phaser.Curves.Spline;
  private boatT = 0;
  private sailTween?: Phaser.Tweens.Tween;
  private selected: IslandDef | null = null;
  private playBar?: ChunkyCard;
  private hintPill?: Phaser.GameObjects.Container;
  private nodes: IslandNode[] = [];
  private chestOpened = false;

  constructor() {
    super({ key: SCENE_KEYS.map });
  }

  create(): void {
    this.progress = loadProgress();
    this.selected = null;
    this.playBar = undefined;
    this.hintPill = undefined;
    this.nodes = [];
    this.sailTween = undefined;
    this.boatT = 0;

    this.sea = createSea(this);
    createClouds(this, 5);
    createSeagulls(this, 3);
    this.cameras.main.fadeIn(260, 4, 18, 31);

    this.route = new Phaser.Curves.Spline([
      new Phaser.Math.Vector2(DOCKS.letters.x, DOCKS.letters.y),
      new Phaser.Math.Vector2(566, 432),
      new Phaser.Math.Vector2(DOCKS.numbers.x, DOCKS.numbers.y),
      new Phaser.Math.Vector2(1004, 414),
      new Phaser.Math.Vector2(DOCKS.shapes.x, DOCKS.shapes.y),
    ]);
    this.drawRoute();

    ISLANDS.forEach((def) => this.nodes.push(this.createIslandNode(def)));
    this.createChestNode();

    this.boat = createBoat(this);
    this.boat.container.setDepth(40);
    this.placeBoatAt(0);
    this.boat.container.setRotation(0);

    this.buildHud();
    this.restoreSelection();
    document.getElementById('boot')?.classList.add('hidden');
  }

  override update(time: number, delta: number): void {
    this.sea.update(time, delta);
  }

  private dockT(id: IslandId): number {
    switch (id) {
      case 'letters':
        return 0;
      case 'numbers':
        return 0.5;
      default:
        return 1;
    }
  }

  private placeBoatAt(t: number): void {
    this.boatT = t;
    const point = this.route.getPoint(t);
    const tangent = this.route.getTangent(t);
    this.boat.container.setPosition(point.x, point.y);
    this.boat.container.setRotation(Math.atan2(tangent.y, tangent.x));
  }

  private drawRoute(): void {
    const g = this.add.graphics().setDepth(1);
    const points = this.route.getPoints(200);
    points.forEach((point, index) => {
      if (index % 2 === 0) {
        g.fillStyle(COLORS.cream, index % 6 === 0 ? 0.5 : 0.28);
        g.fillCircle(point.x, point.y, index % 6 === 0 ? 4 : 2.6);
      }
    });
  }

  private createIslandNode(def: IslandDef): IslandNode {
    const unlocked = islandUnlocked(def.id, this.progress);
    const record = this.progress.islands[def.id];
    const container = this.add.container(def.x, def.y).setDepth(10);

    const art = createIslandArt(this, {
      accent: def.accent,
      accentDark: def.accentDark,
      locked: !unlocked,
      icon: def.icon,
      glyph: getLang() === 'ar' ? 'ش' : 'A',
    });
    art.setScale(def.scale);
    container.add(art);

    const ring = this.add.graphics();
    ring.lineStyle(7, COLORS.goldLight, 0.95);
    ring.strokeEllipse(0, 42, 356, 116);
    ring.lineStyle(3, COLORS.gold, 0.5);
    ring.strokeEllipse(0, 42, 374, 128);
    ring.setAlpha(0);
    container.add(ring);

    const plaque = this.add.graphics();
    plaque.fillStyle(0x04121f, 0.28);
    plaque.fillRoundedRect(-158, 92, 316, 58, 18);
    plaque.fillStyle(COLORS.woodDark, 1);
    plaque.fillRoundedRect(-156, 88, 312, 58, 18);
    plaque.fillStyle(COLORS.wood, 1);
    plaque.fillRoundedRect(-151, 85, 302, 52, 15);
    plaque.fillStyle(COLORS.woodLight, 0.6);
    plaque.fillRoundedRect(-138, 91, 276, 12, 6);
    container.add(plaque);

    const name = this.add
      .text(0, 112, t(def.nameKey), textStyle(26, hex(COLORS.cream)))
      .setOrigin(0.5);
    container.add(name);

    if (unlocked) {
      const stars = createStarRow(this, record.stars, 3, 19, 8);
      stars.setPosition(0, 172);
      container.add(stars);
    } else {
      const lockText = this.add
        .text(0, 172, t('map.locked'), textStyle(20, '#dfe9ee'))
        .setOrigin(0.5);
      container.add(lockText);
    }

    const hitWidth = 340;
    const hitHeight = 340;
    container.setSize(hitWidth, hitHeight);
    container.setInteractive(
      new Phaser.Geom.Rectangle(0, 0, hitWidth, hitHeight),
      Phaser.Geom.Rectangle.Contains,
    );
    if (container.input) container.input.cursor = 'pointer';
    container.on('pointerup', () => this.handleIslandClick(def, container));
    trackHitTarget(this, `island:${def.id}`, container, 300, 300);

    this.tweens.add({
      targets: art,
      y: -8,
      duration: 1900 + Math.random() * 900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.InOut',
    });

    return { def, container, ring };
  }

  private createChestNode(): void {
    const ready = allIslandsComplete(this.progress);
    const container = this.add.container(TREASURE_POS.x, TREASURE_POS.y).setDepth(12);

    if (ready) container.add(createTreasureHalo(this, 0, 20));

    const sand = this.add.graphics();
    sand.fillStyle(0x04121f, 0.22);
    sand.fillEllipse(0, 58, 210, 44);
    sand.fillStyle(COLORS.sandDark, 1);
    sand.fillEllipse(0, 46, 200, 46);
    sand.fillStyle(COLORS.sand, 1);
    sand.fillEllipse(0, 40, 180, 38);
    container.add(sand);

    const chest = createChest(this, { open: this.chestOpened });
    container.add(chest);

    const label = this.add
      .text(0, 104, t('map.treasure'), textStyle(22, '#ffe9b0'))
      .setOrigin(0.5);
    container.add(label);

    if (ready) {
      const readyPill = makePill(this, 0, 144, t('map.treasureReady'), {
        fill: COLORS.goldDark,
        textColor: '#fff6df',
        fontSize: 17,
        height: 36,
      });
      container.add(readyPill);
      this.tweens.add({
        targets: readyPill,
        scaleX: 1.05,
        scaleY: 1.05,
        duration: 900,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.InOut',
      });
      this.tweens.add({
        targets: chest,
        y: -6,
        duration: 1400,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.InOut',
      });
    }

    container.setSize(240, 190);
    container.setInteractive(
      new Phaser.Geom.Rectangle(0, 0, 240, 190),
      Phaser.Geom.Rectangle.Contains,
    );
    if (container.input) container.input.cursor = 'pointer';
    container.on('pointerup', () => this.handleChestClick(container));
    trackHitTarget(this, 'chest', container, 220, 170);
  }

  private handleIslandClick(def: IslandDef, container: Phaser.GameObjects.Container): void {
    if (!islandUnlocked(def.id, this.progress)) {
      sfx.play('wrong');
      this.shake(container);
      showToast(this, t('map.lockedHint'), 'warn');
      return;
    }
    if (this.selected?.id === def.id && !this.sailTween) {
      this.startIsland(def);
      return;
    }
    this.selectIsland(def);
  }

  private selectIsland(def: IslandDef): void {
    this.selected = def;
    this.registry.set('ti.selected', def.id);
    this.hidePlayBar();
    this.showHint();
    this.updateRings();
    sfx.play('sail');
    this.tweens.killTweensOf(this.boat.container);

    const target = this.dockT(def.id);
    this.sailTween?.stop();
    const duration = 700 + Math.abs(target - this.boatT) * 1600;
    this.sailTween = sailAlong(
      this,
      this.boat,
      this.route,
      this.boatT,
      target,
      duration,
      () => {
        this.boatT = target;
        this.sailTween = undefined;
        this.tweens.add({
          targets: this.boat.container,
          rotation: 0,
          duration: 320,
          ease: 'Sine.Out',
        });
        this.showPlayBar(def);
        sfx.play('pop');
      },
      (value) => {
        this.boatT = value;
      },
    );
  }

  private updateRings(): void {
    this.nodes.forEach((node) => {
      const active = node.def.id === this.selected?.id;
      this.tweens.killTweensOf(node.ring);
      if (active) {
        node.ring.setAlpha(1);
        this.tweens.add({
          targets: node.ring,
          alpha: 0.45,
          duration: 800,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.InOut',
        });
      } else {
        node.ring.setAlpha(0);
      }
    });
  }

  private showHint(): void {
    if (this.hintPill) return;
    this.hintPill = makePill(this, DESIGN_WIDTH / 2, BAR_Y, t('map.hint'), {
      fill: 0x083b57,
      textColor: '#dff0f7',
      fontSize: 20,
      height: 40,
      paddingX: 26,
    });
    this.hintPill.setDepth(90);
  }

  private hideHint(): void {
    this.hintPill?.destroy(true);
    this.hintPill = undefined;
  }

  private showPlayBar(def: IslandDef): void {
    this.hidePlayBar();
    this.hideHint();
    const button = makeButton(this, {
      x: DESIGN_WIDTH / 2,
      y: BAR_Y,
      width: 340,
      height: 86,
      label: t('map.play'),
      fill: COLORS.gold,
      fontSize: 32,
      name: `island:play:${def.id}`,
      onClick: () => this.startIsland(def),
    });
    button.setDepth(95);
    button.setScale(0.4);
    this.tweens.add({ targets: button, scaleX: 1, scaleY: 1, duration: 280, ease: 'Back.Out' });
    this.playBar = button;
  }

  private hidePlayBar(): void {
    this.playBar?.destroy(true);
    this.playBar = undefined;
  }

  private startIsland(def: IslandDef): void {
    sfx.play('pop');
    this.hidePlayBar();
    this.cameras.main.fadeOut(220, 4, 18, 31);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.scene.start(def.sceneKey);
    });
  }

  private handleChestClick(container: Phaser.GameObjects.Container): void {
    if (!allIslandsComplete(this.progress)) {
      sfx.play('wrong');
      this.shake(container);
      showToast(this, t('map.treasureLocked'), 'warn');
      return;
    }
    this.chestOpened = true;
    starBurst(this, TREASURE_POS.x, TREASURE_POS.y);
    this.openTreasure();
  }

  private openTreasure(): void {
    sfx.play('fanfare');
    confettiRain(this, 60);
    celebrate(this, {
      title: t('game.treasureUnlocked'),
      subtitle: t('game.treasureBody'),
      primaryLabel: t('game.backToMap'),
      onPrimary: () => this.scene.restart(),
      showChest: true,
    });
  }

  private shake(container: Phaser.GameObjects.Container): void {
    const x0 = container.x;
    this.tweens.add({
      targets: container,
      x: x0 - 10,
      duration: 60,
      yoyo: true,
      repeat: 3,
      ease: 'Sine.InOut',
      onComplete: () => {
        container.x = x0;
      },
    });
  }

  private buildHud(): void {
    const sign = this.add.graphics().setDepth(80);
    sign.fillStyle(0x04121f, 0.3);
    sign.fillRoundedRect(-274, -44, 548, 108, 26);
    sign.fillStyle(COLORS.woodDark, 1);
    sign.fillRoundedRect(-270, -48, 540, 108, 26);
    sign.fillStyle(COLORS.wood, 1);
    sign.fillRoundedRect(-264, -52, 528, 100, 22);
    sign.fillStyle(COLORS.woodLight, 0.5);
    sign.fillRoundedRect(-244, -44, 488, 14, 7);
    sign.setPosition(DESIGN_WIDTH / 2, 62);
    this.add
      .text(DESIGN_WIDTH / 2, 44, t('app.title'), textStyle(40, '#fff6df'))
      .setOrigin(0.5)
      .setDepth(81);
    this.add
      .text(DESIGN_WIDTH / 2, 86, t('app.tagline'), textStyle(20, '#ffe9b0'))
      .setOrigin(0.5)
      .setDepth(81);

    makeIconButton(this, {
      x: 64,
      y: 62,
      size: 64,
      icon: 'reset',
      name: 'map:reset',
      onClick: () => this.confirmReset(),
    }).setDepth(90);

    createLanguageButton(this, DESIGN_WIDTH - 64, 62, () => this.scene.restart()).setDepth(90);
    createSoundButton(this, DESIGN_WIDTH - 146, 62).setDepth(90);

    const starPill = makePill(this, 228, 62, '', { fill: COLORS.ink, height: 46, fontSize: 22 });
    starPill.setDepth(90);
    const starIcon = this.add.graphics();
    starIcon.fillStyle(COLORS.gold, 1);
    starIcon.fillPoints(
      [
        new Phaser.Geom.Point(-40, -13),
        new Phaser.Geom.Point(-34, -3),
        new Phaser.Geom.Point(-22, -1),
        new Phaser.Geom.Point(-31, 8),
        new Phaser.Geom.Point(-28, 20),
        new Phaser.Geom.Point(-40, 13),
        new Phaser.Geom.Point(-52, 20),
        new Phaser.Geom.Point(-49, 8),
        new Phaser.Geom.Point(-58, -1),
        new Phaser.Geom.Point(-46, -3),
      ],
      true,
    );
    starPill.add(starIcon);
    const starsText = this.add
      .text(10, 0, `${digits(totalStars(this.progress))} / ${digits(9)}`, textStyle(22, '#fff6df'))
      .setOrigin(0.5);
    starPill.add(starsText);

    this.showHint();
  }

  private confirmReset(): void {
    sfx.play('click');
    openDialog(this, {
      title: t('map.resetTitle'),
      body: t('map.resetBody'),
      confirmLabel: t('map.resetConfirm'),
      cancelLabel: t('map.cancel'),
      tone: 'danger',
      onConfirm: () => {
        resetProgress();
        this.progress = loadProgress();
        this.registry.remove('ti.selected');
        this.scene.restart();
      },
    });
  }

  private restoreSelection(): void {
    const saved = this.registry.get('ti.selected') as IslandId | undefined;
    if (!saved) return;
    const def = ISLANDS.find((island) => island.id === saved);
    if (!def || !islandUnlocked(def.id, this.progress)) {
      this.registry.remove('ti.selected');
      return;
    }
    this.selected = def;
    this.placeBoatAt(this.dockT(def.id));
    this.boat.container.setRotation(0);
    this.updateRings();
    this.showPlayBar(def);
  }
}
