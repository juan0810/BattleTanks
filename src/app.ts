import type { AudioBus } from './audio/audioBus';
import type { SceneManager } from './core/scenes';
import type { Keyboard } from './input/keyboard';
import type { Renderer } from './render/renderer';

/** Servicios compartidos que reciben todas las escenas. */
export interface App {
  scenes: SceneManager;
  keyboard: Keyboard;
  renderer: Renderer;
  audio: AudioBus;
}
