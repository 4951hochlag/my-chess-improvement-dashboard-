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
    53410, 47900, 14045, 56380, 1130, 57895, 20150, 31150, 61285, 59915, 87825, 10270, 2950, 95460, 37915, 51305, 6410, 78810, 84770, 5100, 106335, 9480, 81710, 7425, 15010, 27480, 8950, // 2026-12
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

  window.renderChessablePoints = function xpDashboard(panel) {
  const monthDate = new Intl.DateTimeFormat('en-US', {month:'short',year:'numeric',timeZone:'UTC'});
  const iso = i => new Date(dateAt(i)).toISOString().slice(0,10);
  const indexAt = timestamp => Math.round((timestamp-firstDay)/dayMs);
  const fromISO = value => indexAt(Date.parse(value+'T00:00:00Z'));
  const sum = (a,b) => a>b ? 0 : points.slice(a,b+1).reduce((n,v)=>n+v,0);
  const formatRange = (a,b) => a===b ? formatDate.format(dateAt(a)) : shortDate.format(dateAt(a))+' – '+formatDate.format(dateAt(b));
  const calendarBounds = (i,mode) => {
    const date = new Date(dateAt(i));
    if(mode==='daily') return [i,i];
    if(mode==='weekly') {
      const monday=i-(date.getUTCDay()+6)%7;
      return [monday,monday+6];
    }
    return [indexAt(Date.UTC(date.getUTCFullYear(),date.getUTCMonth(),1)),indexAt(Date.UTC(date.getUTCFullYear(),date.getUTCMonth()+1,1))-1];
  };
  function groupsFor(a,b,mode) {
    const groups=[];
    for(let i=a;i<=b;) {
      const [calendarStart,calendarEnd]=calendarBounds(i,mode);
      const end=Math.min(b,calendarEnd), incomplete=i!==calendarStart||end!==calendarEnd||end===last;
      groups.push({start:i,end,total:sum(i,end),calendarStart,calendarEnd,incomplete});
      i=end+1;
    }
    return groups;
  }
  const records={};
  for(const mode of ['daily','weekly','monthly']) {
    records[mode]=groupsFor(0,last,mode).filter(g=>!g.incomplete).reduce((best,g)=>!best||g.total>best.total?g:best,null);
  }
  const recordName={daily:'Best day',weekly:'Best week',monthly:'Best month'};
  const defaults={daily:'30',weekly:'90',monthly:'365'};
  const state={mode:'daily',range:'30',customStart:Math.max(0,last-29),customEnd:last,selected:null,historyCount:10};
  const rangeMemory={};
  let visibleStart=0,visibleEnd=last,visibleGroups=[];
  panel.innerHTML=`
    <style>
      .xp-dashboard{--xp-accent:#6aa9f1;--xp-record:#efc46c;--xp-border:#34455e;--xp-soft:rgba(128,162,211,.065);--xp-muted:#9fb3cb;--xp-positive:#7cdaa8;--xp-negative:#ffaaa6;display:grid;gap:18px;min-width:0}
      body.light .xp-dashboard,body[data-theme="light"] .xp-dashboard{--xp-accent:#286bbb;--xp-record:#a87512;--xp-border:#d3dfed;--xp-soft:rgba(51,102,160,.045);--xp-muted:#53677c;--xp-positive:#16734a;--xp-negative:#a43a35}
      .xp-dashboard h2,.xp-dashboard h3{margin:0}.xp-dashboard h3{font-size:15px}.xp-dashboard p{margin:0}.xp-dashboard label,.xp-muted{color:var(--xp-muted);font-size:12px}
      .xp-summary{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
      .xp-stat,.xp-record-card,.xp-selected{border:1px solid var(--xp-border);border-radius:12px;background:var(--xp-soft);padding:13px;min-width:0}
      .xp-stat strong{display:block;font-size:clamp(20px,2.4vw,30px);line-height:1.2;margin:6px 0 4px;letter-spacing:-.6px;font-variant-numeric:tabular-nums}
      .xp-stat small{display:block;color:var(--xp-muted);font-size:12px;line-height:1.3}
      .xp-positive{color:var(--xp-positive)}.xp-negative{color:var(--xp-negative)}
      .xp-controls{display:flex;align-items:end;gap:12px;flex-wrap:wrap}.xp-controls label{display:grid;gap:6px}
      .xp-dashboard select,.xp-dashboard input,.xp-dashboard .xp-action,.xp-segment button{min-height:40px;border:1px solid var(--xp-border);background:var(--xp-soft);color:inherit;padding:8px 12px;border-radius:8px;font:inherit;cursor:pointer}
      .xp-dashboard select option{background:#172336;color:#e7edf5}body.light .xp-dashboard select option,body[data-theme="light"] .xp-dashboard select option{background:#fff;color:#25354c}
      .xp-segment{display:flex;align-items:center;gap:3px;border:1px solid var(--xp-border);border-radius:10px;padding:3px}.xp-segment button{border:0;background:transparent;min-height:34px;padding:7px 12px;font-size:13px;font-weight:600}.xp-segment button[aria-pressed=true]{background:var(--xp-accent);color:#0b1727}body.light .xp-segment button[aria-pressed=true],body[data-theme="light"] .xp-segment button[aria-pressed=true]{color:#fff}
      .xp-custom{display:flex;flex-wrap:wrap;gap:10px}.xp-custom[hidden]{display:none!important}
      .xp-chart-panel{border:1px solid var(--xp-border);border-radius:12px;padding:12px 12px 10px;min-width:0}.xp-chart-head{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:15px}.xp-legend{display:flex;flex-wrap:wrap;gap:12px;color:var(--xp-muted);font-size:11px}.xp-legend span{display:flex;align-items:center;gap:5px}.xp-dot{width:9px;height:9px;border-radius:2px;background:var(--xp-accent);display:inline-block}.xp-dot.record{background:var(--xp-record)}.xp-dot.partial{background:transparent;border:1px dashed var(--xp-accent)}
      .xp-plot{display:grid;grid-template-columns:50px minmax(0,1fr);gap:4px}.xp-axis{position:relative;height:196px;font-size:11px;color:var(--xp-muted);font-variant-numeric:tabular-nums}.xp-tick{position:absolute;right:4px;transform:translateY(50%)}
      .xp-scroll{overflow-x:auto;min-width:0;padding:0 0 5px;scrollbar-color:var(--xp-border) transparent}.xp-chart{display:grid;position:relative;min-width:100%;grid-template-rows:196px 34px;gap:0}.xp-gridline{position:absolute;left:0;right:0;border-bottom:1px solid var(--xp-border);pointer-events:none;opacity:.65}.xp-bars{display:grid;gap:4px;position:relative;z-index:1;grid-row:1;align-items:end;height:196px}
      .xp-bar-button{min-width:0;width:100%;height:100%;display:flex;align-items:flex-end;justify-content:center;padding:0;border:0;background:transparent;cursor:pointer;border-radius:4px}.xp-bar-button:hover,.xp-bar-button[aria-pressed=true]{background:var(--xp-soft)}.xp-bar-button:focus-visible,.xp-action:focus-visible,.xp-segment button:focus-visible{outline:2px solid var(--xp-accent);outline-offset:2px}
      .xp-bar-fill{display:block;box-sizing:border-box;width:100%;border-radius:5px 5px 1px 1px;background:var(--xp-accent);min-height:2px;max-width:58px;opacity:.9}.xp-bar-button[aria-pressed=true] .xp-bar-fill{outline:2px solid currentColor;outline-offset:1px;opacity:1}.xp-bar-fill.record{background:var(--xp-record)}.xp-bar-fill.partial{background:repeating-linear-gradient(135deg,var(--xp-accent) 0 3px,transparent 3px 6px);border:1px dashed var(--xp-accent)}
      .xp-labels{grid-row:2;display:grid;gap:4px;position:relative}.xp-label{min-width:0;text-align:center;font-size:10px;color:var(--xp-muted);padding-top:7px;white-space:nowrap;overflow:visible;position:relative}.xp-label span{position:absolute;left:50%;transform:translateX(-50%);white-space:nowrap}.xp-label:first-child span{left:0;transform:none}.xp-label:last-child span{left:auto;right:0;transform:none}
      .xp-selected{display:flex;justify-content:space-between;gap:12px;align-items:center;margin-top:9px}.xp-selected strong{font-size:23px;letter-spacing:-.4px;font-variant-numeric:tabular-nums}.xp-selected span,.xp-selected small{display:block}.xp-selected small{font-size:12px;color:var(--xp-muted);margin-top:4px}.xp-record-text{color:var(--xp-record);font-weight:650}
      .xp-record-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:9px}.xp-record-card strong{display:block;color:var(--xp-record);font-size:22px;line-height:1.2;margin:6px 0;font-variant-numeric:tabular-nums}.xp-record-card small{display:block;color:var(--xp-muted);font-size:11px}
      .xp-history{border:1px solid var(--xp-border);border-radius:12px;padding:12px;min-width:0}.xp-history summary{font-size:15px;font-weight:700;cursor:pointer}.xp-history-rows{display:grid;gap:8px;margin-top:13px;max-height:360px;overflow:auto;padding-right:4px}.xp-history-row{display:grid;grid-template-columns:75px minmax(0,1fr) 83px;gap:10px;align-items:center;font-size:12px}.xp-history-track{height:12px;border-radius:4px;background:var(--xp-soft);overflow:hidden}.xp-history-fill{height:100%;background:var(--xp-accent);border-radius:4px}.xp-history-fill.record{background:var(--xp-record)}.xp-history-value{text-align:right;font-variant-numeric:tabular-nums;font-weight:600}.xp-history .xp-action{margin-top:12px;font-size:12px;min-height:32px}
      @media(max-width:650px){.xp-summary,.xp-record-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.xp-record-grid .xp-record-card:last-child{grid-column:1/-1}.xp-stat{padding:10px}.xp-stat strong{font-size:21px}.xp-chart-panel{padding:12px 8px 8px}.xp-plot{grid-template-columns:41px minmax(0,1fr)}.xp-history-row{grid-template-columns:58px minmax(0,1fr) 73px;gap:7px}}
    </style>
    <div class="xp-dashboard">
      <div><h2 id="chessable-points-title">Chessable XP</h2><p class="xp-muted" data-range-caption></p></div>
      <div class="xp-summary" data-summary></div>
      <div class="xp-controls">
        <div class="xp-segment" role="group" aria-label="XP aggregation">
          <button type="button" data-mode="daily" aria-pressed="true">Daily</button>
          <button type="button" data-mode="weekly" aria-pressed="false">Weekly</button>
          <button type="button" data-mode="monthly" aria-pressed="false">Monthly</button>
        </div>
        <label>Date range<select id="chessable-points-period"><option value="7">Last 7 days</option><option value="30" selected>Last 30 days</option><option value="90">Last 90 days</option><option value="365">Last 365 days</option><option value="all">All recorded data</option><option value="custom">Custom dates</option></select></label>
        <div class="xp-custom" data-custom hidden><label>From<input type="date" data-from min="${iso(0)}" max="${iso(last)}" value="${iso(state.customStart)}"></label><label>To<input type="date" data-to min="${iso(0)}" max="${iso(last)}" value="${iso(last)}"></label></div>
      </div>
      <section class="xp-chart-panel" aria-label="XP bar chart">
        <div class="xp-chart-head"><h3 data-chart-title>Daily XP</h3><div class="xp-legend"><span><i class="xp-dot"></i>XP</span><span><i class="xp-dot record"></i>Personal record</span><span><i class="xp-dot partial"></i>Partial period</span></div></div>
        <div class="xp-plot"><div class="xp-axis" data-axis aria-hidden="true"></div><div class="xp-scroll" data-scroll><div class="xp-chart" data-chart></div></div></div>
        <div class="xp-selected" data-selected aria-live="polite" aria-atomic="true"></div>
        <p class="xp-muted" style="margin-top:8px">Select a bar to see its exact XP. Scroll horizontally for more dates.</p>
      </section>
      <section aria-label="Personal records"><h3>Personal records</h3><div class="xp-record-grid" data-records></div><p class="xp-muted" style="margin-top:7px">Records use completed periods in the available history.</p></section>
      <details class="xp-history" open><summary>Daily XP history</summary><div class="xp-history-rows" data-history></div><button type="button" class="xp-action" data-more>Show more days</button></details>
      <p class="xp-muted">Weekly totals run Monday–Sunday; monthly totals follow the calendar. The last recorded day (${formatDate.format(dateAt(last))}) may be incomplete. Averages and comparisons exclude it. <a href="https://www.chessable.com/profile/based_pawn/" style="color:inherit">Chessable activity calendar</a></p>
    </div>`;
  const q=s=>panel.querySelector(s);
  const picker=q('#chessable-points-period'),startField=q('[data-from]'),endField=q('[data-to]');
  const isRecord=g=>records[state.mode]&&!g.incomplete&&g.start===records[state.mode].start&&g.end===records[state.mode].end;
  const shortLabel=(g,mode)=>mode==='monthly'?monthDate.format(dateAt(g.calendarStart)):shortDate.format(dateAt(g.start));
  function niceStep(max) {
    const raw=Math.max(4,max)/4,power=10**Math.floor(Math.log10(raw)),scaled=raw/power;
    return [1,2,2.5,5,10].find(v=>v>=scaled)*power;
  }
  function compact(value) {
    if(value>=1000000) return +(value/1000000).toFixed(2)+'m';
    if(value>=1000) return +(value/1000).toFixed(1)+'k';
    return String(value);
  }
  function updateBounds() {
    visibleEnd=state.range==='custom'?state.customEnd:last;
    visibleStart=state.range==='custom'?state.customStart:state.range==='all'?0:Math.max(0,last-Number(state.range)+1);
    q('[data-custom]').hidden=state.range!=='custom';
    q('[data-range-caption]').textContent=formatRange(visibleStart,visibleEnd);
  }
  const stat=(label,val,small,cl='')=>`<div class="xp-stat"><span class="xp-muted">${label}</span><strong class="${cl}">${val}</strong><small>${small}</small></div>`;
  function renderSummary() {
    const end=Math.min(visibleEnd,last-1),completedDays=Math.max(0,end-visibleStart+1),total=sum(visibleStart,visibleEnd),completedTotal=sum(visibleStart,end),dailyAverage=completedDays?Math.round(completedTotal/completedDays):null;
    let best=null;
    for(let i=visibleStart;i<=end;i++) if(best===null||points[i]>points[best])best=i;
    const priorStart=visibleStart-completedDays,priorTotal=priorStart>=0&&completedDays?sum(priorStart,visibleStart-1):null;
    const delta=priorTotal>0?(completedTotal/priorTotal-1)*100:null;
    const label=delta===null?'—':(delta>0?'+':'')+delta.toFixed(1)+'%';
    const compare=priorTotal===null?'Not enough earlier data':priorTotal===0?'Previous period recorded 0 XP':formatRange(priorStart,visibleStart-1);
    q('[data-summary]').innerHTML=
      stat('Total XP',number.format(total),number.format(visibleEnd-visibleStart+1)+' recorded days')+
      stat('Daily average',dailyAverage===null?'—':number.format(dailyAverage),completedDays+' completed days')+
      stat('Best day',best===null?'—':number.format(points[best]),best===null?'No completed days':formatDate.format(dateAt(best)))+
      stat('Change vs previous period',label,compare,delta>0?'xp-positive':delta<0?'xp-negative':'');
  }
  function renderRecords() {
    q('[data-records]').innerHTML=['daily','weekly','monthly'].map(mode=>{
      const record=records[mode];
      return `<article class="xp-record-card"><span class="xp-muted">${recordName[mode]}</span><strong>${record?number.format(record.total):'—'}${record?' XP':''}</strong><small>${record?formatRange(record.start,record.end):'No complete period'}</small></article>`;
    }).join('');
  }
  function selectBar(i,scroll=false) {
    const g=visibleGroups[i];if(!g)return;
    state.selected=i;
    const buttons=Array.from(panel.querySelectorAll('[data-bar]'));
    buttons.forEach((button,j)=>button.setAttribute('aria-pressed',String(i===j)));
    const n=g.end-g.start+1,record=isRecord(g);
    q('[data-selected]').innerHTML=`<div><span>${formatRange(g.start,g.end)}${record?' <b class="xp-record-text">· Personal record</b>':''}</span><small>${g.incomplete?'Partial period · ':''}${n>1?number.format(Math.round(g.total/n))+' XP/day · '+n+' recorded days':'Daily XP'}</small></div><div style="text-align:right"><strong>${number.format(g.total)}</strong><small>XP earned</small></div>`;
    if(scroll&&buttons[i]) {
      const area=q('[data-scroll]'),target=buttons[i],outer=area.getBoundingClientRect(),inner=target.getBoundingClientRect();
      if(inner.right>outer.right)area.scrollLeft+=inner.right-outer.right+15;
      else if(inner.left<outer.left)area.scrollLeft-=outer.left-inner.left+15;
    }
  }
  function renderChart() {
    visibleGroups=groupsFor(visibleStart,visibleEnd,state.mode);
    const max=Math.max(1,...visibleGroups.map(g=>g.total)),step=niceStep(max),ceiling=step*4,count=visibleGroups.length;
    q('[data-chart-title]').textContent=state.mode[0].toUpperCase()+state.mode.slice(1)+' XP';
    const ticks=Array.from({length:5},(_,i)=>({percentage:i*25,value:step*i}));
    q('[data-axis]').innerHTML=ticks.map(t=>`<span class="xp-tick" style="bottom:${t.percentage}%">${compact(t.value)}</span>`).join('');
    const stride=Math.max(1,Math.ceil(count/Math.max(3,Math.floor(Math.max(430,count*(state.mode==='daily'?24:58))/65))));
    const grid=`grid-template-columns:repeat(${count},minmax(0,1fr))`;
    const chart=q('[data-chart]');
    chart.style.width='max(100%, '+Math.max(240,count*(state.mode==='daily'?24:62))+'px)';
    const lines=ticks.map(t=>`<div class="xp-gridline" style="top:${196*(1-t.percentage/100)}px"></div>`).join('');
    const bars=visibleGroups.map((g,i)=>{
      const record=isRecord(g),label=formatRange(g.start,g.end)+' · '+number.format(g.total)+' XP'+(record?' · Personal record':'')+(g.incomplete?' · Partial period':'');
      return `<button type="button" class="xp-bar-button" data-bar="${i}" aria-pressed="false" aria-label="${label}" title="${label}"><span class="xp-bar-fill${record?' record':''}${g.incomplete?' partial':''}" style="height:${Math.max(0.8,g.total/ceiling*100)}%"></span></button>`;
    }).join('');
    const labels=visibleGroups.map((g,i)=>`<div class="xp-label">${i===0||i===count-1||i%stride===0?`<span>${shortLabel(g,state.mode)}</span>`:''}</div>`).join('');
    chart.innerHTML=`${lines}<div class="xp-bars" style="${grid}">${bars}</div><div class="xp-labels" aria-hidden="true" style="${grid}">${labels}</div>`;
    const buttons=Array.from(panel.querySelectorAll('[data-bar]'));
    buttons.forEach((b,i)=>{
      b.onclick=()=>selectBar(i);
      b.onfocus=()=>selectBar(i);
      b.onkeydown=event=>{
        const target=event.key==='ArrowRight'?Math.min(count-1,i+1):event.key==='ArrowLeft'?Math.max(0,i-1):event.key==='Home'?0:event.key==='End'?count-1:null;
        if(target===null)return;event.preventDefault();buttons[target].focus();selectBar(target,true);
      };
    });
    state.selected=null;
    const lastComplete=visibleGroups.map(g=>!g.incomplete).lastIndexOf(true);
    selectBar(lastComplete>=0?lastComplete:count-1);
    const scroll=q('[data-scroll]');scroll.scrollLeft=scroll.scrollWidth-scroll.clientWidth;
  }
  function renderHistory() {
    const max=Math.max(1,...points.slice(visibleStart,visibleEnd+1)),end=visibleEnd,start=Math.max(visibleStart,end-state.historyCount+1);
    let html='';
    for(let i=end;i>=start;i--) {
      const record=records.daily?.start===i;
      html+=`<div class="xp-history-row" title="${formatDate.format(dateAt(i))}${i===last?' (partial day)':''}${record?' · Personal record':''}"><span>${shortDate.format(dateAt(i))}${i===last?'*':''}</span><div class="xp-history-track" aria-hidden="true"><div class="xp-history-fill${record?' record':''}" style="width:${100*points[i]/max}%"></div></div><span class="xp-history-value">${number.format(points[i])}</span></div>`;
    }
    q('[data-history]').innerHTML=html;
    const more=q('[data-more]');more.hidden=start===visibleStart;more.textContent='Show '+Math.min(20,start-visibleStart)+' more days';
  }
  function draw() {updateBounds();renderSummary();renderChart();renderHistory();}
  panel.querySelectorAll('[data-mode]').forEach(button=>{
    button.onclick=()=>{
      const mode=button.dataset.mode;if(mode===state.mode)return;
      rangeMemory[state.mode]=state.range;state.mode=mode;
      if(state.range!=='custom')state.range=rangeMemory[mode]||defaults[mode];
      picker.value=state.range;state.historyCount=10;
      panel.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
      draw();
    };
  });
  picker.onchange=()=>{state.range=picker.value;rangeMemory[state.mode]=state.range;state.historyCount=10;draw();};
  function updateCustom(changed) {
    if(!startField.value||!endField.value)return;
    let a=fromISO(startField.value),b=fromISO(endField.value);
    if(!Number.isFinite(a)||!Number.isFinite(b))return;
    a=Math.min(last,Math.max(0,a));b=Math.min(last,Math.max(0,b));
    if(a>b){if(changed===startField)b=a;else a=b;}
    state.customStart=a;state.customEnd=b;startField.value=iso(a);endField.value=iso(b);state.historyCount=10;draw();
  }
  startField.onchange=()=>updateCustom(startField);endField.onchange=()=>updateCustom(endField);
  q('[data-more]').onclick=()=>{state.historyCount+=20;renderHistory();};
  renderRecords();draw();
};
})();
