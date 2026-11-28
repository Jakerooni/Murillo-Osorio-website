// Scale the desktop design proportionally to the available browser width.
function resizeLayout() {
  document.documentElement.style.setProperty('--scale', window.innerWidth / 1440);
}
resizeLayout();
window.addEventListener('resize', resizeLayout);

// Local demo state only; no credentials are stored or transmitted.
let loggedIn = false;
try { loggedIn = sessionStorage.getItem('cyberpunk-demo-session') === 'yes' || localStorage.getItem('cyberpunk-demo-remember') === 'yes'; } catch {}
const screen = document.querySelector('#screen');
const views = document.querySelectorAll('[data-view]');
const profile = document.querySelector('.profile');
const menu = document.querySelector('.profile-menu');
const dialog = document.querySelector('#panel');
const contactForm = document.querySelector('#contact-form');
const loginForm = document.querySelector('#login-form');
function closeMenu() { menu.hidden = true; profile.setAttribute('aria-expanded', 'false'); }
function render() {
  let route = location.hash.slice(1) || 'home';
  if (!['home','login','signup','dashboard','products','about','contact'].includes(route)) route = 'home';
  if (route === 'home' && loggedIn) route = 'dashboard';
  const auth = ['login','signup'].includes(route);
  const dark = ['dashboard','products','about','contact'].includes(route);
  screen.className = 'hero' + (auth ? ' auth' : '') + (dark ? ' dark' : '') + ' ' + route + '-screen';
  views.forEach(view => { view.hidden = view.dataset.view !== (auth ? 'login' : route); });
  document.querySelectorAll('nav a').forEach(link => {
    const selected = link.hash === '#' + route || (route === 'dashboard' && link.hash === '#home');
    if (selected) link.setAttribute('aria-current','page'); else link.removeAttribute('aria-current');
  });
  document.querySelector('#account-label').textContent = loggedIn ? 'Demo account' : 'Guest';
  document.querySelector('#logout').textContent = loggedIn ? 'Log out' : 'Log in';
  if (auth) {
    const signup = route === 'signup';
    document.querySelector('#auth-title').textContent = signup ? 'SIGN UP' : 'LOG IN';
    document.querySelector('#auth-submit').textContent = signup ? 'SIGN UP' : 'LOGIN';
    document.querySelector('#switch-text').textContent = signup ? 'Already have an account?' : 'Don’t have an account?';
    document.querySelector('#switch-link').textContent = signup ? 'Log in now' : 'Sign up now';
    document.querySelector('#switch-link').href = signup ? '#login' : '#signup';
    loginForm.reset();
  }
  closeMenu(); window.scrollTo(0,0);
}
window.addEventListener('hashchange', render);
render();
loginForm.addEventListener('submit', event => {
  event.preventDefault(); loggedIn = true;
  try {
    sessionStorage.setItem('cyberpunk-demo-session','yes');
    if (document.querySelector('#remember').checked) localStorage.setItem('cyberpunk-demo-remember','yes');
  } catch {}
  loginForm.reset(); location.hash = 'home';
});
profile.addEventListener('click', () => { menu.hidden = !menu.hidden; profile.setAttribute('aria-expanded', String(!menu.hidden)); });
document.querySelector('#logout').addEventListener('click', () => {
  if (!loggedIn) { location.hash = 'login'; return; }
  loggedIn = false;
  try { sessionStorage.removeItem('cyberpunk-demo-session'); localStorage.removeItem('cyberpunk-demo-remember'); } catch {}
  location.hash = 'home'; render();
});
document.addEventListener('click', event => { if (!profile.contains(event.target) && !menu.contains(event.target)) closeMenu(); });
function openPanel(title, description, contact = false) {
  document.querySelector('#panel-title').textContent = title;
  document.querySelector('#panel-description').textContent = description;
  contactForm.hidden = !contact; dialog.showModal();
}
document.querySelector('#forgot').addEventListener('click', () => openPanel('Forgot password?', 'This is a local demo, so no real account or password exists. Return to login and use any dummy credentials.'));
document.querySelectorAll('[data-product]').forEach(card => card.addEventListener('click', () => openPanel(card.dataset.product, 'Fictional Cyberpunk 2077 game artwork. This is a visual catalog prototype.')));
document.querySelector('#holophone').addEventListener('click', () => openPanel('Holophone', 'Demo contact form — messages are not transmitted.', true));
contactForm.addEventListener('submit', event => {
  event.preventDefault(); contactForm.reset(); contactForm.hidden = true;
  document.querySelector('#panel-description').textContent = 'Demo message completed. No message was sent to a server.';
});
dialog.querySelector('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
