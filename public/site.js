// The small editor. It imitates the look of four sliders with CSS; the app itself renders on the server.
const byId = (id) => document.getElementById(id);
const controls = byId('controls');
const photo = byId('photo');
const picture = byId('picture');
const tone = byId('tone');
const compare = byId('compare');
const sliders = [
  { id: 'exposure', group: 'light', digits: 2 },
  { id: 'contrast', group: 'light', digits: 0 },
  { id: 'temperature', group: 'color', digits: 0 },
  { id: 'saturation', group: 'color', digits: 0 },
].map((slider) => ({ ...slider, input: byId(slider.id), output: document.querySelector(`output[for="${slider.id}"]`) }));
let comparing = false;

function render() {
  const value = {};
  const saved = [];
  for (const { id, group, digits, input, output } of sliders) {
    const n = value[id] = input.valueAsNumber;
    const sign = n > 0 ? '+' : n < 0 ? '−' : '';
    output.textContent = sign + Math.abs(n).toFixed(digits);
    input.style.setProperty('--filled', `${(n - input.min) / (input.max - input.min) * 100}%`);
    if (n !== 0) saved.push(`${group} ${id} ${n}`);
  }
  byId('saved').textContent = saved.join('\n') || 'Nothing yet. This is the original.';
  photo.style.filter = comparing ? 'none'
    : `brightness(${2 ** (value.exposure / 2.2)}) contrast(${1 + value.contrast / 160}) saturate(${1 + value.saturation / 100})`;
  tone.style.background = value.temperature > 0 ? '#FF9A2E' : '#2E8BFF';
  tone.style.opacity = comparing ? 0 : Math.abs(value.temperature) / 160;
  byId('original').hidden = !comparing;
}

function setComparing(on) {
  if (comparing === on) return;
  comparing = on;
  render();
}

controls.addEventListener('input', render);
controls.addEventListener('submit', (event) => event.preventDefault());
// "Reset" goes back to the unedited photo, not to the values the page starts with.
controls.addEventListener('reset', (event) => {
  event.preventDefault();
  for (const { input } of sliders) input.value = 0;
  render();
});

for (const target of [picture, compare]) {
  target.addEventListener('pointerdown', () => setComparing(true));
  for (const end of ['pointerup', 'pointerleave', 'pointercancel']) target.addEventListener(end, () => setComparing(false));
  // A long press on a phone must not open the image menu.
  target.addEventListener('contextmenu', (event) => { if (comparing) event.preventDefault(); });
}
compare.addEventListener('keydown', (event) => {
  if (event.key !== ' ' && event.key !== 'Enter') return;
  event.preventDefault();
  setComparing(true);
});
compare.addEventListener('keyup', () => setComparing(false));
compare.addEventListener('blur', () => setComparing(false));

byId('copy').addEventListener('click', async ({ currentTarget: button }) => {
  const commands = [...byId('commands').children].map((line) => line.textContent).join('\n');
  try {
    await navigator.clipboard.writeText(commands);
  } catch {
    getSelection().selectAllChildren(byId('commands'));
    return;
  }
  button.textContent = byId('copied').textContent = 'Copied';
  setTimeout(() => {
    button.textContent = 'Copy the commands';
    byId('copied').textContent = '';
  }, 2000);
});

render();
