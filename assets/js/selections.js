/* TFSF selections page: enrich the shared film details dialog. */
(function () {
  'use strict';

  function ready(callback) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', callback, { once: true });
    } else {
      callback();
    }
  }

  ready(function () {
    if (!document.body.classList.contains('page-selections')) return;

    document.querySelectorAll('[data-film-details]').forEach(function (button) {
      button.addEventListener('click', function () {
        const card = button.closest('.film-card');
        const modal = document.getElementById('film-details-dialog');
        if (!card || !modal) return;

        function set(selector, value) {
          const target = modal.querySelector(selector);
          if (target) target.textContent = value || '';
        }

        set('[data-film-modal-program]', card.dataset.filmProgram || 'Official Selection');
        set('[data-film-modal-kicker]', (card.dataset.filmProgram || 'Official selection') + ' · 2026 official selection');
        set('[data-film-modal-country]', card.dataset.filmCountry);
        set('[data-film-modal-genre]', card.dataset.filmGenre);
        set('[data-film-modal-runtime]', card.dataset.filmRuntime);
        set('[data-film-modal-language]', card.dataset.filmLanguage);
        set('[data-film-modal-school]', card.dataset.filmSchool);
      });
    });
  });
})();
