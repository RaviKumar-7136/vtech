/* ==========================================================================
   Smart Vtek — Interactive Navigation, Motion & Form Logic
   ========================================================================== */

(function () {
  'use strict';

  /* 1. Sticky Header Elevation, Reading Progress Bar & Back-to-Top */
  const header = document.querySelector('.site-header');
  let progressBar = null;
  if (header) {
    progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress';
    progressBar.setAttribute('aria-hidden', 'true');
    header.appendChild(progressBar);
  }

  const backToTop = document.createElement('button');
  backToTop.type = 'button';
  backToTop.className = 'back-to-top';
  backToTop.setAttribute('aria-label', 'Back to top');
  backToTop.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>';
  document.body.appendChild(backToTop);

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  const onScroll = () => {
    const scrollY = window.scrollY;
    if (header) {
      header.classList.toggle('is-scrolled', scrollY > 12);
    }
    if (progressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (scrollY / docHeight) * 100) : 0;
      progressBar.style.width = `${pct}%`;
    }
    backToTop.classList.toggle('is-visible', scrollY > 420);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* One-click copy helper (e.g. contact email) */
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy');
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        const orig = btn.textContent;
        btn.classList.add('is-copied');
        btn.textContent = 'Copied!';
        setTimeout(() => {
          btn.classList.remove('is-copied');
          btn.textContent = orig;
        }, 1800);
      } catch (_) {
        // Clipboard unavailable in insecure context
      }
    });
  });

  /* 2. Desktop Services Mega-Dropdown */
  const dropdown = document.querySelector('.nav-dropdown');
  if (dropdown) {
    const trigger = dropdown.querySelector('.nav-dropdown__trigger');
    let closeTimer = null;

    const openDropdown = () => {
      clearTimeout(closeTimer);
      dropdown.classList.add('is-open');
      if (trigger) trigger.setAttribute('aria-expanded', 'true');
    };

    const closeDropdown = (delay = 0) => {
      clearTimeout(closeTimer);
      if (delay > 0) {
        closeTimer = setTimeout(() => {
          dropdown.classList.remove('is-open');
          if (trigger) trigger.setAttribute('aria-expanded', 'false');
        }, delay);
      } else {
        dropdown.classList.remove('is-open');
        if (trigger) trigger.setAttribute('aria-expanded', 'false');
      }
    };

    dropdown.addEventListener('mouseenter', openDropdown);
    dropdown.addEventListener('mouseleave', () => closeDropdown(140));

    if (trigger) {
      trigger.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey) return;
        const isOpen = dropdown.classList.contains('is-open');
        if (!isOpen) {
          e.preventDefault();
          openDropdown();
        }
      });
    }

    document.addEventListener('click', (e) => {
      if (!dropdown.contains(e.target)) closeDropdown();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeDropdown();
    });
  }

  /* 3. Mobile Navigation Drawer & Services Accordion */
  const mobileToggle = document.querySelector('.mobile-toggle');
  const mobileDrawer = document.querySelector('.mobile-drawer');
  const mobileServicesBtn = document.querySelector('[data-mobile-services]');
  const mobileSubnav = document.querySelector('.mobile-subnav');

  if (mobileToggle && mobileDrawer) {
    const menuIcon = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
    const closeIcon = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>';

    const toggleDrawer = (forceClose = false) => {
      const willOpen = forceClose ? false : !mobileDrawer.classList.contains('is-open');
      mobileDrawer.classList.toggle('is-open', willOpen);
      mobileToggle.classList.toggle('is-open', willOpen);
      mobileToggle.setAttribute('aria-expanded', String(willOpen));
      mobileToggle.innerHTML = willOpen ? closeIcon : menuIcon;
      document.body.style.overflow = willOpen ? 'hidden' : '';
    };

    mobileToggle.addEventListener('click', () => toggleDrawer());

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => toggleDrawer(true));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
        toggleDrawer(true);
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 860 && mobileDrawer.classList.contains('is-open')) {
        toggleDrawer(true);
      }
    });
  }

  if (mobileServicesBtn && mobileSubnav) {
    mobileServicesBtn.addEventListener('click', () => {
      const isOpen = mobileSubnav.classList.toggle('is-open');
      mobileServicesBtn.setAttribute('aria-expanded', String(isOpen));
      const chev = mobileServicesBtn.querySelector('svg');
      if (chev) chev.style.transform = isOpen ? 'rotate(180deg)' : '';
    });
  }

  /* 4. Subtle Scroll-Reveal Observer */
  const reveals = document.querySelectorAll('.reveal');
  if (reveals.length > 0 && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
    );
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  /* 5. Contact Form Query Pre-Selection & Submission Handling */
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    const serviceSelect = document.getElementById('service');
    const params = new URLSearchParams(window.location.search);
    const requestedService = params.get('service');
    if (requestedService && serviceSelect) {
      const match = Array.from(serviceSelect.options).find(
        (opt) => opt.value === requestedService
      );
      if (match) serviceSelect.value = requestedService;
    }

    const feedback = document.getElementById('formFeedback');
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (document.getElementById('fullName')?.value || '').trim();
      const email = (document.getElementById('email')?.value || '').trim();
      const message = (document.getElementById('message')?.value || '').trim();

      if (!name || !email || !message) {
        if (feedback) {
          feedback.className = 'form-feedback is-error';
          feedback.textContent = 'Please complete your name, work email, and project details before submitting.';
        }
        return;
      }

      if (feedback) {
        feedback.className = 'form-feedback is-success';
        feedback.textContent = `Thank you, ${name}. Your enquiry has been received — the Smart Vtek team will respond to ${email} shortly.`;
      }
      contactForm.reset();
    });
  }

  /* 6. Dynamic Copyright Year */
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
