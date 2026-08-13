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

    function setMobileMenu(open) {
      if (!menuToggle || !navMobile) return;
      menuToggle.classList.toggle('active', open);
      navMobile.classList.toggle('active', open);
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      navMobile.setAttribute('aria-hidden', String(!open));
      document.body.classList.toggle('menu-open', open);
      if (open) {
        lastFocusedElement = document.activeElement;
        const firstLink = navMobile.querySelector('a');
        if (firstLink) window.setTimeout(function () { firstLink.focus(); }, 80);
      } else if (lastFocusedElement && document.contains(lastFocusedElement)) {
        lastFocusedElement.focus();
      }
    }

    if (menuToggle && navMobile) {
      menuToggle.addEventListener('click', function () {
        setMobileMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
      });
      navMobile.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', function () { setMobileMenu(false); });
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
        const offset = header ? header.offsetHeight : 0;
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
