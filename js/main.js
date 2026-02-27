/**
 * WASSIM'S TRUMPET - Main JS
 * UI interactions, animations, shared utilities
 */

// ─── Toast Notifications ───────────────────────────────────────────────────
function showToast(message, type = 'info', duration = 3500) {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const icons = { success: '✅', error: '❌', info: '🎺', warning: '⚠️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type] || '🎺'}</span><span>${message}</span>`;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'slideOutToast 0.3s ease forwards';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}
window.showToast = showToast;

// ─── Navbar Scroll Effect ──────────────────────────────────────────────────
function initNavbar() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;

  const handleScroll = () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });

  // Hamburger menu
  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      navLinks.classList.toggle('open');
      const spans = hamburger.querySelectorAll('span');
      if (navLinks.classList.contains('open')) {
        spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
        spans[1].style.opacity = '0';
        spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
      } else {
        spans[0].style.transform = '';
        spans[1].style.opacity = '';
        spans[2].style.transform = '';
      }
    });

    // Close on link click
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        hamburger.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
      });
    });
  }

  // Mark active link
  const current = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === current || (current === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
}

// ─── Floating Notes Animation (Hero) ──────────────────────────────────────
function initFloatingNotes() {
  const container = document.querySelector('.hero-bg-notes');
  if (!container) return;

  const notes = ['♪', '♫', '♩', '♬', '𝄞', '🎵', '🎶'];
  const count = 12;

  for (let i = 0; i < count; i++) {
    const note = document.createElement('div');
    note.className = 'floating-note';
    note.textContent = notes[Math.floor(Math.random() * notes.length)];
    note.style.left = `${Math.random() * 100}%`;
    note.style.top = `${Math.random() * 100}%`;
    note.style.animationDuration = `${6 + Math.random() * 6}s`;
    note.style.animationDelay = `${Math.random() * 4}s`;
    note.style.fontSize = `${1.5 + Math.random() * 2}rem`;
    container.appendChild(note);
  }
}

// ─── Scroll Reveal ─────────────────────────────────────────────────────────
function initScrollReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

  document.querySelectorAll('.product-card, .testimonial-card, .feature-item, .contact-detail-item').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    observer.observe(el);
  });

  document.addEventListener('animationend', (e) => {
    if (e.target.classList.contains('product-card') || e.target.classList.contains('feature-item')) {
      e.target.style.opacity = '';
      e.target.style.transform = '';
    }
  });

  // Custom style for revealed
  if (!document.querySelector('#reveal-style')) {
    const style = document.createElement('style');
    style.id = 'reveal-style';
    style.textContent = '.revealed { opacity: 1 !important; transform: translateY(0) !important; }';
    document.head.appendChild(style);
  }
}

// ─── Product Catalog Filters ───────────────────────────────────────────────
function initFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.product-card[data-category]');
  if (!filterBtns.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;
      cards.forEach(card => {
        const show = filter === 'all' || card.dataset.category === filter;
        card.style.display = show ? '' : 'none';
        if (show) {
          card.style.animation = 'none';
          requestAnimationFrame(() => {
            card.style.animation = '';
          });
        }
      });
    });
  });
}

// ─── Add to Cart Buttons (Catalog) ────────────────────────────────────────
function initAddToCartBtns() {
  document.querySelectorAll('[data-add-cart]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const card = btn.closest('[data-product]');
      if (!card) return;

      try {
        const product = JSON.parse(card.dataset.product);
        CartManager.addItem(product);
        btn.textContent = '✓';
        btn.style.background = 'var(--gold)';
        btn.style.color = 'var(--black)';
        setTimeout(() => {
          btn.textContent = '+';
          btn.style.background = '';
          btn.style.color = '';
        }, 1500);
      } catch {}
    });
  });
}

// ─── Product Card Click → Detail ──────────────────────────────────────────
function initProductCardLinks() {
  document.querySelectorAll('.product-card[data-product-id]').forEach(card => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('[data-add-cart]')) return;
      const id = card.dataset.productId;
      if (id) window.location.href = `product.html?id=${id}`;
    });
  });
}

// ─── Counter Animation ─────────────────────────────────────────────────────
function animateCounters() {
  document.querySelectorAll('.stat-value[data-count]').forEach(el => {
    const target = parseInt(el.dataset.count, 10);
    let start = 0;
    const step = Math.ceil(target / 60);
    const timer = setInterval(() => {
      start = Math.min(start + step, target);
      el.textContent = start + (el.dataset.suffix || '');
      if (start >= target) clearInterval(timer);
    }, 20);
  });
}

// ─── Init All ──────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initFloatingNotes();
  initScrollReveal();
  initFilters();
  initAddToCartBtns();
  initProductCardLinks();

  // Animate counters when hero is visible
  const statsEl = document.querySelector('.hero-stats');
  if (statsEl) {
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { animateCounters(); obs.disconnect(); }
    }, { threshold: 0.5 });
    obs.observe(statsEl);
  }
});
