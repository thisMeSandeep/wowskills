// A simulated order. State changes first, then the helpers draw the transition.
const { show, digits, tabs, reflow, stack } = window.microInteractions;
const $ = selector => document.querySelector(selector);
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const form = $('form');
const list = $('.prints');
const place = $('#place');
const toasts = stack($('.mi-stack'));
const prints = [
  { name: 'Low tide', note: 'Colour, matte', sky: '#f3c9a5', land: '#4d7d86' },
  { name: 'Reed beds', note: 'Colour, matte', sky: '#cfe0cf', land: '#7c8a45' },
  { name: 'Ferry at dusk', note: 'Colour, matte', sky: '#8f8fc4', land: '#33405f' },
  { name: 'Salt road', note: 'Colour, matte', sky: '#f1e3c4', land: '#b9785a' }
];
let sets = 9;
let status = 'idle';

const announce = text => { $('main > [role="status"]').textContent = text; };
const rows = prints.map((print, index) => {
  const row = document.createElement('li');
  row.innerHTML = `<svg viewBox="0 0 58 46" aria-hidden="true"><path fill="${print.sky}" d="M0 0h58v46H0z"/><circle cx="${14 + index * 9}" cy="15" r="5" fill="#fff" opacity=".8"/><path fill="${print.land}" d="M0 30q15-${6 + index * 2} 30-2t28-3v21H0z"/></svg>
    <div><strong>${print.name}</strong><span class="note">${print.note}</span></div>
    <button type="button" class="mi-button" aria-label="Remove ${print.name}"><span>Remove</span></button>`;
  row.querySelector('button').addEventListener('click', () => removePrint(row, print, index));
  row.dataset.index = index;
  return row;
});
list.append(...rows);

function update() {
  const count = list.children.length;
  const badge = $('.mi-badge');
  badge.dataset.count = count;
  if (count) badge.textContent = count; // Keep the last digit while the badge leaves.
  $('.bag').setAttribute('aria-label', `${count} ${count === 1 ? 'print' : 'prints'} in this order`);
  $('.empty').hidden = count > 0;
  $('.total').textContent = `£${(count * sets * 4).toFixed(2)}`;
  $('[data-step="-1"]').setAttribute('aria-disabled', sets === 1);
  $('[data-step="1"]').setAttribute('aria-disabled', sets === 20);
}

function removePrint(row, print, index) {
  const next = row.nextElementSibling ?? row.previousElementSibling;
  reflow(list, () => row.remove());
  update();
  (next?.querySelector('button') ?? $('#prints-title')).focus();
  announce(`${print.name} removed. Undo is available in notifications.`);

  const toast = document.createElement('li');
  toast.className = 'toast';
  toast.innerHTML = `<span>${print.name} removed</span><button type="button" aria-label="Undo removing ${print.name}">Undo</button><button type="button" aria-label="Dismiss: ${print.name} removed">✕</button>`;
  const [undo, dismiss] = toast.querySelectorAll('button');
  undo.addEventListener('click', () => {
    const before = [...list.children].find(other => Number(other.dataset.index) > index);
    reflow(list, () => list.insertBefore(row, before ?? null));
    update();
    toasts.remove(toast);
    row.querySelector('button').focus();
    announce(`${print.name} restored.`);
  });
  dismiss.addEventListener('click', () => toasts.remove(toast, $('#prints-title')));
  toasts.add(toast);
}

$('.stepper').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button || button.getAttribute('aria-disabled') === 'true') return;
  const step = Number(button.dataset.step);
  sets += step;
  digits($('.mi-digits'), sets, step);
  $('#sets').textContent = `${sets} ${sets === 1 ? 'set' : 'sets'}`;
  update();
});

tabs($('.mi-tabs'), $('.mi-panels'));

const shops = [['Tidemill Lane', 'Ready on Thursday, open until 18:00'], ['Harbour Arcade', 'Ready on Friday, open until 20:00']];
let shop = 0;
$('#shop').addEventListener('click', async event => {
  const button = event.currentTarget;
  if (button.getAttribute('aria-disabled') === 'true') return;
  const area = $('.shop');
  button.setAttribute('aria-disabled', 'true');
  area.setAttribute('aria-busy', 'true');
  show(area, 'loading');
  await wait(900);
  shop = 1 - shop;
  [$('#shop-name').textContent, $('#shop-info').textContent] = shops[shop];
  show(area, 'ready');
  area.setAttribute('aria-busy', 'false');
  button.removeAttribute('aria-disabled');
  announce(`Collect from ${shops[shop].join('. ')}.`);
});

function setStatus(next) {
  status = next;
  show(place.querySelector('.mi-swap'), next);
  place.setAttribute('aria-disabled', next !== 'idle');
  $('fieldset').disabled = next !== 'idle';
}
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (status !== 'idle') return;
  const problem = $('.problem');
  problem.textContent = '';
  if (!list.children.length) {
    problem.textContent = 'Add at least one print before ordering.';
    return;
  }
  const fail = $('#fail').checked;
  setStatus('pending');
  // Undo no longer applies once the order is on its way.
  [...$('.mi-stack').children].forEach(toast => toasts.remove(toast));
  announce('Placing order.');
  await wait(1300);
  if (fail) {
    $('#fail').checked = false;
    setStatus('idle');
    problem.textContent = 'The order did not go through. Your prints are still here, so try again.';
  } else {
    setStatus('done');
    announce('Order placed.');
  }
});
update();
