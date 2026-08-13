/* TFSF Bootstrap Studio enhancement layer — optional and removable. */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    const root = document.documentElement;
    const progress = document.querySelector('.scroll-progress span');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function updateScrollProgress() {
      if (!progress) return;
      const total = root.scrollHeight - window.innerHeight;
      const ratio = total > 0 ? Math.min(1, Math.max(0, window.scrollY / total)) : 0;
      progress.style.width = (ratio * 100).toFixed(2) + '%';
    }
    window.addEventListener('scroll', updateScrollProgress, { passive: true });
    window.addEventListener('resize', updateScrollProgress, { passive: true });
    updateScrollProgress();

    // Graceful fallback when external editorial photography is unavailable.
    document.querySelectorAll('img[data-fallback]').forEach(function (image) {
      image.addEventListener('error', function handleError() {
        image.removeEventListener('error', handleError);
        image.src = image.dataset.fallback;
        image.classList.add('is-fallback');
      });
    });

    // Animate existing statistics while preserving their authored values.
    const counters = document.querySelectorAll('[data-counter]');
    function runCounter(element) {
      const source = element.dataset.counter || element.textContent;
      const numeric = parseInt(source.replace(/[^0-9]/g, ''), 10);
      if (!numeric || reduceMotion) return;
      const suffix = source.replace(/[0-9]/g, '');
      const duration = 900;
      const start = performance.now();
      function tick(now) {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        element.textContent = Math.round(numeric * eased) + suffix;
        if (t < 1) requestAnimationFrame(tick);
        else element.textContent = source;
      }
      requestAnimationFrame(tick);
    }
    if ('IntersectionObserver' in window) {
      const counterObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            runCounter(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      }, { threshold: .6 });
      counters.forEach(function (counter) { counterObserver.observe(counter); });
    }

    // Selection page category and saved-film filtering.
    const filmCards = Array.from(document.querySelectorAll('.film-card[data-film-tags]'));
    const filterButtons = Array.from(document.querySelectorAll('[data-film-filter]'));
    const filterEmpty = document.getElementById('film-filter-empty');
    const savedFilterCount = document.getElementById('saved-filter-count');
    let activeFilter = 'all';

    function readSavedFilmIds() {
      try {
        const value = JSON.parse(localStorage.getItem('tfsfSavedFilms') || '[]');
        return Array.isArray(value) ? value : [];
      } catch (error) {
        return [];
      }
    }

    function updateFilmFilter() {
      if (!filmCards.length) return;
      const savedIds = readSavedFilmIds();
      if (savedFilterCount) {
        savedFilterCount.textContent = String(savedIds.length);
        savedFilterCount.setAttribute('aria-label', savedIds.length + (savedIds.length === 1 ? ' saved film' : ' saved films'));
      }
      let visible = 0;
      filmCards.forEach(function (card) {
        const tags = (card.dataset.filmTags || '').split(/\s+/);
        const show = activeFilter === 'all'
          || (activeFilter === 'saved' && savedIds.includes(card.dataset.filmId))
          || (activeFilter !== 'saved' && tags.includes(activeFilter));
        card.hidden = !show;
        if (show) visible += 1;
      });
      document.querySelectorAll('.film-program-section').forEach(function (section) {
        section.hidden = !section.querySelector('.film-card:not([hidden])');
      });
      if (filterEmpty) filterEmpty.hidden = visible !== 0;
    }
    filterButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        activeFilter = button.dataset.filmFilter || 'all';
        filterButtons.forEach(function (other) {
          const active = other === button;
          other.classList.toggle('active', active);
          other.setAttribute('aria-pressed', String(active));
        });
        updateFilmFilter();
      });
    });
    document.addEventListener('tfsf:film-save-change', updateFilmFilter);
    updateFilmFilter();

    // Program section navigation state.
    const jumpLinks = Array.from(document.querySelectorAll('.program-jump-inner a'));
    if (jumpLinks.length && 'IntersectionObserver' in window) {
      const linkedSections = jumpLinks.map(function (link) {
        try { return document.querySelector(link.getAttribute('href')); } catch (error) { return null; }
      }).filter(Boolean);
      const jumpObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          jumpLinks.forEach(function (link) {
            link.classList.toggle('active', link.getAttribute('href') === '#' + entry.target.id);
          });
        });
      }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });
      linkedSections.forEach(function (section) { jumpObserver.observe(section); });
    }


    // Accessible FAQ accordions.
    document.querySelectorAll('.festival-accordion-button').forEach(function (button) {
      button.addEventListener('click', function () {
        const panel = document.getElementById(button.getAttribute('aria-controls'));
        if (!panel) return;
        const opening = button.getAttribute('aria-expanded') !== 'true';
        button.closest('.festival-accordion').querySelectorAll('.festival-accordion-button').forEach(function (other) {
          if (other === button) return;
          other.setAttribute('aria-expanded', 'false');
          const otherPanel = document.getElementById(other.getAttribute('aria-controls'));
          if (otherPanel) otherPanel.hidden = true;
        });
        button.setAttribute('aria-expanded', String(opening));
        panel.hidden = !opening;
      });
    });

    // Character counters are normal markup additions so labels remain editable.
    document.querySelectorAll('textarea[data-character-count]').forEach(function (textarea) {
      const counter = document.createElement('span');
      counter.className = 'character-count';
      const max = Number(textarea.maxLength) || 1200;
      function updateCount() { counter.textContent = textarea.value.length + ' / ' + max; }
      textarea.insertAdjacentElement('afterend', counter);
      textarea.addEventListener('input', updateCount);
      updateCount();
    });

    // Submission form completion and local draft restoration.
    const submissionForm = document.querySelector('form[data-form-type="submission"]');
    if (submissionForm) {
      const storageKey = 'tfsfSubmissionDraft';
      const fields = Array.from(submissionForm.querySelectorAll('input[name], select[name], textarea[name]'));
      const required = fields.filter(function (field) { return field.required; });
      const progressBar = document.getElementById('submission-progress-bar');
      const progressLabel = document.getElementById('submission-progress-label');
      const draftStatus = document.getElementById('submission-draft-status');
      const clearButton = document.getElementById('clear-submission-draft');
      let saveTimer;

      function updateCompletion() {
        const complete = required.filter(function (field) {
          if (field.type === 'checkbox' || field.type === 'radio') return field.checked;
          return String(field.value || '').trim() !== '';
        }).length;
        const percent = required.length ? Math.round((complete / required.length) * 100) : 0;
        if (progressBar) progressBar.style.width = percent + '%';
        if (progressLabel) progressLabel.textContent = percent + '%';
      }
      function saveDraft() {
        const data = {};
        fields.forEach(function (field) { data[field.name] = field.type === 'checkbox' ? field.checked : field.value; });
        try {
          localStorage.setItem(storageKey, JSON.stringify(data));
          if (draftStatus) draftStatus.textContent = 'Draft saved locally at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + '.';
        } catch (error) {
          if (draftStatus) draftStatus.textContent = 'Local draft saving is unavailable in this browser.';
        }
      }
      try {
        const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
        if (saved && typeof saved === 'object') {
          fields.forEach(function (field) {
            if (!(field.name in saved)) return;
            if (field.type === 'checkbox') field.checked = Boolean(saved[field.name]);
            else field.value = saved[field.name];
          });
          if (draftStatus) draftStatus.textContent = 'A saved draft was restored from this browser.';
        }
      } catch (error) { /* A malformed draft is safely ignored. */ }
      fields.forEach(function (field) {
        field.addEventListener('input', function () {
          updateCompletion();
          window.clearTimeout(saveTimer);
          saveTimer = window.setTimeout(saveDraft, 350);
        });
        field.addEventListener('change', function () { updateCompletion(); saveDraft(); });
      });
      if (clearButton) clearButton.addEventListener('click', function () {
        try { localStorage.removeItem(storageKey); } catch (error) { /* Optional storage. */ }
        submissionForm.reset();
        updateCompletion();
        if (draftStatus) draftStatus.textContent = 'Saved draft cleared.';
        const first = submissionForm.querySelector('input, select, textarea');
        if (first) first.focus();
      });
      updateCompletion();
    }
  });
})();
