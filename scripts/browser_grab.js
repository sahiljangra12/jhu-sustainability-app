// Runs in a real browser tab on https://sustainability.jhu.edu/ (Hopkins sites refuse GitHub's
// servers). Returns a small JSON string {events:[...], news:[...]} in the same shape as
// data/events.json and data/news.json. Save it as a file and run:
//   python3 scripts/import_browser_grab.py grab.json
(async () => {
  const unesc = v => v.replace(/\\,/g, ',').replace(/\\;/g, ';').replace(/\\n/g, ' ').replace(/\\\\/g, '\\').replace(/&amp;/g, '&').trim();
  const t = v => { v = v.trim(); return v.includes('T') ? `${v.slice(0,4)}-${v.slice(4,6)}-${v.slice(6,8)}T${v.slice(9,11)}:${v.slice(11,13)}` : `${v.slice(0,4)}-${v.slice(4,6)}-${v.slice(6,8)}`; };
  const raw = (await fetch('https://sustainability.jhu.edu/events/list/?ical=1', {cache: 'no-store'}).then(r => r.text())).replace(/\r?\n[ \t]/g, '');
  const today = new Date().toISOString().slice(0, 10);
  const events = [];
  for (const block of raw.split('BEGIN:VEVENT').slice(1)) {
    const g = k => { const m = block.match(new RegExp('\\n' + k + '[^:\\n]*:([^\\r\\n]*)')); return m ? unesc(m[1]) : ''; };
    const url = g('URL'), start = g('DTSTART'), end = g('DTEND');
    if (!url || !start) continue;
    const e = {title: g('SUMMARY'), start: t(start), end: t(end || start), all_day: !start.includes('T'),
      where: g('LOCATION').split(', ').slice(0, 2).join(', ') || 'See event page', category: g('CATEGORIES') || 'Event', url, register: ''};
    if (e.end.slice(0, 10) < today) continue;
    try {
      const d = new DOMParser().parseFromString(await fetch(url).then(r => r.text()), 'text/html');
      const a = [...d.querySelectorAll('a')].find(x => /^\s*register\s*$/i.test(x.textContent));
      e.register = a ? a.href : '';
    } catch (err) {}
    events.push(e);
  }
  const nd = new DOMParser().parseFromString(await fetch('https://sustainability.jhu.edu/news/', {cache: 'no-store'}).then(r => r.text()), 'text/html');
  const news = [...nd.querySelectorAll('.news_list_item')].map(n => {
    const a = n.querySelector('a.news_list_item_title_link'), d = n.querySelector('.news_item_date time'), by = n.querySelector('.news_item_author .news_list_item_detail_label');
    const dt = d ? new Date((d.getAttribute('datetime') || d.textContent) + ' 12:00') : null;
    return a && dt && !isNaN(dt) ? {title: a.querySelector('.news_list_item_title_link_label')?.textContent.trim() || a.textContent.trim(),
      date: dt.toISOString().slice(0, 10), url: a.href, source: by ? by.textContent.trim() : 'JHU'} : null;
  }).filter(Boolean);
  // sha256 lets the import script prove the saved copy is exact
  const body = JSON.stringify({events, news});
  const sha256 = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(body)))].map(b => b.toString(16).padStart(2, '0')).join('');
  return JSON.stringify({grabbed: new Date().toISOString(), sha256, events, news});
})();
