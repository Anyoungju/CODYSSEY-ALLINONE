'use strict';

const state = { theme: 'light', menuOpen: false, projects: [], api: 'loading', filter: '전체' };
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const themeButton = $('#theme-toggle');

const renderTheme = () => {
  document.documentElement.dataset.theme = state.theme;
  themeButton.setAttribute('aria-pressed', String(state.theme === 'dark'));
  themeButton.setAttribute('aria-label', state.theme === 'dark' ? '라이트 모드 켜기' : '다크 모드 켜기');
};
try {
  const savedTheme = localStorage.getItem('youngju-theme');
  state.theme = ['dark', 'light'].includes(savedTheme) ? savedTheme
    : window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
} catch { /* Storage may be unavailable in a privacy-restricted browser. */ }
renderTheme();
themeButton.addEventListener('click', () => {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  renderTheme();
  try { localStorage.setItem('youngju-theme', state.theme); } catch { /* Keep the current theme usable. */ }
});

const renderMenu = () => {
  $('#nav-links').classList.toggle('active', state.menuOpen);
  $('#menu-toggle').setAttribute('aria-expanded', String(state.menuOpen));
  $('#menu-toggle').setAttribute('aria-label', state.menuOpen ? '메뉴 닫기' : '메뉴 열기');
  $('#menu-toggle').textContent = state.menuOpen ? '×' : '☰';
};
$('#menu-toggle').addEventListener('click', () => {
  state.menuOpen = !state.menuOpen;
  renderMenu();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && state.menuOpen) {
    state.menuOpen = false;
    renderMenu();
    $('#menu-toggle').focus();
  }
});
window.matchMedia('(min-width: 768px)').addEventListener('change', () => {
  state.menuOpen = false;
  renderMenu();
});
$$('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    event.preventDefault();
    state.menuOpen = false;
    renderMenu();
    target.scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    history.replaceState(null, '', link.getAttribute('href'));
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });
});
const renderScroll = () => {
  $('#header').classList.toggle('scrolled', window.scrollY >= 60);
  $('#back-top').hidden = window.scrollY < 300;
};
window.addEventListener('scroll', renderScroll, { passive: true });
renderScroll();
$('#back-top').addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  $('.logo').focus({ preventScroll: true });
});
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(({ isIntersecting, target }) => {
      if (isIntersecting) {
        target.classList.add('visible');
        observer.unobserve(target);
      }
    });
  }, { threshold: 0.2 });
  $$('.reveal').forEach((element) => observer.observe(element));
  document.documentElement.classList.add('js');
}

// Remote strings are escaped before becoming HTML; only validated GitHub links are used.
const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character]);
const safeRepoURL = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname === 'github.com' ? url.href : 'https://github.com/Anyoungju';
  } catch { return 'https://github.com/Anyoungju'; }
};
const renderProjects = () => {
  const list = $('#project-list');
  list.setAttribute('aria-busy', String(state.api === 'loading'));
  $('#retry-projects').hidden = state.api !== 'error';
  $('#retry-projects').disabled = state.api === 'loading';
  if (state.api !== 'success') {
    list.innerHTML = '';
    $('#project-filters').innerHTML = '';
    $('#project-status').textContent = state.api === 'error'
      ? '프로젝트를 불러올 수 없습니다. 네트워크 또는 GitHub 요청 한도를 확인한 후 다시 시도해 주세요.'
      : '프로젝트 로딩 중...';
    return;
  }
  const projects = state.projects.filter(({ language }) => state.filter === '전체' || (language || '기타') === state.filter);
  $('#project-status').textContent = projects.length ? '' : '표시할 프로젝트가 없습니다.';
  const languages = ['전체', ...new Set(state.projects.map(({ language }) => language || '기타'))];
  $('#project-filters').innerHTML = languages.map((language) =>
    `<button class="filter-button" type="button" data-language="${escapeHTML(language)}" aria-pressed="${state.filter === language}">${escapeHTML(language)}</button>`
  ).join('');
  list.innerHTML = projects.map(({ name, description, html_url, language, stargazers_count }) => `
    <article class="project-card"><a href="${escapeHTML(safeRepoURL(html_url))}" target="_blank" rel="noopener noreferrer">
    <span class="repo-icon" aria-hidden="true">↗</span><h3>${escapeHTML(name)}</h3>
    <p>${escapeHTML(description || '배움과 실험을 담은 GitHub 프로젝트입니다.')}</p>
    <div class="project-meta"><span>${escapeHTML(language || '기타')}</span><span aria-label="별 ${Number(stargazers_count) || 0}개">☆ ${Number(stargazers_count) || 0}</span></div></a></article>`
  ).join('');
};
const loadProjects = async () => {
  if (state.api === 'loading' && $('#project-list').dataset.requesting) return;
  state.api = 'loading';
  $('#project-list').dataset.requesting = 'true';
  renderProjects();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch('https://api.github.com/users/Anyoungju/repos?sort=updated&per_page=100', {
      signal: controller.signal, headers: { Accept: 'application/vnd.github+json' }
    });
    if (!response.ok) throw new Error(`GitHub HTTP ${response.status}`);
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error('Invalid repository response');
    state.projects = data.filter(({ fork, archived }) => !fork && !archived);
    state.filter = '전체';
    state.api = 'success';
  } catch {
    state.api = 'error';
    state.projects = [];
  } finally {
    clearTimeout(timeout);
    delete $('#project-list').dataset.requesting;
    renderProjects();
  }
};
$('#retry-projects').addEventListener('click', loadProjects);
$('#project-filters').addEventListener('click', (event) => {
  const button = event.target.closest('button[data-language]');
  if (!button) return;
  state.filter = button.dataset.language;
  renderProjects();
  [...$('#project-filters').children].find((item) => item.dataset.language === state.filter)?.focus();
});
loadProjects();

const formState = { errors: {}, submitted: false };
const validateField = (field) => {
  const value = field.value.trim();
  if (!value) return { name: '이름을 입력해 주세요.', email: '이메일을 입력해 주세요.', message: '메시지를 입력해 주세요.' }[field.name];
  if (field.name === 'email' && (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || field.validity.typeMismatch)) return '올바른 이메일 주소를 입력해 주세요.';
  return '';
};
const renderForm = () => {
  ['name', 'email', 'message'].forEach((name) => {
    $(`#${name}-error`).textContent = formState.errors[name] || '';
    $(`#${name}`).setAttribute('aria-invalid', String(Boolean(formState.errors[name])));
  });
  $('#form-status').textContent = formState.submitted ? '입력 확인이 완료되었습니다! 데모 폼이므로 메시지는 전송되지 않았습니다.' : '';
};
$$('#contact-form input, #contact-form textarea').forEach((field) => {
  field.addEventListener('input', () => {
    formState.errors[field.name] = validateField(field);
    formState.submitted = false;
    renderForm();
  });
});
$('#contact-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const fields = $$('#contact-form input, #contact-form textarea');
  fields.forEach((field) => { formState.errors[field.name] = validateField(field); });
  formState.submitted = !Object.values(formState.errors).some(Boolean);
  renderForm();
  if (!formState.submitted) fields.find((field) => formState.errors[field.name]).focus();
});
