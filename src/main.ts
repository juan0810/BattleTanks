import type { App } from './app';
import { AudioBus } from './audio/audioBus';
import { Music } from './audio/music';
import { loadAudioSettings, saveAudioSettings, withMuted, withVolume } from './audio/settings';
import { Synth } from './audio/synth';
import { FixedLoop } from './core/loop';
import { SceneManager } from './core/scenes';
import { Keyboard, isTypingTarget } from './input/keyboard';
import { Mouse } from './input/mouse';
import { SCREEN_H, SCREEN_W } from './render/layout';
import { Renderer } from './render/renderer';
import { createSprites } from './render/sprites';
import { TitleScene } from './scenes/titleScene';

const canvas = document.getElementById('game') as HTMLCanvasElement;
canvas.width = SCREEN_W;
canvas.height = SCREEN_H;
const ctx = canvas.getContext('2d');
if (!ctx) throw new Error('Canvas 2D no disponible');
ctx.imageSmoothingEnabled = false;

/** Escala el canvas por el mayor entero que quepa en la ventana (píxeles nítidos). */
function fitCanvas(): void {
  const scale = Math.max(1, Math.floor(Math.min(window.innerWidth / SCREEN_W, window.innerHeight / SCREEN_H)));
  canvas.style.width = `${SCREEN_W * scale}px`;
  canvas.style.height = `${SCREEN_H * scale}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

const synth = new Synth();
const settings = loadAudioSettings();
synth.setVolume(settings.volume);
synth.setMuted(settings.muted);
const keyboard = new Keyboard();
keyboard.attach(window);
const mouse = new Mouse();
mouse.attach(canvas);
window.addEventListener('keydown', () => synth.unlock(), { once: true });
window.addEventListener('keydown', (event) => {
  if (event.repeat || isTypingTarget(event.target)) return;
  const current = { volume: synth.getVolume(), muted: synth.isMuted() };
  if (event.code === 'KeyM') {
    const next = withMuted(current, !synth.isMuted());
    synth.setMuted(next.muted);
    saveAudioSettings(next);
  } else if (event.code === 'Equal' || event.code === 'NumpadAdd') {
    const next = withVolume(current, 0.1);
    synth.setVolume(next.volume);
    saveAudioSettings(next);
  } else if (event.code === 'Minus' || event.code === 'NumpadSubtract') {
    const next = withVolume(current, -0.1);
    synth.setVolume(next.volume);
    saveAudioSettings(next);
  }
});

const app: App = {
  scenes: new SceneManager(),
  keyboard,
  mouse,
  renderer: new Renderer(createSprites()),
  audio: new AudioBus(synth, new Music(synth)),
};
app.scenes.change(new TitleScene(app));

const loop = new FixedLoop(
  () => {
    app.scenes.update();
    keyboard.endTick();
    mouse.endTick();
  },
  (alpha) => app.scenes.render(ctx, alpha),
);
loop.start();
