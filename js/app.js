/**
 * LevelUpX - World-Class Luxury 3D Experience Engine
 * Pure Vanilla JavaScript & HTML5 3D Matrix Canvas
 */

(() => {
  // DOM References
  const header = document.querySelector('.header');
  const menuBtn = document.querySelector('.menu');
  const nav = document.querySelector('.navlinks');
  const cursor = document.querySelector('.cursor');
  const ring = document.querySelector('.cursor-ring');
  const canvas = document.querySelector('#hero3d');
  const hasFinePointer = matchMedia('(pointer:fine)').matches;
  const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const updateHeader = () => {
    if (header) {
      header.classList.toggle('scrolled', window.scrollY > 20);
    }
  };
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  // Hash anchor smooth scroll
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId && targetId !== '#') {
        const el = document.querySelector(targetId);
        if (el) {
          e.preventDefault();
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }
    });
  });

  const scrollParam = new URLSearchParams(window.location.search).get('scrollto');
  if (scrollParam && /^[a-zA-Z0-9_-]{1,64}$/.test(scrollParam)) {
    document.documentElement.style.scrollBehavior = 'auto';
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('in'));
    const targetEl = document.getElementById(scrollParam) || document.getElementsByClassName(scrollParam)[0];
    if (targetEl) {
      window.scrollTo(0, targetEl.offsetTop - 80);
    } else if (/^\d{1,5}$/.test(scrollParam)) {
      window.scrollTo(0, parseInt(scrollParam, 10));
    }
  }

  if (window.location.hash) {
    setTimeout(() => {
      const el = document.querySelector(window.location.hash);
      if (el) el.scrollIntoView({ behavior: 'auto' });
    }, 100);
  }


  /* ==========================================================================
     2. Mobile Navigation Toggle
     ========================================================================== */
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(isOpen));
      menuBtn.textContent = isOpen ? '✕' : '☰';
    });
    nav.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        nav.classList.remove('open');
        menuBtn.textContent = '☰';
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ==========================================================================
     4. Intersection Observer for Scroll Reveals & Counters
     ========================================================================== */
  const reveals = document.querySelectorAll('.reveal');
  const triggerReveal = (el) => {
    el.classList.add('in');
    const counters = el.querySelectorAll('[data-counter]');
    counters.forEach(counter => animateCounter(counter));
  };

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          triggerReveal(entry.target);
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.01, rootMargin: '300px 0px 150px 0px' });
    
    reveals.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight + 150) {
        triggerReveal(el);
      } else {
        revealObserver.observe(el);
      }
    });
  } else {
    reveals.forEach(el => triggerReveal(el));
  }

  function animateCounter(el) {
    const target = parseFloat(el.getAttribute('data-counter'));
    const prefix = el.getAttribute('data-prefix') || '';
    const suffix = el.getAttribute('data-suffix') || '';
    const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
    const duration = 1600;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 4); // easeOutQuart
      const current = (target * ease).toFixed(decimals);
      el.textContent = `${prefix}${current}${suffix}`;
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* ==========================================================================
     5. Custom Luxury Lerp Cursor & Card Spotlight Tracking
     ========================================================================== */
  if (hasFinePointer && !prefersReducedMotion && cursor && ring) {
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;

    window.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || window.innerWidth <= 1040) {
        cursor.classList.remove('on');
        ring.classList.remove('on');
        return;
      }
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursor.classList.add('on');
      ring.classList.add('on');

      // Update spotlight coordinates on interactive elements
      const targetCard = e.target.closest('.service, .editorial-card, .work-item, .pillar, .roi-box, .metric-card');
      if (targetCard) {
        const rect = targetCard.getBoundingClientRect();
        targetCard.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
        targetCard.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
      }
    }, { passive: true });

    const renderCursor = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      cursor.style.left = `${mouseX}px`;
      cursor.style.top = `${mouseY}px`;
      ring.style.left = `${ringX}px`;
      ring.style.top = `${ringY}px`;
      requestAnimationFrame(renderCursor);
    };
    renderCursor();

    // Hover effect on links and buttons
    document.querySelectorAll('a, button, .service, .work-item, .mode-btn').forEach(el => {
      el.addEventListener('mouseenter', () => {
        ring.classList.add('hover');
      });
      el.addEventListener('mouseleave', () => ring.classList.remove('hover'));
    });

    // 3D Canvas Drag State
    if (canvas) {
      canvas.addEventListener('mouseenter', () => {
        ring.classList.add('drag');
        ring.textContent = 'ROTATE';
      });
      canvas.addEventListener('mouseleave', () => {
        ring.classList.remove('drag');
        ring.textContent = '';
      });
    }

    // Magnetic Buttons
    document.querySelectorAll('.magnetic').forEach(btn => {
      btn.addEventListener('pointermove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        btn.style.transform = `translate(${(x * 12).toFixed(1)}px, ${(y * 12).toFixed(1)}px)`;
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.transform = '';
      });
      btn.addEventListener('click', () => {
      });
    });
  }

  /* ==========================================================================
     6. Hero 3D Stage Parallax Tilt
     ========================================================================== */
  const stage = document.querySelector('.hero-stage');
  const scene = document.querySelector('.scene');
  if (stage && scene && hasFinePointer && !prefersReducedMotion) {
    stage.addEventListener('pointermove', (e) => {
      const rect = stage.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      scene.style.transform = `rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 12).toFixed(2)}deg) translateY(-4px)`;
    });
    stage.addEventListener('pointerleave', () => {
      scene.style.transform = '';
    });
  }

  /* ==========================================================================
     7. Interactive Luxury ROI & Growth Simulator
     ========================================================================== */
  const budgetRange = document.querySelector('#budget-range');
  const budgetVal = document.querySelector('#budget-val');
  const pipelineVal = document.querySelector('#calc-pipeline');
  const leadsVal = document.querySelector('#calc-leads');
  const roasVal = document.querySelector('#calc-roas');
  const velocityVal = document.querySelector('#calc-velocity');

  if (budgetRange && budgetVal) {
    const formatINR = (amount) => {
      if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(1)} Cr+`;
      if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)} Lakh+`;
      return `₹${amount.toLocaleString('en-IN')}`;
    };

    const updateROI = () => {
      const budget = parseInt(budgetRange.value, 10);
      budgetVal.textContent = `₹${budget.toLocaleString('en-IN')}/mo`;

      // Projections based on Indian SMB and regional campaigns
      const multiplier = budget >= 100000 ? 5.6 : budget >= 50000 ? 5.0 : 4.4;
      const pipeline = Math.round(budget * multiplier * 3);
      const leads = Math.max(15, Math.round((budget / 450) * (1 + (budget / 200000) * 0.2)));
      const velocityScore = Math.min(99.2, (86 + (budget / 200000) * 12)).toFixed(1);

      if (pipelineVal) pipelineVal.textContent = formatINR(pipeline);
      if (leadsVal) leadsVal.textContent = `${leads}`;
      if (roasVal) roasVal.textContent = `${multiplier.toFixed(1)}x`;
      if (velocityVal) velocityVal.textContent = `${velocityScore}%`;
    };
    budgetRange.addEventListener('input', updateROI);
    updateROI();
  }

  /* ==========================================================================
     8. Consultation Modal Drawer & Safe WhatsApp Dispatch
     ========================================================================== */
  const cleanText = (val, maxLen = 200) =>
    String(val || '')
      .replace(/[\u0000-\u001F\u007F]/g, ' ')
      .trim()
      .slice(0, maxLen);

  const isValidPhone = (phone) => /[0-9]{7,15}/.test(phone.replace(/[\s\-+()]/g, ''));

  const modalBackdrop = document.querySelector('#vip-modal-backdrop');
  const modalOpenBtns = document.querySelectorAll('.open-vip-modal');
  const modalCloseBtn = document.querySelector('.vip-modal-close');
  const vipForm = document.querySelector('#vip-form');

  const openModal = () => {
    if (modalBackdrop) {
      modalBackdrop.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
  };

  const closeModal = () => {
    if (modalBackdrop) {
      modalBackdrop.classList.remove('open');
      document.body.style.overflow = '';
    }
  };

  modalOpenBtns.forEach(btn => btn.addEventListener('click', (e) => {
    e.preventDefault();
    openModal();
  }));

  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) closeModal();
    });
  }
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  if (vipForm) {
    vipForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(vipForm);
      const name = cleanText(fd.get('name'), 100);
      const brand = cleanText(fd.get('brand'), 120);
      const phone = cleanText(fd.get('phone'), 25);
      const budget = cleanText(fd.get('budget'), 80) || '₹30,000 - ₹60,000 / month';
      const scope = cleanText(fd.get('scope'), 120) || 'Full Digital Marketing';
      const details = cleanText(fd.get('details'), 600);

      if (!name || !isValidPhone(phone)) {
        alert('Please enter your name and a valid phone or WhatsApp number.');
        return;
      }

      const msg = [
        '*LevelUpX — New Project Inquiry*',
        '--------------------------------',
        `*Name:* ${name}`,
        `*Business:* ${brand || 'Not provided'}`,
        `*Phone / WhatsApp:* ${phone}`,
        `*Monthly Budget:* ${budget}`,
        `*Service Needed:* ${scope}`,
        `*Details:* ${details || 'Requesting a free marketing audit and plan.'}`,
        '--------------------------------',
        'Sent from levelupx.pages.dev'
      ].join('\n');

      window.open(`https://wa.me/919608949100?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
      closeModal();
    });
  }

  // Standard Lead Form
  const standardForm = document.querySelector('#lead-form');
  if (standardForm) {
    standardForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const d = new FormData(standardForm);
      const name = cleanText(d.get('name'), 100);
      const business = cleanText(d.get('business'), 120);
      const phone = cleanText(d.get('phone'), 25);
      const service = cleanText(d.get('service'), 120);
      const message = cleanText(d.get('message'), 800);

      if (!name || !isValidPhone(phone) || !message) {
        alert('Please enter your name, a valid phone number, and your message.');
        return;
      }

      const t = [
        '*LevelUpX — Contact Form Inquiry*',
        '',
        `*Name:* ${name}`,
        `*Business:* ${business || 'Not provided'}`,
        `*Phone:* ${phone}`,
        `*Service:* ${service}`,
        `*Message:* ${message}`
      ].join('\n');

      window.open(`https://wa.me/919608949100?text=${encodeURIComponent(t)}`, '_blank', 'noopener,noreferrer');
    });
  }

  /* ==========================================================================
     9. Hyper-Advanced 3D Holographic Matrix Canvas
     ========================================================================== */
  if (canvas) {
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;
    let time = 0;
    let currentMode = 'orbital'; // 'orbital', 'vortex', 'matrix'

    // Mode Selector Buttons
    const modeBtns = document.querySelectorAll('.mode-btn');
    modeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        modeBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentMode = btn.getAttribute('data-mode') || 'orbital';
        generateParticles();
      });
    });

    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    window.addEventListener('resize', resize);
    resize();

    // 3D Particles Matrix
    let particles = [];
    const PARTICLE_COUNT = 240;

    const generateParticles = () => {
      particles = [];
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        // Spherical coordinates
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos((Math.random() * 2) - 1);
        const radius = 140 + Math.random() * 90;

        particles.push({
          x: radius * Math.sin(phi) * Math.cos(theta),
          y: radius * Math.sin(phi) * Math.sin(theta),
          z: radius * Math.cos(phi),
          origRadius: radius,
          theta,
          phi,
          speed: 0.003 + Math.random() * 0.005,
          size: Math.random() * 2 + 0.8,
          hue: Math.random() > 0.85 ? '#ffffff' : Math.random() > 0.4 ? '#00f0ff' : '#3b82f6',
          phase: Math.random() * Math.PI * 2
        });
      }
    };
    generateParticles();

    // Mouse Drag Rotation
    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let rotX = 0.25;
    let rotY = 0;
    let targetRotX = 0.25;
    let targetRotY = 0;
    let velX = 0;
    let velY = 0.003;

    canvas.addEventListener('pointerdown', (e) => {
      isDragging = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    });

    canvas.addEventListener('pointermove', (e) => {
      if (isDragging) {
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;
        targetRotY += dx * 0.008;
        targetRotX += dy * 0.008;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
      }
    });

    const stopDrag = () => { isDragging = false; };
    canvas.addEventListener('pointerup', stopDrag);
    canvas.addEventListener('pointercancel', stopDrag);

    // 3D Render Loop
    const render3D = () => {
      time += 0.012;
      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;
      const fov = 420;

      // Inertia update
      if (!isDragging) {
        targetRotY += velY;
        targetRotX += (0.25 - targetRotX) * 0.02;
      }
      rotX += (targetRotX - rotX) * 0.08;
      rotY += (targetRotY - rotY) * 0.08;

      const cosX = Math.cos(rotX), sinX = Math.sin(rotX);
      const cosY = Math.cos(rotY), sinY = Math.sin(rotY);

      // Radial Core Glow
      const coreGlow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 280);
      coreGlow.addColorStop(0, 'rgba(0, 240, 255, 0.16)');
      coreGlow.addColorStop(0.35, 'rgba(59, 130, 246, 0.08)');
      coreGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, 280, 0, Math.PI * 2);
      ctx.fill();

      // Translucent Orbital Rings in 3D
      for (let r = 0; r < 3; r++) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rotY * (r % 2 ? 0.4 : -0.3) + r * 0.8);
        ctx.scale(1, r === 1 ? 0.35 : 0.6);
        ctx.strokeStyle = r === 0 ? 'rgba(0, 240, 255, 0.28)' : 'rgba(255, 255, 255, 0.08)';
        ctx.lineWidth = r === 0 ? 1.5 : 1;
        ctx.beginPath();
        ctx.arc(0, 0, 190 + r * 30, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Projected particle buffer for depth sorting
      const projected = [];

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Mode dynamic displacement
        let px = p.x;
        let py = p.y;
        let pz = p.z;

        if (currentMode === 'vortex') {
          const angle = p.theta + time * 1.5;
          const dist = p.origRadius * (0.6 + Math.sin(time + p.phase) * 0.4);
          px = Math.cos(angle) * dist;
          py = (p.phi - Math.PI / 2) * 130 + Math.sin(time * 2 + p.phase) * 20;
          pz = Math.sin(angle) * dist;
        } else if (currentMode === 'matrix') {
          py += Math.sin(time * 2 + p.phase) * 1.2;
        }

        // 3D Rotation Y
        const x1 = px * cosY - pz * sinY;
        const z1 = px * sinY + pz * cosY;

        // 3D Rotation X
        const y2 = py * cosX - z1 * sinX;
        const z2 = py * sinX + z1 * cosX;

        // Perspective projection
        const depth = fov / (fov + z2);
        const screenX = cx + x1 * depth;
        const screenY = cy + y2 * depth;
        const scale = p.size * depth;
        const alpha = Math.max(0.12, Math.min(1, (z2 + 200) / 360));

        projected.push({
          x: screenX,
          y: screenY,
          z: z2,
          scale,
          alpha,
          hue: p.hue
        });
      }

      // Sort by depth (painters algorithm)
      projected.sort((a, b) => b.z - a.z);

      // Draw Proximity Constellation Lines between nearby points
      ctx.lineWidth = 0.6;
      for (let i = 0; i < projected.length; i += 2) {
        const p1 = projected[i];
        for (let j = i + 1; j < Math.min(i + 8, projected.length); j++) {
          const p2 = projected[j];
          const dist = Math.hypot(p1.x - p2.x, p1.y - p2.y);
          if (dist < 55) {
            const lineAlpha = (1 - dist / 55) * 0.22 * Math.min(p1.alpha, p2.alpha);
            ctx.strokeStyle = `rgba(0, 240, 255, ${lineAlpha})`;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      }

      // Draw Particles
      for (let i = 0; i < projected.length; i++) {
        const p = projected[i];
        ctx.fillStyle = p.hue === '#ffffff' ? `rgba(255, 255, 255, ${p.alpha})` : p.hue === '#00f0ff' ? `rgba(0, 240, 255, ${p.alpha})` : `rgba(59, 130, 246, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.8, p.scale), 0, Math.PI * 2);
        ctx.fill();

        // High intensity points get a soft halo
        if (p.scale > 1.8 && p.alpha > 0.6) {
          ctx.fillStyle = `rgba(0, 240, 255, ${p.alpha * 0.25})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.scale * 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Central Hologram Core
      const core = ctx.createRadialGradient(cx - 24, cy - 30, 6, cx, cy, 95);
      core.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
      core.addColorStop(0.18, 'rgba(186, 230, 253, 0.85)');
      core.addColorStop(0.48, 'rgba(14, 165, 233, 0.45)');
      core.addColorStop(0.78, 'rgba(15, 23, 42, 0.95)');
      core.addColorStop(1, 'rgba(2, 6, 12, 1)');

      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(cx, cy, 92, 0, Math.PI * 2);
      ctx.fill();

      // Core Outer Chrome Ring
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.6)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, 92, 0, Math.PI * 2);
      ctx.stroke();

      // Rotating Inner Compass Arc
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-time * 0.8);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, 78, 0, Math.PI * 1.4);
      ctx.stroke();
      ctx.restore();

      requestAnimationFrame(render3D);
    };

    render3D();
  }

  // Interactive Blueprint Accordion (.bee-band / .bee-slat)
  const beeSlats = document.querySelectorAll('.bee-slat');
  if (beeSlats.length) {
    const activateSlat = (targetSlat) => {
      beeSlats.forEach((slat) => {
        const isTarget = slat === targetSlat;
        slat.classList.toggle('is-active', isTarget);
        const btn = slat.querySelector('.bee-slat-toggle');
        if (btn) btn.setAttribute('aria-expanded', isTarget ? 'true' : 'false');
      });
    };

    beeSlats.forEach((slat) => {
      const btn = slat.querySelector('.bee-slat-toggle');
      if (btn) {
        btn.addEventListener('click', () => activateSlat(slat));
      }
    });
  }

  // Floating Circular Back-to-Top Control
  const backTopBtn = document.querySelector('.back-top');
  if (backTopBtn) {
    const toggleBackTop = () => {
      backTopBtn.classList.toggle('is-visible', window.scrollY > 420);
    };
    window.addEventListener('scroll', toggleBackTop, { passive: true });
    toggleBackTop();

    backTopBtn.addEventListener('click', () => {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    });
  }
})();
