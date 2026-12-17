const themeSwitch = document.getElementById('theme');
function applyTheme(dark) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  themeSwitch.setAttribute('aria-checked', String(dark));
  themeSwitch.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
}
applyTheme(document.documentElement.dataset.theme !== 'light');
themeSwitch.hidden = false;
themeSwitch.addEventListener('click', () => {
  applyTheme(document.documentElement.dataset.theme === 'light');
  try { localStorage.setItem('xav-theme', document.documentElement.dataset.theme); } catch {}
});

const filters = document.querySelector('.filters');
const photos = [...document.querySelectorAll('.photo')];
let visible = photos;
const fields = {camera:'Camera',location:'Location',lens:'Lens',stock:'Film stock',focal:'Focal length',aperture:'Aperture',shutter:'Shutter speed',iso:'ISO'};
const panel = document.querySelector('#facets');
const order = document.querySelector('#sort');
const reset = document.querySelector('#reset');
const grid = document.querySelector('section');
const controls = new Map();
const number = value => {
  const [n,d=1] = value.split('/');
  return Number(n)/Number(d);
};
function format(key,value) {
  if (!value) return '';
  if (key === 'aperture') return 'ƒ/' + Number(number(value).toFixed(1));
  if (key === 'focal') return Number(number(value).toFixed(1)) + ' mm';
  if (key === 'shutter') return value + ' s';
  if (key === 'iso') return 'ISO ' + value;
  return value;
}
for (const photo of photos) {
  photo.info = JSON.parse(photo.dataset.info);
  for (const key of ['focal','aperture']) {
    if (photo.info[key]) photo.info[key] = String(number(photo.info[key]));
  }
}
function compare(key,a,b) {
  if (!a || !b) return Number(!a)-Number(!b);
  return ['focal','aperture','shutter','iso'].includes(key)
    ? number(a)-number(b) : a.localeCompare(b, 'en', {numeric:true});
}
for (const [key,label] of Object.entries(fields)) {
  if (key === "iso") continue; // Display only in the photo viewer.
  const values = [...new Set(photos.map(p=>p.info[key]).filter(Boolean))];
  if (!values.length) continue;
  const select = document.createElement('select');
  select.setAttribute('aria-label',label);
  select.add(new Option(label,''));
  for (const value of values.sort((a,b)=>compare(key,a,b))) select.add(new Option(format(key,value),value));
  select.onchange = refresh;
  panel.append(select);
  controls.set(key,select);
  order.add(new Option(label,key));
}
// Balance complete rows near a target height without changing the sort order.
let groups = [];
function pack() {
  const width = grid.getBoundingClientRect().width;
  const gap = parseFloat(getComputedStyle(grid).columnGap);
  const target = Math.min(350, Math.max(150, width / 5), width * .45);
  for (const group of groups) packGroup(group, width, gap, target);
}
function packGroup(group, width, gap, target) {
  const n = group.length;
  if (!width || !n) return;
  const ratios = group.map(photo => {
    const img = photo.querySelector('img');
    return img.getAttribute('width') / img.getAttribute('height') ||
      img.naturalWidth / img.naturalHeight || 1.5;
  });
  const cost = Array(n + 1).fill(Infinity);
  const end = [];
  cost[n] = 0;
  for (let i = n - 1; i >= 0; i--) {
    let sum = 0;
    for (let j = i; j < n; j++) {
      sum += ratios[j];
      const height = (width - gap * (j - i)) / sum;
      if (height <= 0) break;
      const score = Math.log(height / target) ** 2 + cost[j + 1];
      if (score < cost[i]) {
        cost[i] = score;
        end[i] = j + 1;
      }
      if (height < target * .45) break;
    }
  }
  for (let start = 0; start < n; start = end[start]) {
    const row = ratios.slice(start, end[start]);
    const space = width - gap * (row.length - 1);
    const height = Math.min(space / row.reduce((a,b)=>a+b), target * 2.1);
    row.forEach((ratio, j) => {
      const style = group[start + j].style;
      style.setProperty('--ratio',ratio);
      // Round down to avoid wrapping the final tile on fractional pixels.
      style.width = Math.floor(height * ratio * 64) / 64 + 'px';
    });
  }
}
let frame;
function queuePack() {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(pack);
}
for (const img of grid.querySelectorAll('img:not([width])')) {
  img.addEventListener('load', queuePack);
}
new ResizeObserver(queuePack).observe(grid);
let medium = 'All';
function refresh() {
  const active = [...controls].filter(([,select])=>select.value);
  for (const button of filters.children) button.setAttribute('aria-pressed',button.textContent===medium);
  for (const select of controls.values()) select.classList.toggle('chosen',!!select.value);
  visible = photos.filter(photo => {
    photo.hidden = (medium!=='All' && photo.dataset.medium!==medium) ||
      active.some(([key,select])=>photo.info[key]!==select.value);
    return !photo.hidden;
  });
  const key = order.value;
  if (key) visible.sort((a,b)=>compare(key,a.info[key],b.info[key]));
  grid.querySelectorAll('.divider').forEach(heading => heading.remove());
  groups = [];
  const byLabel = new Map();
  for (const photo of visible) {
    const label = key ? format(key, photo.info[key]) || 'Unknown ' + fields[key].toLowerCase() : '';
    if (!byLabel.has(label)) byLabel.set(label, []);
    byLabel.get(label).push(photo);
  }
  groups = [...byLabel.values()];
  visible = groups.flat();
  const content = document.createDocumentFragment();
  for (const [label, group] of byLabel) {
    if (key) {
      const heading = document.createElement('h2');
      heading.className = 'divider';
      heading.textContent = label;
      const count = document.createElement('small');
      count.textContent = group.length + (group.length === 1 ? ' photograph' : ' photographs');
      heading.append(count);
      content.append(heading);
    }
    content.append(...group);
  }
  grid.append(content);
  pack();
  reset.hidden = !active.length && medium==='All';
  document.querySelector('#empty').hidden = visible.length>0;
  document.querySelector('.results span').textContent = visible.length + (visible.length===1?' photograph':' photographs');
}
filters.onclick = ({target}) => {
  if (target.matches('button')) { medium = target.textContent; refresh(); }
};
reset.onclick = () => {
  medium = 'All';
  for (const select of controls.values()) select.value='';
  refresh();
};
order.onchange = refresh;
filters.hidden = new Set(photos.map(photo => photo.dataset.medium)).size < 2;
document.querySelector('#tools').hidden = false;
refresh();

const viewer = document.querySelector('dialog');
const large = viewer.querySelector('img');
let current;
function show(index) {
  current = (index + visible.length) % visible.length;
  const photo = visible[current];
  large.src = photo.href;
  large.alt = photo.querySelector('img').alt;
  viewer.querySelector('#caption').textContent =
    [photo.dataset.title || large.alt, photo.dataset.medium, ...Object.keys(fields).map(key=>format(key,photo.info[key])).filter(Boolean), (current + 1) + ' / ' + visible.length].join(' · ');
}
for (const photo of photos) photo.onclick = event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey) return;
  event.preventDefault();
  show(visible.indexOf(photo));
  viewer.showModal();
};
viewer.querySelector('#close').onclick = () => viewer.close();
viewer.querySelector('#prev').onclick = () => show(current - 1);
viewer.querySelector('#next').onclick = () => show(current + 1);
viewer.onkeydown = event => {
  if (event.key === 'ArrowLeft') show(current - 1);
  if (event.key === 'ArrowRight') show(current + 1);
};
viewer.onclick = event => { if (event.target === viewer) viewer.close(); };
let start;
large.ontouchstart = event => start = event.touches[0].clientX;
large.ontouchend = event => {
  const delta = start - event.changedTouches[0].clientX;
  if (Math.abs(delta) > 55) show(current + Math.sign(delta));
};
