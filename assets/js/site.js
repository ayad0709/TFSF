/* ============================================
   TETOUAN FILM SCHOOL FESTIVAL v2
   Bootstrap Studio compatible interactions
   Original visual design preserved
   ============================================ */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    const header = document.querySelector('.header');
    const menuToggle = document.querySelector('.menu-toggle');
    const navMobile = document.querySelector('.nav-mobile');
    const backToTop = document.querySelector('.back-to-top');
    const toast = document.querySelector('.site-toast');
    const modal = document.getElementById('workshop-registration');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lastFocusedElement = null;
    let modalTrigger = null;
    let toastTimer;

    function handleScroll() {
      if (header) header.classList.toggle('scrolled', window.scrollY > 50);
      if (backToTop) backToTop.classList.toggle('visible', window.scrollY > 600);
    }
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    const mobileBackdrop = document.querySelector('.mobile-nav-backdrop');
    const pageRegions = Array.from(document.querySelectorAll('main, footer'));

    function mobileMenuItems() {
      if (!navMobile) return [];
      return Array.from(navMobile.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'))
        .filter(function (item) { return !item.hasAttribute('hidden') && item.offsetParent !== null; });
    }

    function setMobileMenu(open) {
      if (!menuToggle || !navMobile) return;
      menuToggle.classList.toggle('active', open);
      navMobile.classList.toggle('active', open);
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      navMobile.setAttribute('aria-hidden', String(!open));
      document.body.classList.toggle('menu-open', open);
      pageRegions.forEach(function (region) {
        if (open) region.setAttribute('inert', '');
        else region.removeAttribute('inert');
      });
      if (open) {
        lastFocusedElement = document.activeElement;
        navMobile.removeAttribute('inert');
        const activeLink = navMobile.querySelector('[aria-current="page"]');
        const firstLink = activeLink || mobileMenuItems()[0];
        if (firstLink) window.setTimeout(function () { firstLink.focus(); }, 60);
      } else {
        navMobile.setAttribute('inert', '');
        if (lastFocusedElement && document.contains(lastFocusedElement)) lastFocusedElement.focus();
      }
    }

    if (menuToggle && navMobile) {
      menuToggle.addEventListener('click', function () {
        setMobileMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
      });
      navMobile.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', function () { setMobileMenu(false); });
      });
      if (mobileBackdrop) mobileBackdrop.addEventListener('click', function () { setMobileMenu(false); });
      navMobile.addEventListener('keydown', function (event) {
        if (menuToggle.getAttribute('aria-expanded') !== 'true') return;
        const items = mobileMenuItems();
        const index = items.indexOf(document.activeElement);
        if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key) && index >= 0) {
          event.preventDefault();
          let next = index;
          if (event.key === 'ArrowDown') next = (index + 1) % items.length;
          if (event.key === 'ArrowUp') next = (index - 1 + items.length) % items.length;
          if (event.key === 'Home') next = 0;
          if (event.key === 'End') next = items.length - 1;
          items[next].focus();
        }
      });
      document.addEventListener('keydown', function (event) {
        if (event.key !== 'Tab' || menuToggle.getAttribute('aria-expanded') !== 'true') return;
        const items = [menuToggle].concat(mobileMenuItems());
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      });
      window.addEventListener('resize', function () {
        if (window.innerWidth > 768) setMobileMenu(false);
      });
    }

    document.querySelectorAll('.dropdown').forEach(function (dropdown) {
      const toggle = dropdown.querySelector('.dropdown-toggle');
      const menu = dropdown.querySelector('.dropdown-menu');
      if (!toggle || !menu) return;
      toggle.addEventListener('click', function () {
        const willOpen = !dropdown.classList.contains('open');
        document.querySelectorAll('.dropdown.open').forEach(function (other) {
          if (other !== dropdown) {
            other.classList.remove('open');
            const otherToggle = other.querySelector('.dropdown-toggle');
            if (otherToggle) otherToggle.setAttribute('aria-expanded', 'false');
          }
        });
        dropdown.classList.toggle('open', willOpen);
        toggle.setAttribute('aria-expanded', String(willOpen));
      });
      dropdown.addEventListener('mouseleave', function () {
        dropdown.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('click', function (event) {
      if (!event.target.closest('.dropdown')) {
        document.querySelectorAll('.dropdown.open').forEach(function (dropdown) {
          dropdown.classList.remove('open');
          const toggle = dropdown.querySelector('.dropdown-toggle');
          if (toggle) toggle.setAttribute('aria-expanded', 'false');
        });
      }
    });

    function closeModal() {
      if (!modal || !modal.classList.contains('open')) return;
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('menu-open');
      if (modalTrigger && document.contains(modalTrigger)) modalTrigger.focus();
    }

    function openModal(workshop, trigger) {
      if (!modal) return;
      modalTrigger = trigger || document.activeElement;
      const choice = modal.querySelector('#workshop-choice');
      const firstField = modal.querySelector('#workshop-name');
      if (choice) choice.value = workshop || 'Festival workshop';
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('menu-open');
      if (firstField) window.setTimeout(function () { firstField.focus(); }, 60);
    }

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        if (menuToggle && menuToggle.getAttribute('aria-expanded') === 'true') setMobileMenu(false);
        closeModal();
        document.querySelectorAll('.dropdown.open').forEach(function (dropdown) {
          dropdown.classList.remove('open');
          const toggle = dropdown.querySelector('.dropdown-toggle');
          if (toggle) {
            toggle.setAttribute('aria-expanded', 'false');
            toggle.focus();
          }
        });
      }
    });

    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
      anchor.addEventListener('click', function (event) {
        const targetId = anchor.getAttribute('href');
        if (!targetId || targetId === '#') return;
        let target;
        try { target = document.querySelector(targetId); } catch (error) { return; }
        if (!target) return;
        event.preventDefault();
        let offset = header ? header.offsetHeight : 0;
        const programDayNav = document.querySelector('.program-day-nav');
        if (programDayNav && target.classList.contains('schedule-day')) offset += programDayNav.offsetHeight;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top: top, behavior: reduceMotion ? 'auto' : 'smooth' });
        window.setTimeout(function () {
          if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
          target.focus({ preventScroll: true });
        }, reduceMotion ? 0 : 450);
      });
    });

    const revealElements = document.querySelectorAll('.reveal');
    if (reduceMotion || !('IntersectionObserver' in window)) {
      revealElements.forEach(function (element) { element.classList.add('visible'); });
    } else {
      const revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -60px 0px' });
      revealElements.forEach(function (element) { revealObserver.observe(element); });
    }

    if (backToTop) {
      backToTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      });
    }

    const countdownEl = document.getElementById('countdown');
    if (countdownEl) {
      const targetDate = new Date('2026-12-07T00:00:00+01:00').getTime();
      function updateCountdown() {
        const distance = targetDate - Date.now();
        if (distance <= 0) {
          countdownEl.innerHTML = '<div class="countdown-item"><div class="countdown-number">Now</div><div class="countdown-label">Festival</div></div>';
          return;
        }
        const days = Math.floor(distance / 86400000);
        const hours = Math.floor((distance % 86400000) / 3600000);
        const minutes = Math.floor((distance % 3600000) / 60000);
        const seconds = Math.floor((distance % 60000) / 1000);
        const pad = function (number) { return String(number).padStart(2, '0'); };
        countdownEl.innerHTML = [days, hours, minutes, seconds].map(function (value, index) {
          const labels = ['Days', 'Hours', 'Minutes', 'Seconds'];
          const separator = index < 3 ? '<div class="countdown-separator" aria-hidden="true">:</div>' : '';
          return '<div class="countdown-item"><div class="countdown-number">' + pad(value) + '</div><div class="countdown-label">' + labels[index] + '</div></div>' + separator;
        }).join('');
      }
      updateCountdown();
      window.setInterval(updateCountdown, 1000);
    }

    function showToast(message) {
      if (!toast) return;
      window.clearTimeout(toastTimer);
      toast.textContent = message;
      toast.classList.add('visible');
      toastTimer = window.setTimeout(function () { toast.classList.remove('visible'); }, 5200);
    }

    function removeFieldError(field) {
      field.removeAttribute('aria-invalid');
      const next = field.parentElement && field.parentElement.querySelector('.field-error');
      if (next) next.remove();
    }

    function validateField(field) {
      removeFieldError(field);
      let message = '';
      if (field.validity.valueMissing) message = 'This field is required.';
      else if (field.validity.typeMismatch) message = 'Please enter a valid ' + (field.type === 'email' ? 'email address.' : 'URL.');
      else if (field.validity.rangeUnderflow || field.validity.rangeOverflow) message = 'Please enter a value within the allowed range.';
      else if (!field.checkValidity()) message = 'Please check this field.';
      if (!message) return true;
      field.setAttribute('aria-invalid', 'true');
      const error = document.createElement('span');
      error.className = 'field-error';
      error.textContent = message;
      if (field.parentElement) field.parentElement.appendChild(error);
      return false;
    }

    document.querySelectorAll('form[data-validate]:not([data-form-type="workshop"])').forEach(function (form) {
      form.querySelectorAll('input, select, textarea').forEach(function (field) {
        field.addEventListener('input', function () {
          if (field.hasAttribute('aria-invalid')) validateField(field);
        });
        field.addEventListener('change', function () {
          if (field.hasAttribute('aria-invalid')) validateField(field);
        });
      });
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        const requiredFields = Array.from(form.querySelectorAll('[required]'));
        const valid = requiredFields.map(validateField).every(Boolean);
        if (!valid) {
          const firstInvalid = form.querySelector('[aria-invalid="true"]');
          if (firstInvalid) firstInvalid.focus();
          showToast('Please review the highlighted fields.');
          return;
        }
        const type = form.dataset.formType || 'form';
        if (type === 'submission') {
          const data = Object.fromEntries(new FormData(form).entries());
          try { localStorage.setItem('tfsfSubmissionDraft', JSON.stringify(data)); } catch (error) { /* Storage is optional. */ }
          showToast('Your initial submission has been saved in this browser. Connect a submission service before publishing the site.');
        } else if (type === 'newsletter') {
          showToast('Thank you. Your newsletter request has been recorded for this demo.');
          form.reset();
        } else if (type === 'contact') {
          showToast('Your message has been prepared successfully. Connect a form endpoint before publishing to deliver messages.');
          form.reset();
        }
      });
    });

    if (modal) {
      const modalClose = modal.querySelector('.site-modal-close');
      const modalForm = modal.querySelector('form[data-form-type="workshop"]');
      if (modalClose) modalClose.addEventListener('click', closeModal);
      modal.addEventListener('click', function (event) {
        if (event.target === modal) closeModal();
      });
      if (modalForm) {
        modalForm.querySelectorAll('input, select, textarea').forEach(function (field) {
          field.addEventListener('input', function () {
            if (field.hasAttribute('aria-invalid')) validateField(field);
          });
        });
        modalForm.addEventListener('submit', function (event) {
          event.preventDefault();
          const valid = Array.from(modalForm.querySelectorAll('[required]')).map(validateField).every(Boolean);
          if (!valid) {
            const firstInvalid = modalForm.querySelector('[aria-invalid="true"]');
            if (firstInvalid) firstInvalid.focus();
            return;
          }
          let registrations = [];
          try {
            registrations = JSON.parse(localStorage.getItem('tfsfWorkshopRegistrations') || '[]');
            if (!Array.isArray(registrations)) registrations = [];
          } catch (error) {
            registrations = [];
          }
          registrations.push(Object.fromEntries(new FormData(modalForm).entries()));
          try { localStorage.setItem('tfsfWorkshopRegistrations', JSON.stringify(registrations)); } catch (error) { /* Storage is optional. */ }
          showToast('Your workshop registration has been recorded in this browser.');
          modalForm.reset();
          closeModal();
        });
      }
    }

    document.querySelectorAll('.workshop-register').forEach(function (button) {
      button.addEventListener('click', function (event) {
        event.preventDefault();
        openModal(button.dataset.workshop, button);
      });
    });

    document.querySelectorAll('.resource-toggle').forEach(function (button) {
      button.addEventListener('click', function () {
        const details = button.nextElementSibling;
        if (!details) return;
        const open = details.hidden;
        details.hidden = !open;
        button.setAttribute('aria-expanded', String(open));
        button.textContent = open ? 'Hide Notes' : 'Read Notes';
      });
    });

    const glossarySearch = document.getElementById('glossary-search');
    if (glossarySearch) {
      const items = Array.from(document.querySelectorAll('.glossary-item'));
      const empty = document.querySelector('.glossary-empty');
      glossarySearch.addEventListener('input', function () {
        const query = glossarySearch.value.trim().toLowerCase();
        let shown = 0;
        items.forEach(function (item) {
          const match = item.textContent.toLowerCase().includes(query);
          item.hidden = !match;
          if (match) shown += 1;
        });
        if (empty) empty.hidden = shown !== 0;
      });
    }

    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-link[href], .nav-mobile a').forEach(function (link) {
      const href = (link.getAttribute('href') || '').split('#')[0];
      if (href === currentPage || ((currentPage === '' || currentPage === 'main.html') && href === 'index.html')) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'page');
      }
    });
    const programPages = ['program.html', 'selections.html', 'jury.html'];
    const participatePages = ['submit.html', 'workshops.html', 'resources.html'];
    const groups = document.querySelectorAll('.dropdown-toggle');
    if (programPages.includes(currentPage) && groups[0]) groups[0].classList.add('active');
    if (participatePages.includes(currentPage) && groups[1]) groups[1].classList.add('active');
  });
})();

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


/* ============================================================
   TFSF Pro Plus — Bootstrap Studio-oriented interaction layer
   Adds robust keyboard navigation, film saves,
   detail dialogs, print support, and integration hooks.
   ============================================================ */
(function () {
  'use strict';

  const ready = function (callback) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', callback, { once: true });
    else callback();
  };

  ready(function () {
    const root = document.documentElement;
    const body = document.body;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Mark the page as fully initialized. This enables graceful no-JS CSS fallbacks.
    root.classList.add('site-ready');

    // Avoid scroll-handler layout thrashing.
    let ticking = false;
    function requestScrollFrame() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        body.classList.toggle('has-scrolled', window.scrollY > 20);
        ticking = false;
      });
    }
    window.addEventListener('scroll', requestScrollFrame, { passive: true });
    requestScrollFrame();

    // Desktop dropdown keyboard navigation.
    document.querySelectorAll('.nav-desktop .dropdown').forEach(function (dropdown) {
      const toggle = dropdown.querySelector('.dropdown-toggle');
      const menu = dropdown.querySelector('.dropdown-menu');
      if (!toggle || !menu) return;
      const items = Array.from(menu.querySelectorAll('a[href], button:not([disabled])'));
      toggle.addEventListener('keydown', function (event) {
        if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        dropdown.classList.add('open');
        toggle.setAttribute('aria-expanded', 'true');
        const target = (event.key === 'ArrowUp' || event.key === 'End') ? items[items.length - 1] : items[0];
        target?.focus();
      });
      menu.addEventListener('keydown', function (event) {
        const index = items.indexOf(document.activeElement);
        if (index < 0) return;
        if (event.key === 'Escape') {
          event.preventDefault();
          dropdown.classList.remove('open');
          toggle.setAttribute('aria-expanded', 'false');
          toggle.focus();
          return;
        }
        if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        let next = index;
        if (event.key === 'ArrowDown') next = (index + 1) % items.length;
        if (event.key === 'ArrowUp') next = (index - 1 + items.length) % items.length;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = items.length - 1;
        items[next]?.focus();
      });
    });

    // Print just the schedule from the program page.
    document.querySelectorAll('[data-print-program]').forEach(function (button) {
      button.addEventListener('click', function () { window.print(); });
    });

    // Film save list and detail dialog.
    const saveKey = 'tfsfSavedFilms';
    const filmCards = Array.from(document.querySelectorAll('.film-card[data-film-id]'));
    let savedFilms = [];
    try {
      const value = JSON.parse(localStorage.getItem(saveKey) || '[]');
      savedFilms = Array.isArray(value) ? value : [];
    } catch (error) { savedFilms = []; }

    function persistSavedFilms() {
      try { localStorage.setItem(saveKey, JSON.stringify(savedFilms)); } catch (error) { /* Optional browser storage. */ }
    }
    function updateSaveButtons() {
      filmCards.forEach(function (card) {
        const id = card.dataset.filmId;
        const saved = savedFilms.includes(id);
        card.classList.toggle('is-saved', saved);
        const button = card.querySelector('[data-save-film]');
        if (button) {
          button.classList.toggle('active', saved);
          button.setAttribute('aria-pressed', String(saved));
          button.setAttribute('aria-label', (saved ? 'Remove ' : 'Save ') + (card.dataset.filmTitle || 'film'));
          const text = button.querySelector('.save-label');
          if (text) text.textContent = saved ? 'Saved' : 'Save';
        }
      });
      const savedCount = document.getElementById('saved-filter-count');
      if (savedCount) {
        savedCount.textContent = String(savedFilms.length);
        savedCount.setAttribute('aria-label', savedFilms.length + (savedFilms.length === 1 ? ' saved film' : ' saved films'));
      }
    }
    document.querySelectorAll('[data-save-film]').forEach(function (button) {
      button.addEventListener('click', function () {
        const card = button.closest('.film-card');
        if (!card) return;
        const id = card.dataset.filmId;
        if (savedFilms.includes(id)) savedFilms = savedFilms.filter(function (item) { return item !== id; });
        else savedFilms.push(id);
        persistSavedFilms();
        updateSaveButtons();
        document.dispatchEvent(new CustomEvent('tfsf:film-save-change', { detail: { ids: savedFilms.slice() } }));
      });
    });
    updateSaveButtons();

    const filmModal = document.getElementById('film-details-dialog');
    const filmModalClose = filmModal?.querySelector('.site-modal-close');
    let filmModalTrigger = null;
    function closeFilmModal() {
      if (!filmModal?.classList.contains('open')) return;
      filmModal.classList.remove('open');
      filmModal.setAttribute('aria-hidden', 'true');
      body.classList.remove('modal-open');
      filmModalTrigger?.focus();
    }
    function openFilmModal(card, trigger) {
      if (!filmModal || !card) return;
      filmModalTrigger = trigger;
      const set = function (selector, value) {
        const element = filmModal.querySelector(selector);
        if (element) element.textContent = value || '';
      };
      set('[data-film-modal-title]', card.dataset.filmTitle);
      set('[data-film-modal-director]', card.dataset.filmDirector);
      set('[data-film-modal-description]', card.dataset.filmDescription);
      set('[data-film-modal-meta]', [card.dataset.filmCountry, card.dataset.filmGenre, card.dataset.filmRuntime].filter(Boolean).join(' · '));
      const image = filmModal.querySelector('[data-film-modal-image]');
      const source = card.querySelector('img');
      if (image && source) {
        image.src = source.currentSrc || source.src;
        image.alt = source.alt;
      }
      filmModal.classList.add('open');
      filmModal.setAttribute('aria-hidden', 'false');
      body.classList.add('modal-open');
      filmModalClose?.focus();
    }
    document.querySelectorAll('[data-film-details]').forEach(function (button) {
      button.addEventListener('click', function () { openFilmModal(button.closest('.film-card'), button); });
    });
    filmModalClose?.addEventListener('click', closeFilmModal);
    filmModal?.addEventListener('click', function (event) { if (event.target === filmModal) closeFilmModal(); });
    document.addEventListener('keydown', function (event) { if (event.key === 'Escape') closeFilmModal(); });

    // Let implementers attach a real form endpoint without rewriting interface logic.
    document.querySelectorAll('form[data-validate]').forEach(function (form) {
      form.addEventListener('submit', function () {
        if (!form.checkValidity()) return;
        document.dispatchEvent(new CustomEvent('tfsf:valid-form-submit', {
          detail: { type: form.dataset.formType || 'form', form: form, data: Object.fromEntries(new FormData(form).entries()) }
        }));
      });
    });

    // Copy contact details with accessible status feedback.
    document.querySelectorAll('[data-copy-value]').forEach(function (button) {
      button.addEventListener('click', async function () {
        const value = button.dataset.copyValue || '';
        const original = button.textContent;
        try {
          await navigator.clipboard.writeText(value);
          button.textContent = 'Copied';
        } catch (error) {
          const temporary = document.createElement('textarea');
          temporary.value = value;
          temporary.setAttribute('readonly', '');
          temporary.className = 'sr-only';
          document.body.appendChild(temporary);
          temporary.select();
          document.execCommand('copy');
          temporary.remove();
          button.textContent = 'Copied';
        }
        window.setTimeout(function () { button.textContent = original; }, 1800);
      });
    });

    // Hash links opened from another page receive temporary focus/highlight.
    if (window.location.hash) {
      window.setTimeout(function () {
        let target = null;
        try { target = document.querySelector(window.location.hash); } catch (error) { return; }
        if (!target) return;
        target.classList.add('anchor-highlight');
        window.setTimeout(function () { target.classList.remove('anchor-highlight'); }, reduceMotion ? 0 : 1800);
      }, 300);
    }
  });
})();
