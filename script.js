// A local front-end demonstration. Never store or transmit form credentials.
const screen = document.querySelector('#screen');
const main = document.querySelector('#main-content');
const views = [...document.querySelectorAll('[data-view]')];
const loginLink = document.querySelector('.login');
const account = document.querySelector('.account');
const profile = document.querySelector('.profile');
const menu = document.querySelector('#profile-menu');
const loginForm = document.querySelector('#login-form');
const password = document.querySelector('#password');
const togglePassword = document.querySelector('#toggle-password');
const dialog = document.querySelector('#panel');
const contactForm = document.querySelector('#contact-form');
const message = document.querySelector('#contact-message');
const count = document.querySelector('#message-count');
const status = document.querySelector('#panel-status');
const allowedRoutes = ['home', 'login', 'signup', 'dashboard', 'products', 'about', 'contact'];
const titles = { home: 'Home', login: 'Log in', signup: 'Sign up', dashboard: 'Choose your chrome', products: 'Products', about: 'About us', contact: 'Contact us' };
let loggedIn = false;
let activeRoute;
let previousFocus;
try { loggedIn = sessionStorage.getItem('cyberpunk-demo-session') === 'yes' || localStorage.getItem('cyberpunk-demo-remember') === 'yes'; } catch { /* Storage may be unavailable. */ }

function closeMenu(restoreFocus = false) {
  menu.hidden = true;
  profile.setAttribute('aria-expanded', 'false');
  if (restoreFocus) profile.focus();
}

function resetPasswordVisibility() {
  password.type = 'password';
  togglePassword.textContent = 'Show';
  togglePassword.setAttribute('aria-pressed', 'false');
  togglePassword.setAttribute('aria-label', 'Show demo password');
}

function render(focusMain = false) {
  let route = location.hash.slice(1) || 'home';
  if (!allowedRoutes.includes(route)) route = 'home';
  if (route === 'home' && loggedIn) route = 'dashboard';
  if (route === 'dashboard' && !loggedIn) route = 'home';
  const auth = route === 'login' || route === 'signup';
  const nextView = auth ? 'login' : route;
  const routeChanged = route !== activeRoute;
  screen.classList.toggle('light', route === 'home' || auth);
  views.forEach(view => {
    const visible = view.dataset.view === nextView;
    view.hidden = !visible;
    view.classList.remove('entering');
    if (visible && routeChanged) {
      // Restart the short, reduced-motion-aware animation when the view changes.
      void view.offsetWidth;
      view.classList.add('entering');
    }
  });
  document.querySelectorAll('nav a').forEach(link => {
    const current = link.hash === '#' + route || (route === 'dashboard' && link.hash === '#home');
    if (current) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
  });
  loginLink.hidden = auth || loggedIn;
  account.hidden = !loggedIn;
  if (auth && routeChanged) {
    const signup = route === 'signup';
    document.querySelector('#auth-title').textContent = signup ? 'SIGN UP' : 'LOG IN';
    document.querySelector('#auth-submit').textContent = signup ? 'SIGN UP' : 'LOGIN';
    document.querySelector('#switch-text').textContent = signup ? 'Already have an account?' : 'Don’t have an account?';
    document.querySelector('#switch-link').textContent = signup ? 'Log in now' : 'Sign up now';
    document.querySelector('#switch-link').href = signup ? '#login' : '#signup';
    loginForm.reset();
    resetPasswordVisibility();
  }
  if (!auth) { loginForm.reset(); resetPasswordVisibility(); }
  document.title = `${titles[route]} | Cyberpunk 2077`;
  activeRoute = route;
  closeMenu();
  if (routeChanged) {
    window.scrollTo(0, 0);
    if (focusMain) main.focus({ preventScroll: true });
  }
}

function navigate(route) {
  if (location.hash === '#' + route) render(true);
  else location.hash = route;
}

window.addEventListener('hashchange', () => render(true));
document.querySelector('.skip-link').addEventListener('click', event => {
  event.preventDefault();
  main.focus();
  main.scrollIntoView({ block: 'start' });
});
render();

togglePassword.addEventListener('click', () => {
  const show = password.type === 'password';
  password.type = show ? 'text' : 'password';
  togglePassword.textContent = show ? 'Hide' : 'Show';
  togglePassword.setAttribute('aria-pressed', String(show));
  togglePassword.setAttribute('aria-label', show ? 'Hide demo password' : 'Show demo password');
});

loginForm.addEventListener('submit', event => {
  event.preventDefault();
  if (!loginForm.reportValidity()) return;
  loggedIn = true;
  try {
    sessionStorage.setItem('cyberpunk-demo-session', 'yes');
    if (document.querySelector('#remember').checked) localStorage.setItem('cyberpunk-demo-remember', 'yes');
    else localStorage.removeItem('cyberpunk-demo-remember');
  } catch { /* In-memory state still works. */ }
  loginForm.reset();
  resetPasswordVisibility();
  navigate('home');
});

profile.addEventListener('click', () => {
  menu.hidden = !menu.hidden;
  profile.setAttribute('aria-expanded', String(!menu.hidden));
  if (!menu.hidden) document.querySelector('#logout').focus();
});
document.querySelector('#logout').addEventListener('click', () => {
  loggedIn = false;
  try { sessionStorage.removeItem('cyberpunk-demo-session'); localStorage.removeItem('cyberpunk-demo-remember'); } catch {}
  navigate('home');
});
document.addEventListener('click', event => { if (!account.contains(event.target)) closeMenu(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape' && !menu.hidden) closeMenu(true); });
account.addEventListener('focusout', event => { if (!account.contains(event.relatedTarget)) closeMenu(); });

const descriptions = {
  'Mantis Blades': 'A recognizable fictional concept from Cyberpunk 2077. The angular silhouette and layered textures are examples of the game’s industrial visual identity. This is artwork for an educational fan catalog, not a real product.',
  'Gorilla Arms': 'A fictional cybernetic character concept from Cyberpunk 2077. Its metallic textures and blue accents illustrate the visual contrast between technology and humanity in Night City. This is artwork for an educational fan catalog, not a real product.'
};

function openPanel(title, description, showContact = false) {
  previousFocus = document.activeElement;
  document.querySelector('#panel-title').textContent = title;
  document.querySelector('#panel-description').textContent = description;
  contactForm.reset();
  count.textContent = '0 / 1000 characters';
  status.hidden = true;
  contactForm.hidden = !showContact;
  if (!dialog.open) dialog.showModal();
  if (showContact) document.querySelector('#contact-name').focus();
  else dialog.querySelector('.close').focus();
}

document.querySelector('#forgot').addEventListener('click', () => openPanel('Forgot password?', 'This is a local demo, so there is no real account or password to reset. Return to the login screen and use made-up credentials.'));
document.querySelectorAll('[data-product]').forEach(button => button.addEventListener('click', () => openPanel(button.dataset.product, descriptions[button.dataset.product])));
document.querySelector('#holophone').addEventListener('click', () => openPanel('Sync to Holophone', 'Fill in the fields to try the simulated contact form.', true));

message.addEventListener('input', () => { count.textContent = `${message.value.length} / 1000 characters`; });
contactForm.querySelectorAll('input, textarea').forEach(field => field.addEventListener('input', () => field.setCustomValidity('')));
contactForm.addEventListener('submit', event => {
  event.preventDefault();
  const fields = [...contactForm.querySelectorAll('input, textarea')];
  fields.forEach(field => {
    field.setCustomValidity('');
    if (!field.value.trim()) field.setCustomValidity('Please fill in this field.');
  });
  if (message.value.trim().length < 5) message.setCustomValidity('Please enter at least five characters.');
  if (!contactForm.reportValidity()) return;
  contactForm.reset();
  count.textContent = '0 / 1000 characters';
  contactForm.hidden = true;
  status.hidden = false;
  status.textContent = 'Demo message completed successfully. No message has been sent or saved.';
  dialog.querySelector('.close').focus();
});

dialog.querySelector('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
});
dialog.addEventListener('close', () => {
  contactForm.reset();
  contactForm.querySelectorAll('input, textarea').forEach(field => field.setCustomValidity(''));
  if (previousFocus?.isConnected) previousFocus.focus();
});
