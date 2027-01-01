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
function diagram(rows){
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
const search = root.querySelector('input');
let topic = 'All';
const concept = el('trail-concept');
const catalog = rows.map(row => ({
  row, topics: JSON.parse(row.dataset.topics), labels: JSON.parse(row.dataset.labels)
}));
function setTopic(next) {
  topic = next;
  const labels = new Set();
  for (const item of catalog) {
    if (topic === 'All' || item.topics.includes(topic)) {
      item.labels.forEach(label => labels.add(label));
    }
  }
  concept.replaceChildren(new Option('All concepts', ''));
  for (const label of [...labels].sort()) concept.add(new Option(label, label));
  search.value = '';
  filterPapers();
}
concept.onchange = filterPapers;

for (const box of root.querySelectorAll('[data-diagram]')) {
  box.innerHTML = diagram(JSON.parse(box.dataset.diagram));
}

function filterPapers() {
  const term = search.value.trim().toLowerCase();
  const decades = new Set();
  let count = 0;
  el('track').replaceChildren();
  for (const {row, topics, labels} of catalog) {
    row.hidden = (topic !== 'All' && !topics.includes(topic)) ||
      (concept.value && !labels.includes(concept.value)) ||
      ![row.textContent, ...topics, ...labels].join(' ').toLowerCase().includes(term);
    if (row.hidden) continue;
    const details = row.querySelector('details');
    details.open = count++ === 0;
    const year = Number(row.querySelector('time').textContent);
    const decade = Math.floor(year / 10) * 10;
    if (decades.has(decade)) continue;
    decades.add(decade);
    const button = document.createElement('button');
    button.textContent = decade + 's';
    button.onclick = () => {
      details.open = true;
      row.querySelector('summary').focus({preventScroll:true});
      row.scrollIntoView();
    };
    el('track').append(button);
  }
  el('count').textContent = count ? count + (count === 1 ? ' entry' : ' entries') : 'No entries found';
}
search.oninput = filterPapers;
function choices(selector, select) {
  const buttons = root.querySelectorAll(selector);
  for (const button of buttons) button.onclick = () => {
    for (const item of buttons) item.setAttribute('aria-pressed', item === button);
    select(button);
  };
}
choices('#topics button', button => {
  setTopic(button.textContent);
});
choices('[data-view]', button => {
  el('concepts').hidden = button.dataset.view !== 'concepts';
  el('timeline').hidden = !el('concepts').hidden;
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
setTopic('All');
root.querySelector('.trail-switch').hidden = false;
root.querySelector('.trail-controls').hidden = false;
})();
