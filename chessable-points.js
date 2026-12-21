(() => {
  // Values from the Chessable profile calendar in consecutive UTC date order.
  const points = [
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, // 2025-12
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, // 2026-01
    50, 150, 2880, 3675, 970, 3070, 715, 2420, 1650, 1115, 2710, 2885, 2805, 2640, 1160, 0, 820, 2315, 2500, 5360, 1905, 0, 1095, 2475, 2960, 460, 2390, 1675, // 2026-02
    0, 3220, 3840, 270, 1090, 1050, 1250, 1495, 910, 2285, 1520, 3105, 6460, 7720, 7050, 3405, 7995, 9970, 3980, 4845, 5525, 6725, 1835, 1325, 7130, 9730, 6400, 1535, 7200, 9060, 2960, // 2026-03
    7320, 5930, 6685, 10585, 13350, 4225, 9190, 4235, 11145, 6255, 15325, 7205, 20325, 5135, 5310, 3755, 9750, 7535, 4995, 11885, 7455, 6245, 5840, 9355, 4035, 10075, 2510, 11055, 1715, 8475, // 2026-04
    3370, 4865, 5915, 7960, 1655, 4590, 3535, 1635, 2975, 5800, 4550, 9445, 12810, 12505, 9450, 8205, 9575, 8905, 8515, 14405, 10325, 15060, 12670, 6350, 9595, 8200, 7725, 5625, 13025, 8530, 8325, // 2026-05
    9010, 9730, 6755, 6665, 6090, 6975, 10055, 10000, 8555, 4125, 4380, 5465, 6525, 4570, 15025, 4110, 6050, 6160, 11980, 8995, 3665, 9265, 9090, 4950, 6250, 14980, 3020, 4490, 4790, 1770, // 2026-06
    7140, 5960, 11290, 7165, 8545, 17685, 5235, 6000, 16530, 4855, 6790, 5690, 9930, 5970, 10710, 5525, 5600, 3995, 7470, 5170, 10175, 12855, 5340, 10920, 3050, 5550, 10345, 13350, 4850, 10355, 5110, // 2026-07
    6495, 1395, 9050, 6915, 10675, 10690, 1985, 1585, 1345, 4670, 8095, 9020, 2595, 1410, 3875, 4360, 7010, 6760, 6205, 6445, 7305, 7640, 11175, 15700, 11400, 4095, 14530, 6655, 4165, 2760, 8025, // 2026-08
    3750, 6565, 1755, 2385, 1825, 1005, 2505, 6050, 7350, 10590, 4265, 3745, 6960, 6530, 4325, 3715, 6735, 4310, 3495, 3690, 6705, 4835, 22075, 16730, 9670, 1285, 4850, 6050, 6925, 2985, // 2026-09
    5865, 7235, 7425, 4470, 5130, 2390, 10105, 5035, 3925, 2680, 1590, 4030, 1265, 3045, 2500, 12705, 10465, 1525, 630, 5320, 1050, 10780, 13560, 15955, 13025, 9920, 7050, 7330, 4495, 1255, 3310, // 2026-10
    6325, 1570, 3710, 4560, 2375, 5905, 3520, 26075, 16630, 18495, 23105, 11915, 27675, 2270, 4660, 23800, 4110, 8230, 9975, 29470, 11580, 19200, 42805, 56070, 35240, 39735, 46360, 43205, 20170, 44415, // 2026-11
    53410, 47900, 14045, 56380, 1130, 57895, 20150, 31150, 61285, 59915, 87825, 10270, 2950, 95460, 37915, 51305, 6410, 78810, 84770, 5100, 91845, // 2026-12
  ];
  const firstDay = Date.UTC(2025, 11, 3);
  const dayMs = 86400000;
  const last = points.length - 1;
  const formatDate = new Intl.DateTimeFormat('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC',
  });
  const shortDate = new Intl.DateTimeFormat('en-US', {
    month: 'short', day: 'numeric', timeZone: 'UTC',
  });
  const dateAt = index => firstDay + index * dayMs;
  const number = new Intl.NumberFormat('en-US');

  window.renderChessablePoints = function (panel) {
    panel.innerHTML = `
      <h2 id="chessable-points-title">Daily Chessable points</h2>
      <div class="tools" style="margin-bottom:12px">
        <label for="chessable-points-period">Date range</label>
        <select id="chessable-points-period">
          <option value="${Math.min(points.length, 365)}">Full year</option>
          <option value="90">Last 90 days</option>
          <option value="30">Last 30 days</option>
        </select>
      </div>
      <div data-points-graph></div>
      <p style="margin:8px 0"><output for="chessable-points-day"></output></p>
      <label class="tiny" for="chessable-points-day">Explore by day</label>
      <input id="chessable-points-day" type="range" style="display:block;width:100%;margin:8px 0;accent-color:#4389d4">
      <p class="tiny" style="margin-bottom:0">
        <a href="https://www.chessable.com/profile/based_pawn/" style="color:inherit">Chessable activity calendar</a>
        · Snapshot captured ${formatDate.format(dateAt(last))}. The final day may be incomplete.
      </p>`;

    const period = panel.querySelector('#chessable-points-period');
    const day = panel.querySelector('#chessable-points-day');
    const graph = panel.querySelector('[data-points-graph]');
    const readout = panel.querySelector('output');
    const plot = { left: 45, right: 592, top: 15, bottom: 190 };

    function draw() {
      const start = points.length - Number(period.value);
      const visible = points.slice(start);
      const tickSize = Math.ceil(Math.max(...visible, 1) / 30000) * 10000;
      const ceiling = tickSize * 3;
      const x = index => plot.left + (plot.right - plot.left) * (index - start) / (last - start);
      const y = value => plot.bottom - (plot.bottom - plot.top) * value / ceiling;
      const coordinates = index => `${x(index).toFixed(2)},${y(points[index]).toFixed(2)}`;
      const line = visible.slice(0, -1).map((_, offset) => coordinates(start + offset)).join(' ');
      const grid = Array.from({ length: 4 }, (_, step) => {
        const value = step * tickSize;
        return `<line x1="${plot.left}" x2="${plot.right}" y1="${y(value)}" y2="${y(value)}" stroke="currentColor" opacity=".18"/>
          <text x="${plot.left - 8}" y="${y(value)}" dy=".35em" text-anchor="end">${value ? `${value / 1000}k` : '0'}</text>`;
      }).join('');
      const ticks = [0, 1, 2, 3, 4].map(tick => {
        const index = start + Math.round((last - start) * tick / 4);
        const anchor = tick === 0 ? 'start' : tick === 4 ? 'end' : 'middle';
        return `<text x="${x(index)}" y="213" text-anchor="${anchor}">${shortDate.format(dateAt(index))}</text>`;
      }).join('');

      graph.innerHTML = `<svg viewBox="0 0 605 224" style="display:block;width:100%;height:auto" role="img"
        aria-label="Points per day from ${formatDate.format(dateAt(start))} through ${formatDate.format(dateAt(last))}">
        <g fill="currentColor" font-size="16">${grid}${ticks}</g>
        <polyline points="${line}" fill="none" stroke="#4389d4" stroke-width="2" stroke-linejoin="round"/>
        <polyline points="${coordinates(last - 1)} ${coordinates(last)}" fill="none" stroke="#4389d4" stroke-width="2" stroke-dasharray="4 4"/>
        <line data-cursor y1="${plot.top}" y2="${plot.bottom}" stroke="currentColor" opacity=".45"/>
        <circle data-point r="4" fill="#4389d4" stroke="currentColor" stroke-width="1.2"/>
        <rect data-hit x="${plot.left}" y="${plot.top - 5}" width="${plot.right - plot.left}" height="${plot.bottom - plot.top + 10}" fill="transparent"/>
      </svg>`;

      const cursor = graph.querySelector('[data-cursor]');
      const marker = graph.querySelector('[data-point]');
      function selectDay(index) {
        const label = `${formatDate.format(dateAt(index))} · ${number.format(points[index])} points${index === last ? ' (partial day)' : ''}`;
        day.value = index;
        day.setAttribute('aria-valuetext', label);
        readout.value = label;
        cursor.setAttribute('x1', x(index));
        cursor.setAttribute('x2', x(index));
        marker.setAttribute('cx', x(index));
        marker.setAttribute('cy', y(points[index]));
      }

      day.min = start;
      day.max = last;
      day.oninput = () => selectDay(Number(day.value));
      selectDay(last - 1);
      const hit = graph.querySelector('[data-hit]');
      function selectFromPointer(event) {
        const bounds = hit.getBoundingClientRect();
        const fraction = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
        selectDay(start + Math.round((last - start) * fraction));
      }

      hit.onpointermove = event => {
        if (event.pointerType === 'mouse') selectFromPointer(event);
      };
      hit.onclick = selectFromPointer;
    }

    period.onchange = draw;
    draw();
  };
})();
