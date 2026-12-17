/**
 * Roadora landing page interactions
 * - Scroll reveal animations
 * - Sticky nav behavior
 * - Mobile menu
 * - Scroll/mouse parallax
 * - Phone mockup tilt
 */
(() => {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Nav ---------- */
  const nav = document.getElementById('nav');
  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('navMenu');

  function onScrollNav() {
    if (!nav) return;
    nav.classList.toggle('scrolled', window.scrollY > 10);
  }
  window.addEventListener('scroll', onScrollNav, { passive: true });
  onScrollNav();

  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      const open = menu.classList.toggle('open');
      toggle.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
    });
    menu.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        menu.classList.remove('open');
        toggle.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
    document.addEventListener('click', (e) => {
      if (!nav.contains(e.target) && menu.classList.contains('open')) {
        menu.classList.remove('open');
        toggle.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- Reveal on scroll ---------- */
  const revealItems = Array.from(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealItems.forEach((el) => {
      const parent = el.parentElement;
      if (parent) {
        const siblings = Array.from(parent.children).filter((c) => c.classList.contains('reveal'));
        const idx = siblings.indexOf(el);
        if (idx > 0) el.style.transitionDelay = Math.min(idx * 0.08, 0.4) + 's';
      }
      io.observe(el);
    });
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- Parallax ---------- */
  const parallaxEls = Array.from(document.querySelectorAll('[data-parallax]'));
  let mouseX = 0, mouseY = 0, targetMouseX = 0, targetMouseY = 0;

  window.addEventListener('pointermove', (e) => {
    targetMouseX = (e.clientX / window.innerWidth - 0.5);
    targetMouseY = (e.clientY / window.innerHeight - 0.5);
  }, { passive: true });

  function applyParallax() {
    mouseX += (targetMouseX - mouseX) * 0.06;
    mouseY += (targetMouseY - mouseY) * 0.06;
    parallaxEls.forEach((el) => {
      const speed = parseFloat(el.dataset.parallax || '0.05');
      const rect = el.getBoundingClientRect();
      const centerY = rect.top + rect.height / 2 - window.innerHeight / 2;
      const y = -centerY * speed * 0.15 + mouseY * speed * 40;
      const x = mouseX * speed * 40;
      el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
    });
  }

  /* ---------- Device tilt ---------- */
  const device = document.getElementById('deviceTilt');
  const deviceStage = device ? device.closest('.showcase__stage') : null;
  function applyTilt() {
    if (!device) return;
    const baseX = 4;
    const baseY = -6;
    const rx = baseX + (-mouseY * 6);
    const ry = baseY + (mouseX * 8);
    device.style.transform = `perspective(1000px) rotateY(${ry.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg)`;
  }
  if (deviceStage) {
    deviceStage.addEventListener('pointerleave', () => {
      targetMouseX = 0; targetMouseY = 0;
    });
  }

  /* ---------- Hero car subtle mouse tilt ---------- */
  const heroCar = document.getElementById('heroCar');
  function applyCarTilt() {
    if (!heroCar) return;
    const r = heroCar.getBoundingClientRect();
    const mid = r.top + r.height / 2 - window.innerHeight / 2;
    const scrollInfluence = Math.max(-1, Math.min(1, mid / (window.innerHeight / 2)));
    const ry = mouseX * 5;
    const rx = -mouseY * 2 - scrollInfluence * 2;
    // Compose with parallax translate (parallax already sets transform on this element)
    // So we store tilt separately via CSS variable-like approach by using a wrapper? 
    // Easier: apply tilt on the float wrapper's child via a separate property.
    heroCar.style.rotate = `${ry.toFixed(2)}deg`;
    heroCar.style.translate = `0px ${(-scrollInfluence * 6).toFixed(2)}px`;
  }

  function frame() {
    applyParallax();
    applyTilt();
    applyCarTilt();
    requestAnimationFrame(frame);
  }

  if (prefersReduced) {
    // Apply once for layout stability, no continuous animation.
    applyParallax();
    applyTilt();
    return;
  }

  requestAnimationFrame(frame);
})();
