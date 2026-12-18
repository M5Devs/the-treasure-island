import Phaser from 'phaser';
import { DESIGN_WIDTH, SCENE_KEYS } from '../config/game';
import { StageScene } from './StageScene';
import { boardsFor, pickRounds, shuffle, splitLetters, makeRng, type BoardEntry, type ClueEntry } from '../data/schema';
import { ChunkyCard } from '../ui/card';
import { makeButton } from '../ui/button';
import { COLORS, hex, shade } from '../ui/theme';
import { getDifficulty } from '../core/settings';
import { digits, getLang, t, textStyle, type Lang } from '../i18n';
import { sfx } from '../core/audio';
import { starBurst } from '../gfx/particles';

interface TileState {
  id: number;
  chunk: string;
  /** Index of the clue currently holding this tile, or null when it is in the pool. */
  owner: number | null;
}

interface ClueState {
  entry: ClueEntry;
  tiles: number[];
  solved: boolean;
}

export class RiddlesIsland extends StageScene {
  protected readonly islandId = 'riddles' as const;
  protected readonly islandNameKey = 'island.riddles.name' as const;
  protected readonly accent = COLORS.teal;

  private lang: Lang = 'ar';
  private rtl = true;
  private board?: BoardEntry;
  private clues: ClueState[] = [];
  private tiles: TileState[] = [];
  /** Display order of tile ids in the shared pool. */
  private poolOrder: number[] = [];
  private active = 0;
  private boardLayer?: Phaser.GameObjects.Container;

  constructor() {
    super(SCENE_KEYS.riddles);
  }

  protected override prepare(): void {
    this.lang = getLang();
    this.rtl = this.lang === 'ar';
    this.feedbackY = 692;
    const boards = boardsFor(this.lang, getDifficulty());
    const picked = pickRounds(boards, 1, `riddles-${this.stage}-${getDifficulty()}-${this.lang}`)[0];
    this.board = picked;
    this.clues = (picked?.clues ?? []).map((entry) => ({ entry, tiles: [], solved: false }));
    this.active = 0;

    const chunks: string[] = [];
    this.clues.forEach((clue) => clue.entry.chunks.forEach((chunk) => chunks.push(chunk)));
    const rng = makeRng(`riddles-pool-${picked?.id ?? 'x'}`);
    this.tiles = chunks.map((chunk, index) => ({ id: index, chunk, owner: null }));
    this.poolOrder = shuffle(this.tiles.map((tile) => tile.id), rng);
  }

  protected override startStage(): void {
    this.buildBoard();
  }

  private buildBoard(): void {
    const activeClue = this.clues[this.active];
    if (activeClue) {
      this.data.set('tiAnswer', activeClue.entry.answer);
      this.data.set('tiChunks', JSON.stringify(activeClue.entry.chunks));
      this.data.set('tiClue', String(this.active));
      this.data.set('tiTiles', JSON.stringify(this.tiles));
      this.data.set('tiBoardId', this.board?.id ?? '');
    }
    this.roundLayer.removeAll(true);
    this.clearFeedback();
    this.boardLayer = this.add.container(0, 0);
    this.roundLayer.add(this.boardLayer);
    if (!this.board) return;

    this.updateHud();
    this.buildClues();
    this.buildPool();
  }

  private buildClues(): void {
    const layer = this.boardLayer;
    if (!layer) return;
    const cardWidth = 560;
    const cardHeight = 88;
    const rows = [200, 294, 388];

    this.clues.forEach((clue, index) => {
      const column = index % 2;
      const row = Math.floor(index / 2);
      const x = this.rtl ? (column === 0 ? 950 : 330) : column === 0 ? 330 : 950;
      const y = rows[row] ?? 406;
      const isActive = index === this.active && !clue.solved;

      const card = new ChunkyCard(this, {
        x,
        y,
        width: cardWidth,
        height: cardHeight,
        fill: clue.solved ? COLORS.green : COLORS.cream,
        fillDark: clue.solved ? COLORS.greenDark : COLORS.creamDark,
        name: `riddle:clue:${index}`,
        onClick: () => {
          if (clue.solved) return;
          this.active = index;
          sfx.play('click');
          this.rebuild();
        },
      });
      layer.add(card);

      if (isActive) {
        const ring = this.add.graphics();
        ring.lineStyle(5, COLORS.gold, 1);
        ring.strokeRoundedRect(-cardWidth / 2 - 3, -cardHeight / 2 - 3, cardWidth + 6, cardHeight + 6, 24);
        card.content.add(ring);
      }

      const badgeX = this.rtl ? cardWidth / 2 - 28 : -cardWidth / 2 + 28;
      const badge = this.add.graphics();
      badge.fillStyle(clue.solved ? 0xffffff : COLORS.teal, 1);
      badge.fillCircle(badgeX, -28, 16);
      card.content.add(badge);
      const badgeText = this.add
        .text(badgeX, -29, digits(index + 1), textStyle(16, clue.solved ? hex(COLORS.greenDark) : '#ffffff'))
        .setOrigin(0.5);
      card.content.add(badgeText);

      const countX = this.rtl ? -cardWidth / 2 + 74 : cardWidth / 2 - 74;
      const count = this.add
        .text(countX, -29, t('riddles.letters', { n: digits(clue.entry.letterCount) }), textStyle(14, hex(COLORS.inkSoft)))
        .setOrigin(0.5);
      card.content.add(count);

      const clueText = this.add
        .text(0, -16, clue.entry.clue, {
          ...textStyle(19, hex(COLORS.ink)),
          wordWrap: { width: cardWidth - 130, useAdvancedWrap: true },
          lineSpacing: 2,
        })
        .setOrigin(0.5);
      card.content.add(clueText);

      this.buildSlots(card, clue);
    });
  }

  private buildSlots(card: ChunkyCard, clue: ClueState): void {
    const assembled = clue.tiles.map((tileId) => this.tiles[tileId].chunk).join('');
    const letters = splitLetters(assembled);
    const total = clue.entry.letterCount;
    const boxWidth = 24;
    const gap = 5;
    const width = total * boxWidth + (total - 1) * gap;
    const startX = this.rtl ? width / 2 - boxWidth / 2 : -width / 2 + boxWidth / 2;
    const step = this.rtl ? -(boxWidth + gap) : boxWidth + gap;

    for (let i = 0; i < total; i += 1) {
      const x = startX + i * step;
      const box = this.add.graphics();
      box.fillStyle(0x04121f, 0.12);
      box.fillRoundedRect(x - boxWidth / 2, 14, boxWidth, 30, 7);
      box.fillStyle(letters[i] ? COLORS.gold : 0xffffff, 1);
      box.fillRoundedRect(x - boxWidth / 2, 12, boxWidth, 28, 7);
      box.lineStyle(2, shade(COLORS.cream, -0.35), 0.7);
      box.strokeRoundedRect(x - boxWidth / 2, 12, boxWidth, 28, 7);
      card.content.add(box);

      if (letters[i]) {
        const glyph = this.add.text(x, 24, letters[i], textStyle(20, hex(COLORS.ink))).setOrigin(0.5);
        card.content.add(glyph);
      }
    }
  }

  private buildPool(): void {
    const layer = this.boardLayer;
    if (!layer) return;

    const panel = this.add.graphics();
    panel.fillStyle(0x04121f, 0.28);
    panel.fillRoundedRect(60, 464, 1160, 200, 26);
    panel.fillStyle(COLORS.ink, 0.92);
    panel.fillRoundedRect(56, 460, 1160, 200, 26);
    panel.fillStyle(shade(COLORS.ink, 0.3), 0.35);
    panel.fillRoundedRect(76, 468, 1120, 18, 9);
    layer.add(panel);

    const controls = [
      { label: t('riddles.undo'), name: 'riddles:undo', x: 400, onClick: () => this.undo() },
      { label: t('riddles.clear'), name: 'riddles:clear', x: 560, onClick: () => this.clearActive() },
      { label: t('riddles.hint'), name: 'riddles:hint', x: 720, onClick: () => this.hint() },
    ];
    controls.forEach((control) => {
      const button = makeButton(this, {
        x: control.x,
        y: 486,
        width: 140,
        height: 38,
        label: control.label,
        fill: COLORS.gold,
        fontSize: 17,
        name: control.name,
        onClick: control.onClick,
      });
      layer.add(button);
    });

    layer.add(
      this.add
        .text(1120, 486, t('riddles.clue'), textStyle(16, '#9fd8d2'))
        .setOrigin(0.5),
    );

    const pool = this.poolOrder
      .map((id) => this.tiles[id])
      .filter((tile) => tile.owner === null);
    const gap = 10;
    let x = 96;
    let y = 540;
    const maxX = 1180;

    pool.forEach((tile) => {
      const probe = this.add.text(0, 0, tile.chunk, textStyle(26, '#000000')).setVisible(false);
      const width = Math.max(84, probe.width + 30);
      probe.destroy();

      if (x + width > maxX) {
        x = 96;
        y += 58;
      }
      const card = new ChunkyCard(this, {
        x: x + width / 2,
        y: y + 24,
        width: width - 6,
        height: 48,
        fill: COLORS.sand,
        name: `chunk:${tile.id}:${tile.chunk}`,
        onClick: () => this.assign(tile.id),
      });
      const label = this.add.text(0, -2, tile.chunk, textStyle(26, hex(COLORS.ink))).setOrigin(0.5);
      card.content.add(label);
      layer.add(card);
      x += width + gap;
    });

    if (pool.length === 0) {
      layer.add(
        this.add
          .text(DESIGN_WIDTH / 2, 570, t('riddles.allSolved'), textStyle(26, '#d6ffc9'))
          .setOrigin(0.5),
      );
    }
  }

  private rebuild(): void {
    this.buildBoard();
  }

  private currentClue(): ClueState | undefined {
    return this.clues[this.active];
  }

  private assembledLength(clue: ClueState): number {
    return clue.tiles.reduce((sum, tileId) => sum + splitLetters(this.tiles[tileId].chunk).length, 0);
  }

  private assign(tileId: number): void {
    if (this.locked) return;
    const clue = this.currentClue();
    const tile = this.tiles[tileId];
    if (!clue || !tile || clue.solved || tile.owner !== null) return;
    if (this.assembledLength(clue) >= clue.entry.letterCount) return;

    tile.owner = this.active;
    clue.tiles.push(tileId);
    sfx.play('click');
    this.rebuild();

    if (this.assembledLength(clue) === clue.entry.letterCount) this.check(clue);
  }

  private check(clue: ClueState): void {
    const built = clue.tiles.map((tileId) => this.tiles[tileId].chunk).join('');
    if (built === clue.entry.answer) {
      clue.solved = true;
      // Shared pool: chunks go back so another clue can still use them.
      clue.tiles.forEach((tileId) => {
        this.tiles[tileId].owner = null;
      });
      clue.tiles = [];
      sfx.play('correct');
      starBurst(this, DESIGN_WIDTH / 2, 300);
      this.showFeedback(t('riddles.solved'), true);
      this.rebuild();
      if (this.clues.every((item) => item.solved)) {
        this.locked = true;
        this.time.delayedCall(1100, () => this.completeStage());
      }
      return;
    }
    this.mistakes += 1;
    sfx.play('wrong');
    this.showFeedback(t('game.wrong'), false);
    clue.tiles.forEach((tileId) => {
      this.tiles[tileId].owner = null;
    });
    clue.tiles = [];
    this.time.delayedCall(420, () => this.rebuild());
  }

  private undo(): void {
    if (this.locked) return;
    const clue = this.currentClue();
    if (!clue || clue.solved || clue.tiles.length === 0) return;
    const tileId = clue.tiles.pop();
    if (tileId !== undefined) this.tiles[tileId].owner = null;
    sfx.play('click');
    this.rebuild();
  }

  private clearActive(): void {
    if (this.locked) return;
    const clue = this.currentClue();
    if (!clue || clue.solved) return;
    clue.tiles.forEach((tileId) => {
      this.tiles[tileId].owner = null;
    });
    clue.tiles = [];
    sfx.play('click');
    this.rebuild();
  }

  private hint(): void {
    if (this.locked) return;
    const clue = this.currentClue();
    if (!clue || clue.solved) return;
    const built = clue.tiles.map((tileId) => this.tiles[tileId].chunk).join('');
    const remaining = clue.entry.answer.slice(built.length);
    const candidate = this.tiles.find((tile) => tile.owner === null && remaining.startsWith(tile.chunk));
    if (!candidate) return;
    const card = this.boardLayer?.list.find(
      (child) => child instanceof ChunkyCard && (child.name?.startsWith(`chunk:${candidate.id}:`) ?? false),
    ) as ChunkyCard | undefined;
    if (card) {
      sfx.play('pop');
      card.pulse(1.14, 240);
      this.showFeedback(`${t('riddles.hint')}: ${candidate.chunk}`, true);
    }
  }

  protected override hudSubtitle(): string {
    const solved = this.clues.filter((clue) => clue.solved).length;
    const parts = [t('stage.label', { n: digits(this.stage) })];
    if (this.board?.title) parts.push(this.board.title);
    parts.push(`${digits(solved)} ${t('game.of')} ${digits(this.clues.length)}`);
    return parts.join(' · ');
  }
}
