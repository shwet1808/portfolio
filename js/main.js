document.addEventListener('DOMContentLoaded', () => {

  // theme: default dark, saved in localStorage
  const root = document.documentElement;
  const themeToggle = document.getElementById('theme-toggle');
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const THEME_KEY = 'theme';
  const THEME_COLORS = { dark: '#0b0e11', light: '#fafaf9' };

  function applyTheme(theme) {
    const next = theme === 'light' ? 'light' : 'dark';
    root.dataset.theme = next;
    if (themeMeta) themeMeta.setAttribute('content', THEME_COLORS[next]);
    if (themeToggle) {
      const target = next === 'dark' ? 'light' : 'dark';
      const label = `Switch to ${target} theme`;
      themeToggle.setAttribute('aria-label', label);
      themeToggle.setAttribute('title', label);
    }
  }

  function getStoredTheme() {
    try {
      return localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  }

  applyTheme(root.dataset.theme || getStoredTheme());

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = root.dataset.theme === 'light' ? 'dark' : 'light';
      applyTheme(next);
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {}
    });
  }

  // lucide icons
  if (window.lucide) lucide.createIcons();

  // footer year
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // reveal on scroll
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealEls = document.querySelectorAll('.reveal');

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(el => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(el => revealObserver.observe(el));
  }

  // scroll-spy nav
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('main section[id]');
  if ('IntersectionObserver' in window && sections.length) {
    const navObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const activeLink = document.querySelector(`.nav-link[data-tab="${entry.target.id}"]`);
        if (!activeLink) return;
        navLinks.forEach(link => link.classList.remove('active-nav'));
        activeLink.classList.add('active-nav');
      });
    }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });
    sections.forEach(section => navObserver.observe(section));
  }

  // mobile menu
  const trigger = document.getElementById('mobile-menu-trigger');
  const dropdown = document.getElementById('mobile-dropdown');

  function setMenuState(open) {
    if (!trigger || !dropdown) return;
    dropdown.classList.toggle('active', open);
    trigger.setAttribute('aria-expanded', String(open));
    const icon = trigger.querySelector('[data-lucide]');
    if (icon) {
      icon.setAttribute('data-lucide', open ? 'x' : 'menu');
      if (window.lucide) lucide.createIcons();
    }
  }

  if (trigger && dropdown) {
    trigger.addEventListener('click', () => {
      setMenuState(!dropdown.classList.contains('active'));
    });

    document.querySelectorAll('.mobile-nav-link').forEach(link => {
      link.addEventListener('click', () => setMenuState(false));
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && dropdown.classList.contains('active')) setMenuState(false);
    });

    document.addEventListener('click', e => {
      if (!dropdown.classList.contains('active')) return;
      if (dropdown.contains(e.target) || trigger.contains(e.target)) return;
      setMenuState(false);
    });

    window.addEventListener('resize', () => {
      // close at desktop breakpoint (matches CSS)
      if (window.innerWidth >= 880 && dropdown.classList.contains('active')) setMenuState(false);
    });
  }

  // contact form
  const form = document.getElementById('contact-form');
  const status = document.getElementById('form-status');
  if (form) {
    const showStatus = (message, state) => {
      if (!status) return;
      status.hidden = false;
      status.textContent = message;
      status.dataset.state = state;
    };

    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (form.action.includes('YOUR_FORM_ID')) {
        showStatus('Form not configured yet. Email me directly.', 'error');
        return;
      }
      const btn = form.querySelector('button[type="submit"]');
      const original = btn.innerHTML;
      btn.disabled = true;
      btn.textContent = 'Sending…';
      try {
        const res = await fetch(form.action, {
          method: 'POST',
          body: new FormData(form),
          headers: { Accept: 'application/json' }
        });
        if (res.ok) {
          showStatus('Message sent!', 'success');
          form.reset();
        } else {
          showStatus('Something went wrong. Email me directly.', 'error');
        }
      } catch {
        showStatus('Network error. Email me directly.', 'error');
      } finally {
        btn.disabled = false;
        btn.innerHTML = original;
        if (window.lucide) lucide.createIcons();
      }
    });
  }

  // AI chat
  if (typeof window.initAIChat === 'function') window.initAIChat();
});
