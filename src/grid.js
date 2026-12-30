// The results grid. Data comes from questions.js.
{
  const METHODS = ['Keyword', 'Meaning', 'Both merged', 'Finished'];
  const NAMES = ['Keyword search alone', 'Meaning search alone', 'Merging both searches', 'The finished search'];
  const $ = id => document.getElementById(id);
  const add = (parent, tag, text = '', cls = '') => {
    const el = parent.appendChild(document.createElement(tag));
    el.textContent = text;
    el.className = cls;
    return el;
  };
  const count = (method, limit) => QUESTIONS.filter(q => q[2][method] >= 1 && q[2][method] <= limit).length;
  let method = 3, picked = 0;

  const tabs = METHODS.map((name, i) => {
    const b = add($('methods'), 'button', name);
    b.onclick = () => { method = i; draw(); };
    return b;
  });
  const cells = QUESTIONS.map((q, i) => {
    const b = add($('grid'), 'button');
    b.onclick = () => { picked = i; draw(); };
    return b;
  });
  $('grid').onkeydown = e => {
    const columns = getComputedStyle($('grid')).gridTemplateColumns.split(' ').length;
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns }[e.key];
    if (!step) return;
    e.preventDefault();
    if (!QUESTIONS[picked + step]) return;
    picked += step;
    draw();
    cells[picked].focus();
  };

  function draw() {
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', i === method));
    cells.forEach((b, i) => {
      const [question, , places] = QUESTIONS[i], place = places[method];
      b.textContent = place || '–';
      b.className = place === 1 ? 'first' : place && place <= 5 ? 'near' : '';
      b.title = question;
      b.setAttribute('aria-label', `${place ? `Place ${place}` : 'Not found'}: ${question}`);
      b.setAttribute('aria-pressed', i === picked);
      b.tabIndex = i === picked ? 0 : -1;
    });
    $('score').textContent = `${NAMES[method]} puts the right passage first for ${count(method, 1)} of 80 questions, and in the top five for ${count(method, 5)}.`;

    const [question, answer, places] = QUESTIONS[picked], box = $('picked');
    box.textContent = '';
    add(box, 'p', question, 'q');
    const list = add(box, 'ol');
    METHODS.forEach((name, i) => {
      const li = add(list, 'li');
      add(li, 'b', places[i] || '–');
      li.append(name);
    });
    add(box, 'p', `Looking for: “${answer}”`);
  }

  ['Keyword search', 'Meaning search', 'Both merged', 'Merged, then reread'].forEach((name, i) => {
    const row = add($('bars'), 'div', `${name}: ${count(i, 1)} first`);
    add(row, 'i').style.width = `${count(i, 1) / 80 * 100}%`;
  });
  draw();
}
