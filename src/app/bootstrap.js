import { mountRoot } from './root.js';
mountRoot(document.getElementById('app')).catch(error => {
  console.error('3B TECH HUB startup failed', error);
  document.getElementById('app').innerHTML = '<main class="body-area"><section class="surface"><h1>3B TECH HUB</h1><p>The website could not start. Please refresh or try again later.</p></section></main>';
});
