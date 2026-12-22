/*
 * Runs the calendar on /calendar-2/ in the browser. On WordPress the All-in-One
 * Event Calendar plugin built each view on the server; the events ended in 2021.
 */
(function () {
  var EVENTS = [
    {
      "id": 516,
      "s": "rihd-7th-annual-mobile-justice-tour-richmond",
      "t": "RIHD 7th Annual MOBILE JUSTICE TOUR Richmond",
      "d0": "2019-06-19",
      "d1": "2019-06-19",
      "time": "6:00 pm",
      "short": "Jun 19 @ 6:00 pm – 8:00 pm",
      "at": "Varina Area Library",
      "cats": [
        76,
        77,
        75
      ],
      "ex": "“Working together to increase public safety and end mass incarceration.” “GEARING UP FOR 2020 GENERAL ASSEMBLY SESSION Join RIHD, a non-partisan, statewide organization, partnering with a host of experts to provide justice-related awareness leading into the 2020 General Assembly Session.…"
    },
    {
      "id": 517,
      "s": "rihd-7th-annual-mobile-justice-tour-tidewater",
      "t": "RIHD 7th Annual MOBILE JUSTICE TOUR Tidewater",
      "d0": "2019-06-22",
      "d1": "2019-06-22",
      "time": "11:30 am",
      "short": "Jun 22 @ 11:30 am – 1:30 pm",
      "at": "Gethsemane Community Fellowship",
      "cats": [
        76,
        77,
        78
      ],
      "ex": ""
    },
    {
      "id": 1153,
      "s": "1153",
      "t": "",
      "d0": "2019-07-20",
      "d1": "2019-07-20",
      "time": "2:00 pm",
      "short": "Jul 20 @ 2:00 pm – 5:00 pm",
      "at": "The Highpoint",
      "cats": [
        76,
        77,
        75
      ],
      "ex": ""
    },
    {
      "id": 991,
      "s": "women-to-women-empowerment-brunch",
      "t": "Women to Women Empowerment Brunch",
      "d0": "2019-07-28",
      "d1": "2019-07-28",
      "time": "11:00 am",
      "short": "Jul 28 @ 11:00 am – 2:00 pm",
      "at": "1606 Ownby Lane",
      "cats": [
        76,
        75
      ],
      "ex": "Entrepreneurship, Empowerment, Elevation, Encouragement and Networking Join us for a great discussion and brunch. Tickets: $25 includes Powerful speakers, brunch, raffles, fellowship, vendors and free give aways. Contact Shakira for tickets: 240-779-7781"
    },
    {
      "id": 13101,
      "s": "justice-summit",
      "t": "Justice Summit",
      "d0": "2020-02-29",
      "d1": "2020-02-29",
      "time": "4:00 pm",
      "short": "Feb 29 @ 4:00 pm – 6:00 pm",
      "at": "Richmond City Justice Center",
      "cats": [
        77,
        75
      ],
      "ex": ""
    },
    {
      "id": 14288,
      "s": "closed-for-thanksgiving-holiday",
      "t": "Closed for Thanksgiving Holiday",
      "d0": "2020-11-21",
      "d1": "2020-11-29",
      "time": "all-day",
      "short": "Nov 21 – 29 all-day",
      "at": "Institute of Forgiveness",
      "cats": [
        83,
        75
      ],
      "ex": "Our offices will be closed for the week of Thanksgiving to give our staff and mentors much needed time to rest and regroup from the past several months of working tirelessly to support those who are impacted by court and…"
    },
    {
      "id": 14394,
      "s": "international-overdose-awareness-day",
      "t": "International Overdose Awareness Day",
      "d0": "2021-08-31",
      "d1": "2021-08-31",
      "time": "all-day",
      "short": "Aug 31 all-day",
      "at": "",
      "cats": [
        76,
        75
      ],
      "ex": ""
    }
  ];
  var CATS = { 76: 'community partners', 77: 'criminal justice reform', 83: 'holidays', 78: 'Norfolk', 75: 'RVA' };
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var VIEWS = { agenda: 'Agenda', day: 'Day', month: 'Month', week: 'Week' };
  var root = document.getElementById('ai1ec-calendar');
  if (!root) return;

  var state = { view: 'month', date: '2019-01-01', cat: 0 };
  var open = null;

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function parse(s) { var p = s.split('-'); return new Date(+p[0], p[1] - 1, +p[2]); }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function shift(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function short(d) { return MONTHS[d.getMonth()].slice(0, 3); }
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function url(e) { return '../event/' + e.s + '/index.html'; }
  function shown() {
    return EVENTS.filter(function (e) { return !state.cat || e.cats.indexOf(state.cat) > -1; });
  }
  function on(day) {
    return shown().filter(function (e) { return e.d0 <= day && day <= e.d1; });
  }

  function hash(o) {
    var s = { view: o.view || state.view, date: o.date || state.date, cat: 'cat' in o ? o.cat : state.cat };
    return '#' + s.view + '-' + s.date + (s.cat ? '-cat-' + s.cat : '');
  }
  function readHash() {
    var h = location.hash.slice(1);
    var m = /^([a-z]+)-(\d{4})-(\d\d)-(\d\d)/.exec(h);
    if (m) {
      Object.keys(VIEWS).forEach(function (v) { if (v === m[1]) state.view = v; });
      state.date = iso(new Date(+m[2], +m[3] - 1, +m[4]));
    }
    var c = /cat-(\d+)$/.exec(h);
    state.cat = 0;
    Object.keys(CATS).forEach(function (k) { if (c && k === c[1]) state.cat = +k; });
    if (c && !m) state.view = 'agenda';
  }

  function chip(e) {
    return '<a class="ai1ec-event" href="' + url(e) + '" title="' + esc(e.t || 'Event') + ', ' + e.short + (e.at ? ' @ ' + esc(e.at) : '') + '">' +
      (e.t ? '<span class="ai1ec-event-title">' + esc(e.t) + '</span> ' : '') + '<span class="ai1ec-event-time">' + e.time + '</span></a>';
  }
  function cell(d, blank) {
    if (blank) return '<td class="ai1ec-empty"></td>';
    var day = iso(d);
    return '<td><div class="ai1ec-day"><div class="ai1ec-date"><a href="' + hash({ view: 'day', date: day }) + '">' + d.getDate() + '</a></div>' +
      on(day).map(chip).join('') + '</div></td>';
  }
  function grid(start, weeks, month) {
    var h = '<table class="ai1ec-month-view"><thead><tr>' + DAYS.map(function (d) { return '<th scope="col" class="ai1ec-weekday">' + d + '</th>'; }).join('') + '</tr></thead><tbody>';
    for (var w = 0; w < weeks; w++) {
      h += '<tr class="ai1ec-week">';
      for (var i = 0; i < 7; i++) {
        var d = shift(start, w * 7 + i);
        h += cell(d, month !== null && d.getMonth() !== month);
      }
      h += '</tr>';
    }
    return h + '</tbody></table>';
  }
  function list(evs, none) {
    if (!evs.length) return '<p class="ai1ec-no-results">' + none + '</p>';
    return '<div class="ai1ec-agenda-view">' + evs.map(function (e) {
      var d = parse(e.d0);
      return '<div class="ai1ec-agenda-item"><a class="ai1ec-date-title" href="' + hash({ view: 'day', date: e.d0 }) + '"><span class="ai1ec-month">' + short(d) + '</span><span class="ai1ec-day-number">' + d.getDate() +
        '</span><span class="ai1ec-weekday-name">' + DAYS[d.getDay()] + '</span><span class="ai1ec-year">' + d.getFullYear() + '</span></a><div class="ai1ec-agenda-text">' +
        '<a class="ai1ec-event-title" href="' + url(e) + '">' + esc(e.t || e.time) + '</a>' + (e.at ? ' <span class="ai1ec-event-location">@ ' + esc(e.at) + '</span>' : '') +
        '<div class="ai1ec-event-time">' + e.short + '</div>' + (e.ex ? '<p>' + esc(e.ex) + '</p>' : '') + '<a class="ai1ec-read-more" href="' + url(e) + '">Read more</a></div></div>';
    }).join('') + '</div>';
  }
  function menu(name, label, items, right) {
    return '<div class="ai1ec-dropdown' + (open === name ? ' ai1ec-open' : '') + (right ? ' ai1ec-pull-right' : '') + '"><button type="button" class="ai1ec-btn" data-menu="' + name + '" aria-expanded="' + (open === name) + '">' +
      label + ' <span class="ai1ec-caret"></span></button><div class="ai1ec-dropdown-menu">' + items.map(function (i) {
        return '<a href="' + i[0] + '"' + (i[2] ? ' class="ai1ec-active" aria-current="true"' : '') + (i[3] || '') + '>' + i[1] + '</a>';
      }).join('') + '</div></div>';
  }
  function nav(cls, href, label, title) {
    return '<a class="ai1ec-btn ' + cls + '" href="' + href + '" aria-label="' + title + '">' + label + '</a>';
  }

  function render() {
    var d = parse(state.date), y = d.getFullYear(), m = d.getMonth(), title, body, btns;
    if (state.view === 'month') {
      var first = new Date(y, m, 1), days = new Date(y, m + 1, 0).getDate();
      title = MONTHS[m] + ' ' + y;
      body = grid(shift(first, -first.getDay()), Math.ceil((first.getDay() + days) / 7), m);
      var to = function (yy, mm) { return hash({ date: iso(new Date(yy, mm, 1)) }); };
      btns = [
        nav('', to(y - 1, m), '&laquo; ' + (y - 1), 'Previous year'),
        nav('', to(y, m - 1), '&lsaquo; ' + short(new Date(y, m - 1, 1)), 'Previous month'),
        nav('', to(y, m + 1), short(new Date(y, m + 1, 1)) + ' &rsaquo;', 'Next month'),
        nav('', to(y + 1, m), (y + 1) + ' &raquo;', 'Next year')
      ];
    } else if (state.view === 'agenda') {
      var all = shown();
      title = all.length ? MONTHS[parse(all[0].d0).getMonth()] + ' ' + parse(all[0].d0).getFullYear() + ' \u2013 ' + MONTHS[parse(all[all.length - 1].d1).getMonth()] + ' ' + parse(all[all.length - 1].d1).getFullYear() : 'Events';
      body = list(all, 'There are no events in this category.');
      btns = [];
    } else {
      var step = state.view === 'week' ? 7 : 1;
      if (step === 7) {
        var s = shift(d, -d.getDay()), e = shift(s, 6);
        title = short(s) + ' ' + s.getDate() + ' \u2013 ' + (e.getMonth() === s.getMonth() ? '' : short(e) + ' ') + e.getDate() + ', ' + e.getFullYear();
        body = grid(s, 1, null);
      } else {
        title = DAYS[d.getDay()] + ', ' + MONTHS[m] + ' ' + d.getDate() + ', ' + y;
        body = list(on(state.date), 'There are no events on this day.');
      }
      btns = [
        nav('', hash({ date: iso(shift(d, -step)) }), '&lsaquo; Previous', 'Previous ' + state.view),
        nav('', hash({ date: iso(shift(d, step)) }), 'Next &rsaquo;', 'Next ' + state.view)
      ];
    }
    var months = [];
    EVENTS.forEach(function (e) {
      var k = e.d0.slice(0, 7);
      if (!months.some(function (x) { return x[4] === k; })) {
        var q = parse(e.d0);
        months.push([hash({ view: 'month', date: k + '-01' }), MONTHS[q.getMonth()] + ' ' + q.getFullYear(), state.view === 'month' && state.date.slice(0, 7) === k, '', k]);
      }
    });
    var cats = [[hash({ cat: 0 }), 'All categories', !state.cat]].concat([76, 77, 83, 78, 75].map(function (c) { return [hash({ cat: c }), CATS[c], state.cat === c]; }));
    var views = Object.keys(VIEWS).map(function (v) { return [hash({ view: v }), VIEWS[v], state.view === v]; });
    var half = btns.length / 2;
    root.innerHTML = '<div class="ai1ec-calendar-toolbar ai1ec-clearfix">' + menu('cats', '<i class="fa fa-folder-open"></i> ' + (state.cat ? CATS[state.cat] : 'Categories'), cats) +
      menu('views', '<i class="fa fa-calendar"></i> ' + VIEWS[state.view], views, true) + '</div>' +
      '<div class="ai1ec-title-buttons"><div class="ai1ec-pagination">' + btns.slice(0, half).join('') +
      menu('months', '<span class="ai1ec-calendar-title">' + title + '</span>', months) + btns.slice(half).join('') + '</div></div>' + body +
      '<div class="ai1ec-subscribe-container ai1ec-clearfix"><a class="ai1ec-btn ai1ec-pull-right" href="../event/events.ics" download="events.ics" title="Download a file for Google, Apple or Outlook calendars"><i class="fa fa-calendar-plus-o"></i> Add to calendar</a></div>';
  }

  root.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-menu]');
    if (!b) return;
    open = open === b.getAttribute('data-menu') ? null : b.getAttribute('data-menu');
    render();
    var again = root.querySelector('[data-menu="' + b.getAttribute('data-menu') + '"]');
    if (again) again.focus();
    ev.stopPropagation();
  });
  document.addEventListener('click', function (ev) {
    if (open && !(ev.target.closest && ev.target.closest('.ai1ec-dropdown'))) { open = null; render(); }
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && open) { open = null; render(); }
  });
  window.addEventListener('hashchange', function () { open = null; readHash(); render(); });
  readHash();
  render();
})();
