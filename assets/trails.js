(() => {
const el=id=>document.getElementById(id);
let art='';
for(let j=0;j<20;j++){
 let points=[];
 for(let i=0;i<=100;i++){
 let x=12+i*4.45,y=90+Math.sin(i*.074+j*.105)* (24+41*Math.sin(i*.0314))+(j-10)*2.6;
 points.push(x+','+y);
 if((i*7+j*13)%43===0)art+='<circle cx="'+x+'" cy="'+y+'" r="'+(j%4+1)+'" fill="var(--reading-link)"/>';
 }
 art+='<polyline points="'+points.join(' ')+'" fill="none" stroke="var(--reading-link)" opacity=".48" stroke-width=".85"/>';
}
el('art').innerHTML=art;
// A 3×3 cross-correlation with stride one and no padding.
function edgeExample(position = 0) {
  const input = [0,0,0,1,1,1];
  const kernel = [-1,0,1];
  const output = input.slice(0,4).map((_, i) =>
    3 * kernel.reduce((sum, weight, j) => sum + input[i+j] * weight, 0)
  );
  const x = position % 4, y = Math.floor(position / 4);
  const label = (cx, cy, text) =>
    `<text x="${cx}" y="${cy}" font-size="13" text-anchor="middle" fill="var(--primary)">${text}</text>`;
  function grid(values, cx, name, size) {
    const width = values.length * size;
    let svg = label(cx, 17, name);
    for (let row=0; row<values.length; row++) {
      values.forEach((v, col) => {
        const left = cx - width/2 + col*size, top = 87 - width/2 + row*size;
        svg += `<rect x="${left}" y="${top}" width="${size}" height="${size}" fill="var(--theme)" stroke="var(--tertiary)"/>`;
        if (values !== kernel && v) svg += `<rect x="${left}" y="${top}" width="${size}" height="${size}" fill="currentColor" opacity=".24"/>`;
        svg += label(left+size/2, top+size/2+4, v);
      });
    }
    if (values !== kernel) {
      const span = values === input ? 3*size : size;
      svg += `<rect x="${cx-width/2+x*size}" y="${87-width/2+y*size}" width="${span}" height="${span}" fill="none" stroke="currentColor" stroke-width="2.5"/>`;
    }
    return svg;
  }
  return `<svg viewBox="0 0 360 170" aria-hidden="true">
    ${grid(input,62,'Image',18)}${grid(kernel,187,'Filter',24)}${grid(output,303,'Feature map',22)}
    ${label(134,91,'×')}${label(242,91,'→')}
    ${label(180,160,output[x] ? 'Edge detected · 3' : 'Uniform patch · 0')}
    </svg>`;
}
function edgeCaption(n) {
  return `Patch ${n+1} of 16. ${[1,2].includes(n%4) ? 'Edge detected, response 3' : 'Uniform patch, response 0'}`;
}
// Delegate events so the same control also works in a cloned map dialog.
document.querySelector('.trails').addEventListener('input', event => {
  const slider = event.target;
  if (!slider.matches('.edge-slider')) return;
  const n = slider.valueAsNumber;
  slider.setAttribute('aria-valuetext', edgeCaption(n));
  slider.closest('figure').querySelector('svg').outerHTML = edgeExample(n);
});

// Illustrative cosine similarities, not measured outputs from a model.
const foods = ['Dosa', 'Idli', 'Coffee'];
const scores = [[.86,.49,.13],[.54,.81,.08],[.12,.09,.90]];
function clipMatrix() {
  const headers = foods.map(name => `<th scope="col">${name}</th>`).join('');
  const body = scores.map((row, i) => `<tr><th scope="row">${foods[i]}</th>
    ${row.map(score => `<td>${score.toFixed(2)}</td>`).join('')}</tr>`).join('');
  return `<figure class="clip-demo">
    <label>Query
      <select aria-label="Choose an image or a caption">
        ${['Photo','Caption'].map((type,d) => foods.map((food,i) =>
          `<option value="${3*d+i}">${type} · ${food}</option>`).join('')).join('')}
      </select>
    </label>
    <table aria-label="Illustrative cosine similarity. Rows are photos, columns are captions.">
      <thead><tr><th>Photo ↓<br>Text →</th>${headers}</tr></thead>
      <tbody>${body}</tbody>
    </table>
    <output aria-live="polite"></output>
    <small>Illustrative cosine similarities</small>
  </figure>`;
}
function highlightMatch(select) {
  const figure = select.closest('figure');
  const byText = Number(select.value) >= 3;
  const index = Number(select.value) % 3;
  const candidates = byText ? scores.map(row => row[index]) : scores[index];
  const best = candidates.indexOf(Math.max(...candidates));
  figure.querySelectorAll('td').forEach((cell,k) => {
    const row = Math.floor(k / 3), col = k % 3;
    const active = (byText ? col : row) === index;
    cell.classList.toggle('compared', active);
    cell.classList.toggle('best', active && (byText ? row : col) === best);
  });
  figure.querySelector('output').textContent =
    `Best ${byText ? 'photo' : 'caption'} · ${foods[best]} (${candidates[best].toFixed(2)})`;
}

function calibrationDemo() {
  return `<figure class="calibration-demo">
    <figcaption>100 reviews · illustrative data</figcaption>
    <label>Predicted probability <output></output>
      <input type="range" min="0" max="100" value="90" aria-label="Predicted probability in percent" data-probability>
    </label>
    <label>Confirmed repairs <output></output>
      <input type="range" min="0" max="100" value="75" aria-label="Confirmed repairs out of 100" data-observed>
    </label>
    <output class="cal-result" aria-live="polite"></output>
  </figure>`;
}
function updateCalibration(box) {
  const predicted = box.querySelector('[data-probability]');
  const observed = box.querySelector('[data-observed]');
  const p = predicted.valueAsNumber / 100;
  const rate = observed.valueAsNumber / 100;
  const score = rate * (1-p)**2 + (1-rate) * p**2;
  const gap = predicted.valueAsNumber - observed.valueAsNumber;
  const status = gap === 0 ? 'Matched in this group' :
    (gap > 0 ? 'Overestimated' : 'Underestimated') + ' by ' +
      Math.abs(gap) + (Math.abs(gap) === 1 ? ' percentage point' : ' percentage points');
  predicted.previousElementSibling.textContent = predicted.value + '%';
  observed.previousElementSibling.textContent = observed.value + ' / 100';
  box.querySelector('.cal-result').textContent = status + ' · Brier score ' + score.toFixed(4);
}

function diagram(rows){
 if (rows[0] === 'calibration-demo') return calibrationDemo();
 if (rows[0] === 'clip-matrix') return clipMatrix();
 if (rows[0] === 'edge-filter') {
   return `<figure>${edgeExample()}<label>Slide the filter
     <input class="edge-slider" type="range" min="0" max="15" value="0" aria-valuetext="${edgeCaption(0)}">
   </label></figure>`;
 }
 const escape = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
 rows = rows.map(escape);
 const label=(x,y,s)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="var(--primary)" font-size="14">${s}</text>`;
 let svg='';
 if(!rows.length){
 svg=label(180,24,'“the cat chased the dog”')+label(180,51,'↓');
 ['the','cat','chased','dog'].forEach((w,i)=>{
 let x=60+80*i, h=i?36:72;
 svg+=`<rect x="${x-24}" y="${157-h}" width="48" height="${h}" rx="4" fill="currentColor" opacity="${i ? .65 : 1}"/>`+label(x,150-h,i?1:2)+label(x,178,w);
 });
 }else rows.forEach((row,i)=>{
 const cols=row.split('  |  '),w=350/cols.length,y=8+i*48+(4-rows.length)*24;
 cols.forEach((c,j)=>{
 const x=5+j*w;
 svg+=`<rect x="${x+4}" y="${y}" width="${w-8}" height="30" rx="6" fill="var(--theme)" stroke="currentColor" stroke-opacity=".4"/>`+label(x+w/2,y+20,c);
 if(i<rows.length-1)svg+=label(x+w/2,y+44,'↓');
 });
 });
 return `<figure><svg viewBox="0 0 360 192" role="img" aria-label="${rows.length?rows.join(', then '):'the occurs twice, cat, chased and dog once'}">${svg}</svg></figure>`;
}

const root = document.querySelector('.trails');
const rows = [...root.querySelectorAll('.trail-row')];
const search = root.querySelector('input[type=search]');
let domain = 'All';
const theme = el('theme-filter');
const jump = el('track');
const catalog = rows.map(row => ({
  row,
  domains: JSON.parse(row.dataset.domains),
  themes: JSON.parse(row.dataset.themes),
  primary: row.dataset.primary,
  text: [row.textContent, ...JSON.parse(row.dataset.labels)].join(' ').toLowerCase()
}));
const inDomain = item => domain === 'All' || item.domains.includes(domain);
function setDomain(next) {
  domain = next;
  const available = new Set(catalog.filter(inDomain).flatMap(item => item.themes));
  const previous = theme.value;
  theme.replaceChildren(new Option('All themes', ''));
  for (const value of [...available].sort()) theme.add(new Option(value, value));
  if (available.has(previous)) theme.value = previous;
  filterPapers();
}
theme.onchange = filterPapers;

for (const box of root.querySelectorAll('[data-diagram]')) {
  box.innerHTML = diagram(JSON.parse(box.dataset.diagram));
}

root.querySelectorAll('.calibration-demo').forEach(updateCalibration);
root.addEventListener('input', event => {
  const box = event.target.closest('.calibration-demo');
  if (box) updateCalibration(box);
});
root.querySelectorAll('.clip-demo select').forEach(highlightMatch);
root.addEventListener('change', event => {
  if (event.target.matches('.clip-demo select')) highlightMatch(event.target);
});

function filterPapers() {
  const term = search.value.trim().toLowerCase();
  const active = Boolean(domain !== 'All' || theme.value || term);
  const matches = new Set();
  const decades = new Set();
  let count = 0;
  jump.replaceChildren(new Option('Jump to decade', ''));
  for (const item of catalog) {
    const {row, themes, primary, text} = item;
    row.hidden = !inDomain(item) || (theme.value && !themes.includes(theme.value)) ||
      !text.includes(term);
    if (row.hidden) continue;
    matches.add(primary);
    row.querySelector('details').open = count++ === 0;
    const decade = Math.floor(Number(row.querySelector('time').textContent) / 10) * 10;
    if (!decades.has(decade)) jump.add(new Option(decade + 's', row.id));
    decades.add(decade);
  }
  for (const group of root.querySelectorAll('.trail-forest section')) {
    let visible = false;
    for (const node of group.querySelectorAll('[data-node]')) {
      const hit = matches.has(node.dataset.node);
      node.classList.toggle('matched', active && hit);
      visible ||= hit;
    }
    group.hidden = !visible;
  }
  el('clear-filters').hidden = !active;
  el('count').textContent = count ? count + (count === 1 ? ' source' : ' sources') : 'No results';
  updateView();
}
function updateView() {
  jump.hidden = el('timeline').hidden || jump.options.length < 3;
  el('concepts').querySelector('p').hidden = root.querySelector('.trail-row:not([hidden])') === null;
}
jump.onchange = () => {
  if (!jump.value) return;
  const row = el(jump.value);
  row.querySelector('details').open = true;
  row.querySelector('summary').focus({preventScroll:true});
  row.scrollIntoView();
  jump.value = '';
};
el('clear-filters').onclick = () => {
  theme.value = '';
  search.value = '';
  el('domains').querySelector('button').click();
  search.focus();
};
search.oninput = filterPapers;
function choices(selector, select) {
  const buttons = root.querySelectorAll(selector);
  for (const button of buttons) button.onclick = () => {
    for (const item of buttons) item.setAttribute('aria-pressed', item === button);
    select(button);
  };
}
choices('#domains button', button => {
  setDomain(button.textContent);
});
choices('[data-view]', button => {
  el('concepts').hidden = button.dataset.view !== 'concepts';
  el('timeline').hidden = !el('concepts').hidden;
  updateView();
});
const modal = root.querySelector('dialog');
for (const button of root.querySelectorAll('[data-node]')) {
  button.onclick = () => {
    const content = el('concept-' + button.dataset.node).cloneNode(true);
    content.querySelector('h2').id = 'trail-title';
    el('trail-detail').replaceChildren(...content.children);
    modal.showModal();
  };
}
// Allow direct links to a domain and theme while keeping the default timeline.
const params = new URLSearchParams(location.search);
const domains = [...el('domains').querySelectorAll('button')];
const requested = domains.find(button => button.textContent === params.get('domain'));
(requested || domains[0]).click();
if ([...theme.options].some(option => option.value === params.get('theme'))) {
  theme.value = params.get('theme');
  filterPapers();
}
root.querySelector('.trail-controls').hidden = false;
})();
