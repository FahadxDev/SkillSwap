/**
 * SkillSwap front-end behaviour (vanilla JavaScript, no dependencies).
 * Sections: mobile menu, search and filters, form validation, LocalStorage.
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'skillswap.submissions';
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => Array.from(document.querySelectorAll(selector));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Mobile menu ---------- */
  const menuToggle = $('.menu-toggle');
  const primaryNav = $('#primary-nav');

  function setMenu(isOpen) {
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    primaryNav.classList.toggle('is-open', isOpen);
  }
  const isMenuOpen = () => menuToggle.getAttribute('aria-expanded') === 'true';

  menuToggle.addEventListener('click', () => setMenu(!isMenuOpen()));
  primaryNav.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenu(false);
  });
  document.addEventListener('click', (event) => {
    if (isMenuOpen() && !event.target.closest('.site-header')) setMenu(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isMenuOpen()) {
      setMenu(false);
      menuToggle.focus();
    }
  });
  window.matchMedia('(min-width: 821px)').addEventListener('change', () => setMenu(false));

  /* ---------- Search and category filters ---------- */
  const searchInput = $('#skillSearch');
  const filterButtons = $$('[data-filter]');
  const resultCount = $('#resultCount');
  const emptyState = $('#emptyState');
  const clearButton = $('#clearFilters');
  let activeCategory = 'All';

  // Build each card's searchable text once: name + description + category.
  const skillCards = $$('.skill-card').map((element) => ({
    element,
    name: element.dataset.name,
    category: element.dataset.category,
    text: [element.dataset.name, element.querySelector('p').textContent, element.dataset.category]
      .join(' ').toLowerCase()
  }));

  function applyFilters() {
    // Every typed word must appear somewhere in the card's text.
    const words = searchInput.value.toLowerCase().split(/\s+/).filter(Boolean);
    let visibleCount = 0;

    skillCards.forEach((card) => {
      const matchesCategory = activeCategory === 'All' || card.category === activeCategory;
      const matchesSearch = words.every((word) => card.text.includes(word));
      card.element.hidden = !(matchesCategory && matchesSearch);
      if (!card.element.hidden) visibleCount += 1;
    });

    resultCount.textContent = `${visibleCount} ${visibleCount === 1 ? 'skill' : 'skills'} found`;
    emptyState.hidden = visibleCount > 0;
    clearButton.disabled = activeCategory === 'All' && searchInput.value === '';
  }

  function setCategory(category) {
    activeCategory = category;
    filterButtons.forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.filter === category));
    });
    applyFilters();
  }

  function clearFilters() {
    searchInput.value = '';
    setCategory('All');
    searchInput.focus();
  }

  searchInput.addEventListener('input', applyFilters);
  filterButtons.forEach((button) => button.addEventListener('click', () => setCategory(button.dataset.filter)));
  clearButton.addEventListener('click', clearFilters);
  $('#emptyClear').addEventListener('click', clearFilters);
  applyFilters(); // Covers values the browser restores after navigating back.

  /* ---------- Form ---------- */
  const form = $('#swapForm');
  const fields = { fullName: $('#fullName'), teachSkill: $('#teachSkill'), learnSkill: $('#learnSkill') };
  const formAlert = $('#formAlert');
  const successMessage = $('#successMessage');

  function goToForm(fieldToFocus) {
    $('#join').scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth' });
    fieldToFocus.focus({ preventScroll: true });
  }

  /** Returns an error message for a field, or an empty string if it is valid. */
  function getError(key) {
    const value = fields[key].value.trim();
    if (key === 'fullName') {
      if (!value) return 'Enter your full name.';
      if (value.length < 2 || !/\p{L}/u.test(value)) return 'Enter a name with at least 2 characters, including a letter.';
      return '';
    }
    if (!value) return key === 'teachSkill' ? 'Choose a skill you can teach.' : 'Choose a skill you want to learn.';
    if (key === 'learnSkill' && value === fields.teachSkill.value) {
      return 'Choose a different skill. You can’t teach and learn the same one.';
    }
    return '';
  }

  function validateField(key) {
    const message = getError(key);
    $(`#${key}-error`).textContent = message;
    fields[key].setAttribute('aria-invalid', String(Boolean(message)));
    return !message;
  }

  Object.keys(fields).forEach((key) => {
    fields[key].addEventListener(key === 'fullName' ? 'input' : 'change', () => {
      successMessage.hidden = true;
      formAlert.hidden = true;
      // Re-check only fields already showing an error, so typing is not interrupted.
      if (fields[key].getAttribute('aria-invalid') === 'true') validateField(key);
      // The "same skill" rule depends on both dropdowns.
      if (key !== 'fullName' && fields.teachSkill.value && fields.learnSkill.value) validateField('learnSkill');
    });
  });

  // "Learn This Skill" buttons fill the form and take the visitor there.
  $$('.learn-button').forEach((button) => {
    button.addEventListener('click', () => {
      fields.learnSkill.value = button.closest('.skill-card').dataset.name;
      successMessage.hidden = true;
      const clash = fields.learnSkill.value === fields.teachSkill.value;
      if (clash || fields.learnSkill.getAttribute('aria-invalid') === 'true') validateField('learnSkill');

      let next = fields.learnSkill;
      if (!fields.fullName.value.trim()) next = fields.fullName;
      else if (!fields.teachSkill.value) next = fields.teachSkill;
      goToForm(next);
    });
  });

  $$('[data-focus]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      history.pushState(null, '', link.getAttribute('href'));
      goToForm(fields[link.dataset.focus]);
    });
  });

  /* ---------- LocalStorage ---------- */

  /** Reads saved requests. Damaged or blocked storage yields an empty list. */
  function loadSubmissions() {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (!Array.isArray(data)) return [];
      return data.filter((item) => item && item.id && item.fullName && item.teachSkill && item.learnSkill);
    } catch (error) {
      return [];
    }
  }

  /** Returns false if the browser refuses to store data (blocked or full). */
  function storeSubmissions(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      return true;
    } catch (error) {
      return false;
    }
  }

  function createId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID(); // HTTPS and localhost
    return `ss-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }

  function renderSaved() {
    const list = loadSubmissions();
    $('#savedSection').hidden = list.length === 0;
    const items = list.slice().reverse().map((entry) => {
      const item = document.createElement('li');
      const info = document.createElement('div');
      const title = document.createElement('strong');
      const detail = document.createElement('small');
      const remove = document.createElement('button');

      // textContent keeps user input as plain text (no HTML injection).
      title.textContent = entry.fullName;
      const date = new Date(entry.createdAt);
      const when = Number.isNaN(date.getTime()) ? '' : `, saved ${date.toLocaleString()}`;
      detail.textContent = `Teaches ${entry.teachSkill}, wants to learn ${entry.learnSkill}${when}`;

      remove.type = 'button';
      remove.className = 'remove-button';
      remove.setAttribute('aria-label', `Remove request from ${entry.fullName}`);
      remove.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-trash-2"/></svg>';
      remove.addEventListener('click', () => {
        if (!storeSubmissions(loadSubmissions().filter((saved) => saved.id !== entry.id))) return;
        successMessage.hidden = true;
        renderSaved();
        fields.fullName.focus({ preventScroll: true });
      });

      info.append(title, detail);
      item.append(info, remove);
      return item;
    });
    $('#savedList').replaceChildren(...items);
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    successMessage.hidden = true;
    formAlert.hidden = true;

    const invalid = Object.keys(fields).filter((key) => !validateField(key));
    if (invalid.length) {
      fields[invalid[0]].focus();
      return;
    }

    const submission = {
      id: createId(),
      fullName: fields.fullName.value.trim().replace(/\s+/g, ' '),
      teachSkill: fields.teachSkill.value,
      learnSkill: fields.learnSkill.value,
      createdAt: new Date().toISOString()
    };

    if (!storeSubmissions([...loadSubmissions(), submission])) {
      formAlert.textContent = 'Your request was not saved. Your browser is blocking or out of storage. Allow site data, then try again.';
      formAlert.hidden = false;
      return;
    }

    form.reset();
    Object.values(fields).forEach((field) => field.removeAttribute('aria-invalid'));
    successMessage.hidden = false;
    $('#successText').textContent = `Welcome to SkillSwap, ${submission.fullName}! Your skill exchange request has been saved successfully.`;
    $('#successDetail').textContent = `You can teach ${submission.teachSkill} and want to learn ${submission.learnSkill}. Saved in this browser only.`;
    renderSaved();
    successMessage.focus();
  });

  form.querySelector('[type="submit"]').disabled = false;
  window.addEventListener('storage', renderSaved); // Keep other open tabs in step.
  renderSaved();
  $('#currentYear').textContent = new Date().getFullYear();
})();
