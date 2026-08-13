(function () {
  'use strict';
  document.addEventListener('DOMContentLoaded', function () {
    var yearLinks = Array.prototype.slice.call(document.querySelectorAll('[data-archive-year]'));
    var editions = Array.prototype.slice.call(document.querySelectorAll('.archive-edition'));

    function openEdition(target, moveFocus) {
      if (!target) return;
      target.open = true;
      if (moveFocus) {
        window.setTimeout(function () {
          var summary = target.querySelector('summary');
          if (summary) summary.focus({ preventScroll: true });
        }, 420);
      }
    }

    yearLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        var target = document.getElementById('edition-' + link.getAttribute('data-archive-year'));
        openEdition(target, true);
      });
    });

    editions.forEach(function (edition) {
      edition.addEventListener('toggle', function () {
        if (!edition.open) return;
        yearLinks.forEach(function (link) {
          var active = link.getAttribute('data-archive-year') === edition.id.replace('edition-', '');
          link.classList.toggle('active', active);
          if (active) link.setAttribute('aria-current', 'true');
          else link.removeAttribute('aria-current');
        });
      });
    });

    if (window.location.hash && window.location.hash.indexOf('#edition-') === 0) {
      openEdition(document.querySelector(window.location.hash), false);
    }
  });
})();
