(function () {
  'use strict';

  // Add future years here, with the cleaned images in assets/chessable-annual/<year>/.
  const annual = {
    2026: [
      ['01-xp.webp', 'XP points', '2,922,965 XP points · Top 1% of Chessable users'],
      ['02-favorite-courses.webp', 'Favorite courses', "A Field Guide to Chess Tactics; The Chess Elevator: Climb to 1200 and Beyond; Checkmate Puzzles for Beginners; Tournament Ready: The Opening; Learn Chess the Right Way – Book 1: Must-know Checkmates."],
      ['03-rank.webp', 'Rank', 'Hero rank for 2026'],
      ['04-days.webp', 'Days studied', '316 days · Top 2% of Chessable users'],
      ['05-variations.webp', 'Variations reviewed', '2,837 variations · Top 1% of Chessable users'],
      ['06-moves.webp', 'Moves', '72,358 moves · Top 1% of Chessable users'],
      ['07-accuracy.webp', 'Accuracy', '96% accuracy'],
      ['08-overview.webp', 'Overview', '2,922,965 XP points; 289-day streak; 1,385.9 hours; 72,358 moves; 54 courses studied; 316 days studied; 2,837 variations studied; 96% accuracy.']
    ]
  };
  const years = Object.keys(annual).map(Number).sort((a, b) => b - a);
  let selectedYear = years[0];
  const positions = new Map();

  window.renderChessableAnnual = function (el, nav) {
    const yearPicker = years.length > 1
      ? '<div class="tools"><label for="annual-year">Year</label><select id="annual-year">' + years.map(year => '<option ' + (year === selectedYear ? 'selected' : '') + ' value="' + year + '">' + year + '</option>').join('') + '</select></div>'
      : '';
    el.innerHTML = '<div class="heading"><h1>Annual Accomplishments</h1>' + yearPicker + '</div>' + nav +
      '<section class="panel annual-panel" aria-labelledby="annual-heading">' +
      '<h2 id="annual-heading"></h2>' +
      '<div class="annual-gallery" role="region" aria-label="Chessable accomplishments gallery">' +
      '<figure class="annual-figure"><img class="annual-card" width="1400" height="540" draggable="false" alt=""></figure>' +
      '<div class="annual-controls">' +
      '<button class="btn annual-prev" type="button" aria-label="Previous accomplishment">‹ Previous</button>' +
      '<div class="annual-status" aria-live="polite" aria-atomic="true"><strong class="annual-label"></strong><span class="annual-count muted"></span></div>' +
      '<button class="btn annual-next" type="button" aria-label="Next accomplishment">Next ›</button>' +
      '</div><p class="annual-detail muted"></p></div></section>';
    const gallery = el.querySelector('.annual-gallery');
    const img = gallery.querySelector('.annual-card');
    const prev = gallery.querySelector('.annual-prev');
    const next = gallery.querySelector('.annual-next');
    const label = gallery.querySelector('.annual-label');
    const count = gallery.querySelector('.annual-count');
    const detail = gallery.querySelector('.annual-detail');
    const heading = el.querySelector('#annual-heading');
    const picker = el.querySelector('#annual-year');

    function display(index) {
      const cards = annual[selectedYear];
      index = Math.max(0, Math.min(cards.length - 1, index));
      positions.set(selectedYear, index);
      const [file, title, description] = cards[index];
      heading.textContent = selectedYear + ' Accomplishments';
      img.alt = description;
      img.src = './assets/chessable-annual/' + selectedYear + '/' + file;
      label.textContent = title;
      count.textContent = (index + 1) + ' / ' + cards.length;
      detail.textContent = description;
      prev.disabled = index === 0;
      next.disabled = index === cards.length - 1;
      // Preload just the next image for a smooth flip, rather than fetching all years.
      if (index + 1 < cards.length) {
        const preload = new Image();
        preload.src = './assets/chessable-annual/' + selectedYear + '/' + cards[index + 1][0];
      }
    }
    const step = direction => display((positions.get(selectedYear) || 0) + direction);
    prev.addEventListener('click', () => step(-1));
    next.addEventListener('click', () => step(1));
    gallery.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        step(e.key === 'ArrowLeft' ? -1 : 1);
      }
    });
    let start = null;
    img.addEventListener('touchstart', e => {
      start = e.changedTouches.length === 1 ? [e.changedTouches[0].clientX, e.changedTouches[0].clientY] : null;
    }, {passive: true});
    img.addEventListener('touchcancel', () => { start = null; }, {passive: true});
    img.addEventListener('touchend', e => {
      if (!start || e.changedTouches.length !== 1) { start = null; return; }
      const dx = e.changedTouches[0].clientX - start[0];
      const dy = e.changedTouches[0].clientY - start[1];
      start = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
    }, {passive: true});
    if (picker) picker.addEventListener('change', () => {
      const year = Number(picker.value);
      if (years.includes(year)) { selectedYear = year; display(positions.get(year) || 0); }
    });
    display(positions.get(selectedYear) || 0);
  };
})();
