import Phaser from 'phaser';
import { DESIGN_WIDTH, ROUNDS, SCENE_KEYS } from '../config/game';
import { StageScene } from './StageScene';
import { pickRounds, shuffle, splitLetters, themesFor, wordsFor, makeRng, type WordEntry } from '../data/schema';
import { buildWordGrid, cellsMatch, type BuiltGrid } from '../core/wordsearch';
import { ChunkyCard } from '../ui/card';
import { makeButton } from '../ui/button';
import { makePill } from '../ui/pill';
import { COLORS, hex, shade } from '../ui/theme';
import { getDifficulty } from '../core/settings';
import { categoryLabel, digits, getLang, t, textStyle, type Lang } from '../i18n';
import { sfx } from '../core/audio';
import { starBurst } from '../gfx/particles';

interface TileState {
  text: string;
  used: boolean;
  card?: ChunkyCard;
}

export class WordsIsland extends StageScene {
  protected readonly islandId = 'words' as const;
  protected readonly islandNameKey = 'island.words.name' as const;
  protected readonly accent = COLORS.red;

  private lang: Lang = 'ar';
  private queue: WordEntry[] = [];
  private roundIndex = 0;
  private target?: WordEntry;
  private pieces: string[] = [];
  private assembly: number[] = [];
  private tiles: TileState[] = [];
  private slotLayer?: Phaser.GameObjects.Container;
  private trayLayer?: Phaser.GameObjects.Container;

  private grid?: BuiltGrid;
  private found = new Set<string>();
  private selecting: Array<[number, number]> = [];
  private selectionGfx?: Phaser.GameObjects.Graphics;
  private foundGfx?: Phaser.GameObjects.Graphics;
  private gridOrigin = { x: 0, y: 0, cell: 0 };
  private chipTexts = new Map<string, Phaser.GameObjects.Text>();

  constructor() {
    super(SCENE_KEYS.words);
  }

  protected override prepare(): void {
    this.lang = getLang();
    const difficulty = getDifficulty();
    this.feedbackY = 664;
    if (this.stage === 3) {
      const themes = themesFor(this.lang, difficulty);
      const theme = pickRounds(themes, 1, `words-search-${difficulty}-${this.lang}`)[0];
      this.grid = buildWordGrid(theme, this.lang, `ws-${difficulty}-${this.lang}`);
      this.found = new Set();
      this.selecting = [];
      this.chipTexts.clear();
    } else {
      this.queue = pickRounds(wordsFor(this.lang, difficulty), ROUNDS.words, `words-${this.stage}-${difficulty}-${this.lang}`);
      this.roundIndex = 0;
    }
  }

  protected override startStage(): void {
    if (this.stage === 3) {
      this.buildWordSearch();
      return;
    }
    this.buildAssemblyRound();
  }

  // ---------------------------------------------------------------- stages 1-2

  private buildAssemblyRound(): void {
    this.locked = false;
    this.roundLayer.removeAll(true);
    this.clearFeedback();
    this.assembly = [];
    this.tiles = [];
    this.slotLayer = undefined;
    this.trayLayer = undefined;

    this.target = this.queue[Math.min(this.roundIndex, this.queue.length - 1)];
    if (!this.target) return;
    this.pieces = this.stage === 1 ? splitLetters(this.target.word) : [...this.target.chunks];
    this.data.set('tiAnswer', this.target.word);
    this.data.set('tiPieces', JSON.stringify(this.pieces));

    this.updateHud();
    this.buildClue();
    this.buildSlots();
    this.buildTray();
    this.buildControls();
  }

  private buildClue(): void {
    const entry = this.target;
    if (!entry) return;
    const card = new ChunkyCard(this, {
      x: DESIGN_WIDTH / 2,
      y: 252,
      width: 800,
      height: 118,
      fill: COLORS.cream,
      interactive: false,
      track: false,
    });
    const emoji = this.add.text(-330, -4, entry.emoji, { fontSize: '52px' }).setOrigin(0.5);
    const clue = this.add
      .text(30, -4, entry.clue, {
        ...textStyle(28, hex(COLORS.ink)),
        wordWrap: { width: 580, useAdvancedWrap: true },
      })
      .setOrigin(0.5);
    card.content.add([emoji, clue]);
    this.roundLayer.add(card);

    this.roundLayer.add(
      makePill(this, DESIGN_WIDTH / 2, 164, `${t('words.theme')}: ${categoryLabel(entry.category)}`, {
        fill: COLORS.teal,
        fontSize: 19,
        height: 38,
        paddingX: 22,
      }),
    );

    this.roundLayer.add(
      this.add
        .text(DESIGN_WIDTH / 2, 324, this.stage === 1 ? t('words.tapOrder') : t('words.chunks'), textStyle(21, '#dff0f7', { stroke: '#06263a', strokeThickness: 5 }))
        .setOrigin(0.5),
    );
  }

  private pieceWidth(text: string): number {
    const probe = this.add.text(0, 0, text, textStyle(34, '#000000')).setVisible(false);
    const width = Math.max(66, probe.width + 34);
    probe.destroy();
    return width;
  }

  private buildSlots(): void {
    const layer = this.add.container(0, 0);
    this.roundLayer.add(layer);
    this.slotLayer = layer;

    const widths = this.pieces.map((piece) => this.pieceWidth(piece));
    const gap = 10;
    const total = widths.reduce((sum, w) => sum + w, 0) + gap * (widths.length - 1);
    let x = DESIGN_WIDTH / 2 - total / 2;

    this.pieces.forEach((_piece, index) => {
      const width = widths[index];
      const filled = index < this.assembly.length;
      const box = this.add.graphics();
      box.fillStyle(0x04121f, 0.18);
      box.fillRoundedRect(x, 366, width, 72, 14);
      box.fillStyle(filled ? COLORS.gold : COLORS.cream, 1);
      box.fillRoundedRect(x, 360, width, 70, 14);
      box.lineStyle(3, shade(filled ? COLORS.gold : COLORS.cream, -0.4), 0.7);
      box.strokeRoundedRect(x, 360, width, 70, 14);
      layer.add(box);

      if (filled) {
        const tile = this.tiles[this.assembly[index]];
        const text = this.add
          .text(x + width / 2, 393, tile?.text ?? '', textStyle(34, hex(COLORS.ink)))
          .setOrigin(0.5);
        layer.add(text);
      }
      x += width + gap;
    });
  }

  private buildTray(): void {
    const layer = this.add.container(0, 0);
    this.roundLayer.add(layer);
    this.trayLayer = layer;

    const rng = makeRng(`tray-${this.stage}-${this.roundIndex}-${this.target?.id ?? ''}`);
    const order = shuffle(
      this.pieces.map((text, index) => ({ text, index })),
      rng,
    );

    const widths = order.map((item) => this.pieceWidth(item.text));
    const gap = 14;
    const total = widths.reduce((sum, w) => sum + w, 0) + gap * (widths.length - 1);
    let x = DESIGN_WIDTH / 2 - total / 2;

    this.tiles = order.map((item) => ({ text: item.text, used: false }));
    order.forEach((item, position) => {
      const width = widths[position];
      const tile = this.tiles[position];
      const card = new ChunkyCard(this, {
        x: x + width / 2,
        y: 510,
        width: width - 8,
        height: 74,
        fill: COLORS.sand,
        name: `tile:${position}:${item.text}`,
        onClick: () => this.pickTile(position),
      });
      const label = this.add
        .text(0, -3, item.text, textStyle(34, hex(COLORS.ink)))
        .setOrigin(0.5);
      card.content.add(label);
      tile.card = card;
      layer.add(card);
      x += width + gap;
    });
  }

  private buildControls(): void {
    const undo = makeButton(this, {
      x: 450,
      y: 612,
      width: 170,
      height: 58,
      label: t('words.undo'),
      fill: COLORS.blue,
      textColor: '#ffffff',
      fontSize: 22,
      name: 'words:undo',
      onClick: () => this.undo(),
    });
    const clear = makeButton(this, {
      x: 640,
      y: 612,
      width: 170,
      height: 58,
      label: t('words.clear'),
      fill: COLORS.greyLight,
      fontSize: 22,
      name: 'words:clear',
      onClick: () => this.resetAssembly(),
    });
    const hint = makeButton(this, {
      x: 830,
      y: 612,
      width: 170,
      height: 58,
      label: t('words.hint'),
      fill: COLORS.gold,
      fontSize: 22,
      name: 'words:hint',
      onClick: () => this.hint(),
    });
    this.roundLayer.add([undo, clear, hint]);
  }

  private pickTile(position: number): void {
    if (this.locked) return;
    const tile = this.tiles[position];
    if (!tile || tile.used) return;
    tile.used = true;
    tile.card?.setEnabled(false);
    this.assembly.push(position);
    this.rebuildSlots();
    if (this.assembly.length === this.pieces.length) this.checkAnswer();
  }

  private rebuildSlots(): void {
    this.slotLayer?.destroy(true);
    this.buildSlots();
  }

  private undo(): void {
    if (this.locked || this.assembly.length === 0) return;
    const position = this.assembly.pop();
    if (position !== undefined) {
      const tile = this.tiles[position];
      tile.used = false;
      tile.card?.setEnabled(true);
    }
    sfx.play('click');
    this.rebuildSlots();
  }

  private resetAssembly(): void {
    if (this.locked) return;
    this.assembly.forEach((position) => {
      const tile = this.tiles[position];
      tile.used = false;
      tile.card?.setEnabled(true);
    });
    this.assembly = [];
    sfx.play('click');
    this.rebuildSlots();
  }

  private hint(): void {
    if (this.locked || !this.target) return;
    const needed = this.pieces[this.assembly.length];
    const tile = this.tiles.find((item) => !item.used && item.text === needed);
    if (tile?.card) {
      sfx.play('pop');
      tile.card.pulse(1.12, 220);
      this.showFeedback(`${t('words.hint')}: ${needed}`, true);
    }
  }

  private checkAnswer(): void {
    const built = this.assembly.map((position) => this.tiles[position]?.text ?? '').join('');
    this.data.set('tiBuilt', built);
    if (built === this.target?.word) {
      this.locked = true;
      sfx.play('correct');
      starBurst(this, DESIGN_WIDTH / 2, 400);
      this.showFeedback(t('words.solved'), true);
      this.roundLayer.add(
        this.add
          .text(DESIGN_WIDTH / 2, 440, this.target.word, textStyle(44, '#d6ffc9', { stroke: '#06263a', strokeThickness: 6 }))
          .setOrigin(0.5),
      );
      this.time.delayedCall(900, () => this.nextRound());
      return;
    }
    this.mistakes += 1;
    sfx.play('wrong');
    this.showFeedback(t('game.wrong'), false);
    this.trayLayer?.each((child: Phaser.GameObjects.GameObject) => {
      const card = child as ChunkyCard;
      if (card.shake) card.shake();
    });
    this.time.delayedCall(420, () => this.resetAssembly());
  }

  private nextRound(): void {
    this.roundIndex += 1;
    if (this.roundIndex >= this.queue.length) {
      this.completeStage();
    } else {
      this.buildAssemblyRound();
    }
  }

  // ------------------------------------------------------------------ stage 3

  private buildWordSearch(): void {
    this.locked = false;
    this.roundLayer.removeAll(true);
    this.clearFeedback();
    this.selectionGfx = undefined;
    this.foundGfx = undefined;
    this.chipTexts.clear();
    this.selecting = [];
    const grid = this.grid;
    if (!grid) return;

    this.updateHud();

    this.roundLayer.add(
      makePill(this, DESIGN_WIDTH / 2, 170, `${t('words.search')} · ${grid.theme}`, {
        fill: COLORS.teal,
        fontSize: 21,
        height: 42,
        paddingX: 26,
      }),
    );

    this.buildChips(grid);

    const cell = grid.size === 4 ? 86 : grid.size === 5 ? 76 : 66;
    const originX = DESIGN_WIDTH / 2 - (cell * grid.size) / 2;
    const originY = 470 - (cell * grid.size) / 2;
    this.gridOrigin = { x: originX, y: originY, cell };
    this.data.set('tiAnswer', grid.placements[0]?.word ?? '');
    this.data.set(
      'tiGrid',
      JSON.stringify({ size: grid.size, x: originX, y: originY, cell, placements: grid.placements }),
    );

    this.foundGfx = this.add.graphics();
    this.roundLayer.add(this.foundGfx);

    for (let row = 0; row < grid.size; row += 1) {
      for (let col = 0; col < grid.size; col += 1) {
        const x = originX + col * cell;
        const y = originY + row * cell;
        const tile = this.add.graphics();
        tile.fillStyle(COLORS.cream, 1);
        tile.fillRoundedRect(x + 3, y + 3, cell - 6, cell - 6, 12);
        tile.lineStyle(2, COLORS.creamDark, 1);
        tile.strokeRoundedRect(x + 3, y + 3, cell - 6, cell - 6, 12);
        this.roundLayer.add(tile);

        const letter = this.add
          .text(x + cell / 2, y + cell / 2 - 2, grid.letters[row][col], textStyle(Math.round(cell * 0.46), hex(COLORS.ink)))
          .setOrigin(0.5);
        this.roundLayer.add(letter);
      }
    }

    this.selectionGfx = this.add.graphics();
    this.roundLayer.add(this.selectionGfx);

    this.roundLayer.add(
      this.add
        .text(DESIGN_WIDTH / 2, 682, t('words.search'), textStyle(20, '#dff0f7', { stroke: '#06263a', strokeThickness: 4 }))
        .setOrigin(0.5),
    );

    this.input.on('pointerdown', this.onGridDown, this);
    this.input.on('pointermove', this.onGridMove, this);
    this.input.on('pointerup', this.onGridUp, this);
  }

  private buildChips(grid: BuiltGrid): void {
    const gap = 18;
    const probes = grid.placements.map((placement) => {
      const probe = this.add.text(0, 0, placement.word, textStyle(24, '#000000')).setVisible(false);
      const width = probe.width + 44;
      probe.destroy();
      return width;
    });
    const total = probes.reduce((sum, width) => sum + width, 0) + gap * (probes.length - 1);
    let x = DESIGN_WIDTH / 2 - total / 2;

    grid.placements.forEach((placement, index) => {
      const width = probes[index];
      const pill = makePill(this, x + width / 2, 232, placement.word, {
        fill: COLORS.ink,
        fontSize: 24,
        height: 46,
        paddingX: 20,
      });
      this.roundLayer.add(pill);
      const text = pill.list.find((child): child is Phaser.GameObjects.Text => child instanceof Phaser.GameObjects.Text);
      if (text) this.chipTexts.set(placement.word, text);
      x += width + gap;
    });
  }

  private cellAt(pointer: Phaser.Input.Pointer): [number, number] | null {
    const grid = this.grid;
    if (!grid) return null;
    const { x, y, cell } = this.gridOrigin;
    const col = Math.floor((pointer.worldX - x) / cell);
    const row = Math.floor((pointer.worldY - y) / cell);
    if (row < 0 || col < 0 || row >= grid.size || col >= grid.size) return null;
    return [row, col];
  }

  private onGridDown(pointer: Phaser.Input.Pointer): void {
    const cell = this.cellAt(pointer);
    if (!cell) return;
    this.selecting = [cell];
    this.drawSelection();
  }

  private onGridMove(pointer: Phaser.Input.Pointer): void {
    if (this.selecting.length === 0) return;
    const cell = this.cellAt(pointer);
    if (!cell) return;
    const [r0, c0] = this.selecting[0];
    const [r1, c1] = cell;
    if (r0 === r1) {
      const step = c1 >= c0 ? 1 : -1;
      const next: Array<[number, number]> = [];
      for (let c = c0; c !== c1 + step; c += step) next.push([r0, c]);
      this.selecting = next;
    } else if (c0 === c1) {
      const step = r1 >= r0 ? 1 : -1;
      const next: Array<[number, number]> = [];
      for (let r = r0; r !== r1 + step; r += step) next.push([r, c0]);
      this.selecting = next;
    }
    this.drawSelection();
  }

  private onGridUp(): void {
    if (this.selecting.length < 2 || !this.grid) {
      this.selecting = [];
      this.drawSelection();
      return;
    }
    const selection = this.selecting;
    const placement = this.grid.placements.find(
      (item) => !this.found.has(item.word) && cellsMatch(selection, item),
    );
    this.selecting = [];
    this.drawSelection();
    if (!placement) return;

    this.found.add(placement.word);
    sfx.play('correct');
    const [row, col] = placement.cells[Math.floor(placement.cells.length / 2)];
    starBurst(this, this.gridOrigin.x + col * this.gridOrigin.cell + this.gridOrigin.cell / 2, this.gridOrigin.y + row * this.gridOrigin.cell + this.gridOrigin.cell / 2, 12);
    const chip = this.chipTexts.get(placement.word);
    if (chip) {
      chip.setColor('#7f8f9a');
      chip.setAlpha(0.55);
    }
    this.drawFound();
    this.showFeedback(t('words.found'), true);

    if (this.found.size === this.grid.placements.length) {
      this.locked = true;
      this.time.delayedCall(900, () => this.completeStage());
    }
  }

  private drawSelection(): void {
    const g = this.selectionGfx;
    if (!g) return;
    g.clear();
    const { x, y, cell } = this.gridOrigin;
    this.selecting.forEach(([row, col]) => {
      g.fillStyle(COLORS.teal, 0.4);
      g.fillRoundedRect(x + col * cell + 4, y + row * cell + 4, cell - 8, cell - 8, 12);
    });
  }

  private drawFound(): void {
    const g = this.foundGfx;
    if (!g || !this.grid) return;
    g.clear();
    const { x, y, cell } = this.gridOrigin;
    this.grid.placements.forEach((placement) => {
      if (!this.found.has(placement.word)) return;
      placement.cells.forEach(([row, col]) => {
        g.fillStyle(COLORS.gold, 0.35);
        g.fillRoundedRect(x + col * cell + 4, y + row * cell + 4, cell - 8, cell - 8, 12);
        g.lineStyle(3, COLORS.goldDark, 0.8);
        g.strokeRoundedRect(x + col * cell + 4, y + row * cell + 4, cell - 8, cell - 8, 12);
      });
    });
  }

  protected override hudSubtitle(): string {
    if (this.stage === 3) {
      return `${t('stage.label', { n: digits(this.stage) })} · ${t('words.search')}`;
    }
    const round = `${t('game.round')} ${digits(this.roundIndex + 1)} ${t('game.of')} ${digits(this.queue.length)}`;
    return `${t('stage.label', { n: digits(this.stage) })} · ${round}`;
  }
}
