import {paintScene} from './play/scenes.mjs';
import {initialRoom} from './play/engine.mjs';
for (const canvas of document.querySelectorAll('[data-wbw-cover]')) {
  paintScene(canvas, 0, initialRoom(0));
}
