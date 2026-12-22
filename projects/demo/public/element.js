import { progress } from './kken94-ngx-progress-element.mjs';

document.querySelector('#start').addEventListener('click', () => progress.start());
document.querySelector('#end').addEventListener('click', () => progress.end());
