/**
 * FLORA CAFÉ / TEFITI — SCRIPTS
 * Implements mobile navigation, sticky header, menu filtering and smooth scrolling.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Telegram's native web view exposes its browser bridge before page scripts run.
  const telegramBrowser = typeof window.TelegramWebviewProxy?.postEvent === 'function';
  const useContainedScroll = telegramBrowser || new URLSearchParams(location.search).get('view') === 'telegram';
  if (useContainedScroll) document.documentElement.classList.add('contained-scroll');

  initMobileNav();
  if (!useContainedScroll) initHeaderScroll();
  initMenuFilters();
  initSmoothScroll(useContainedScroll ? document.body : window);
});

/* --------------------------------------------------------------------------
   1. Sticky Header Scroll Effect
   -------------------------------------------------------------------------- */
function initHeaderScroll() {
  const header = document.querySelector('.site-header');
  if (!header) return;
  const topBar = document.querySelector('.top-bar');
  const mobileHeader = window.matchMedia('(max-width: 840px)');

  const updateHeader = () => {
    const safeTop = Number.parseFloat(getComputedStyle(header).getPropertyValue('--header-safe-top')) || 0;
    header.classList.toggle('stuck', mobileHeader.matches && topBar?.getBoundingClientRect().bottom <= safeTop);
    if (window.scrollY > 30) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });
  window.addEventListener('resize', updateHeader);
}

/* --------------------------------------------------------------------------
   2. Mobile Navigation Menu Toggle
   -------------------------------------------------------------------------- */
function initMobileNav() {
  const toggleBtn = document.querySelector('.mobile-toggle');
  const navMenu = document.querySelector('.nav-menu');
  if (!toggleBtn || !navMenu) return;

  function setMenuOpen(isOpen) {
    navMenu.classList.toggle('open', isOpen);
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
  }

  toggleBtn.addEventListener('click', event => {
    const isOpen = !navMenu.classList.contains('open');
    setMenuOpen(isOpen);
    if (isOpen && event.detail === 0) navMenu.querySelector('.nav-link')?.focus();
  });

  // Close menu on link click
  navMenu.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  toggleBtn.closest('.site-header').addEventListener('keydown', event => {
    if (event.key === 'Escape' && navMenu.classList.contains('open')) {
      setMenuOpen(false);
      toggleBtn.focus();
    }
  });
}

/* --------------------------------------------------------------------------
   3. Menu Category Filter Tabs
   -------------------------------------------------------------------------- */
function initMenuFilters() {
  const filterPills = document.querySelectorAll('.category-pill');
  const menuCategories = document.querySelectorAll('.menu-category-block');

  filterPills.forEach(pill => {
    pill.addEventListener('click', () => {
      filterPills.forEach(p => {
        const isActive = p === pill;
        p.classList.toggle('active', isActive);
        p.setAttribute('aria-pressed', String(isActive));
      });

      const targetCategory = pill.dataset.filter;

      menuCategories.forEach(cat => {
        if (targetCategory === 'all' || cat.dataset.category === targetCategory) {
          cat.style.display = 'flex';
        } else {
          cat.style.display = 'none';
        }
      });
    });
  });
}

/* --------------------------------------------------------------------------
   4. Smooth Navigation & Active Anchor Tracking
   -------------------------------------------------------------------------- */
function initSmoothScroll(scrollContainer) {
  const navLinks = document.querySelectorAll('.nav-link[href^="#"]');
  const sections = document.querySelectorAll('section[id]');

  scrollContainer.addEventListener('scroll', () => {
    let currentId = '';
    const scrollPos = (scrollContainer === window ? window.scrollY : scrollContainer.scrollTop) + 120;

    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      if (scrollPos >= top && scrollPos < top + height) {
        currentId = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentId}`) {
        link.classList.add('active');
      }
    });
  }, { passive: true });
}
