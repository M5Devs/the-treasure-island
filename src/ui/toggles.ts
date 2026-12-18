import Phaser from 'phaser';
import { ChunkyCard } from './card';
import { drawIcon } from './button';
import { COLORS, shade } from './theme';
import { getLang, t, textStyle, toggleLang } from '../i18n';
import { sfx } from '../core/audio';

export function createLanguageButton(scene: Phaser.Scene, x: number, y: number, onChange: () => void): ChunkyCard {
  const card = new ChunkyCard(scene, {
    x,
    y,
    width: 100,
    height: 62,
    radius: 19,
    fill: COLORS.cream,
    fillDark: shade(COLORS.cream, -0.32),
    name: 'toggle:lang',
    onClick: () => {
      toggleLang();
      sfx.play('pop');
      onChange();
    },
  });
  const globe = scene.add.graphics();
  drawIcon(globe, 'globe', 26, COLORS.ink);
  globe.setPosition(-24, 0);
  card.content.add(globe);
  const code = scene.add
    .text(22, 0, getLang() === 'ar' ? 'EN' : 'ع', textStyle(24, '#0d2a3f'))
    .setOrigin(0.5);
  card.content.add(code);
  card.setData('lang', getLang());
  return card;
}

export function createSoundButton(scene: Phaser.Scene, x: number, y: number): ChunkyCard {
  const card = new ChunkyCard(scene, {
    x,
    y,
    width: 62,
    height: 62,
    radius: 62 * 0.3,
    fill: COLORS.cream,
    fillDark: shade(COLORS.cream, -0.32),
    name: 'toggle:sound',
    onClick: () => {
      const muted = sfx.toggleMuted();
      sfx.play('click');
      drawIcon(iconGfx, muted ? 'sound-off' : 'sound-on', 31, COLORS.ink);
      card.setData('icon', muted ? 'sound-off' : 'sound-on');
      card.setData('muted', muted);
      card.setData('tooltip', t(muted ? 'sound.off' : 'sound.on'));
    },
  });
  const iconGfx = scene.add.graphics();
  drawIcon(iconGfx, sfx.isMuted() ? 'sound-off' : 'sound-on', 31, COLORS.ink);
  card.content.add(iconGfx);
  card.setData('iconGfx', iconGfx);
  card.setData('icon', sfx.isMuted() ? 'sound-off' : 'sound-on');
  card.setData('muted', sfx.isMuted());
  card.setData('tooltip', t(sfx.isMuted() ? 'sound.off' : 'sound.on'));
  return card;
}
