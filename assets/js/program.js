/* TFSF 2026 programme status and day navigation. */
(function () {
  'use strict';

  function ready(callback) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', callback, { once: true });
    else callback();
  }

  ready(function () {
    const events = Array.from(document.querySelectorAll('.schedule-event[data-start][data-end]'));
    const dayLinks = Array.from(document.querySelectorAll('[data-program-day]'));
    const daySections = Array.from(document.querySelectorAll('.schedule-day[data-program-date]'));
    const livePanel = document.getElementById('program-live-status');
    const liveMessage = document.getElementById('program-live-message');
    const liveLink = document.getElementById('program-live-link');
    if (!events.length) return;

    const festivalStart = new Date('2026-12-07T00:00:00+01:00');
    const festivalEnd = new Date('2026-12-12T00:00:00+01:00');
    const parsedEvents = events.map(function (element) {
      return {
        element: element,
        start: new Date(element.dataset.start),
        end: new Date(element.dataset.end),
        title: element.dataset.title || 'Festival event',
        venue: element.dataset.venue || '',
        kind: element.dataset.kind || 'event',
        status: element.querySelector('.schedule-status')
      };
    }).sort(function (a, b) { return a.start - b.start; });

    function formatDateTime(date) {
      return new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Africa/Casablanca',
        weekday: 'long', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false
      }).format(date).replace(',', ' ·');
    }

    function localDateKey(date) {
      const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Africa/Casablanca', year: 'numeric', month: '2-digit', day: '2-digit'
      }).formatToParts(date).reduce(function (result, part) {
        result[part.type] = part.value;
        return result;
      }, {});
      return [parts.year, parts.month, parts.day].join('-');
    }

    function markDay(dateKey) {
      dayLinks.forEach(function (link) {
        const active = link.dataset.programDay === dateKey;
        link.classList.toggle('is-active', active);
        if (active) link.setAttribute('aria-current', 'date');
        else link.removeAttribute('aria-current');
      });
    }

    function updateProgrammeStatus() {
      const now = new Date();
      parsedEvents.forEach(function (event) {
        event.element.classList.remove('is-live', 'is-next');
        if (event.status) event.status.textContent = '';
      });

      const current = parsedEvents.filter(function (event) { return now >= event.start && now < event.end; });
      const nextScreening = parsedEvents.find(function (event) { return event.kind === 'screening' && event.start > now; });
      const nextAny = parsedEvents.find(function (event) { return event.start > now; });

      current.forEach(function (event) {
        event.element.classList.add('is-live');
        if (event.status) event.status.textContent = event.kind === 'screening' ? 'Now showing' : 'Happening now';
      });
      if (nextScreening) {
        nextScreening.element.classList.add('is-next');
        if (nextScreening.status) nextScreening.status.textContent = 'Next screening';
      }

      if (!livePanel || !liveMessage || !liveLink) return;
      livePanel.classList.toggle('is-live', current.length > 0);
      if (current.length) {
        const currentEvent = current[0];
        const secondLine = nextScreening ? ' Next screening: ' + nextScreening.title + ' — ' + formatDateTime(nextScreening.start) + '.' : '';
        liveMessage.textContent = (currentEvent.kind === 'screening' ? 'Now showing: ' : 'Happening now: ') + currentEvent.title + ' at ' + currentEvent.venue + '.' + secondLine;
        liveLink.textContent = 'Open current event';
        liveLink.href = '#' + currentEvent.element.closest('.schedule-day').id;
      } else if (now < festivalStart) {
        const first = nextScreening || nextAny;
        liveMessage.textContent = first ? 'Next screening: ' + first.title + ' — ' + formatDateTime(first.start) + ' at ' + first.venue + '.' : 'The festival begins December 7, 2026.';
        liveLink.textContent = 'View opening day';
        liveLink.href = '#day-2026-12-07';
      } else if (now >= festivalEnd) {
        liveMessage.textContent = 'The 2026 festival programme concluded on Friday, December 11.';
        liveLink.textContent = 'Review closing day';
        liveLink.href = '#day-2026-12-11';
      } else if (nextAny) {
        const prefix = nextScreening ? 'Next screening: ' + nextScreening.title + ' — ' + formatDateTime(nextScreening.start) : 'Next event: ' + nextAny.title + ' — ' + formatDateTime(nextAny.start);
        liveMessage.textContent = prefix + '.';
        liveLink.textContent = nextScreening ? 'Open next screening day' : 'Open next event day';
        liveLink.href = '#' + (nextScreening || nextAny).element.closest('.schedule-day').id;
      }

      const today = localDateKey(now);
      if (today < '2026-12-07') markDay('2026-12-07');
      else if (today > '2026-12-11') markDay('2026-12-11');
      else markDay(today);
    }

    dayLinks.forEach(function (link) {
      link.addEventListener('click', function () { markDay(link.dataset.programDay); });
    });

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(function (entries) {
        const visible = entries.filter(function (entry) { return entry.isIntersecting; })
          .sort(function (a, b) { return b.intersectionRatio - a.intersectionRatio; });
        if (visible[0]) markDay(visible[0].target.dataset.programDate);
      }, { rootMargin: '-28% 0px -56% 0px', threshold: [0, .15, .35] });
      daySections.forEach(function (section) { observer.observe(section); });
    }

    updateProgrammeStatus();
    window.setInterval(updateProgrammeStatus, 60000);
  });
})();
