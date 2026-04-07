/* ============================================
   ברק שגב - עבודות עץ | Shared JavaScript
   ============================================ */

(function() {
  'use strict';

  // === Scroll Progress Bar ===
  const scrollProgress = document.querySelector('.scroll-progress');

  function updateScrollProgress() {
    if (!scrollProgress) return;
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    scrollProgress.style.width = progress + '%';
  }

  // === Header Scroll Behavior ===
  const header = document.querySelector('.header');
  let lastScroll = 0;

  function handleHeaderScroll() {
    if (!header) return;
    const scrollTop = window.scrollY;

    if (scrollTop > 50) {
      header.classList.add('header--scrolled');
      header.classList.remove('header--transparent');
    } else {
      header.classList.remove('header--scrolled');
      if (header.dataset.transparent === 'true') {
        header.classList.add('header--transparent');
      }
    }

    lastScroll = scrollTop;
  }

  // === Mobile Menu ===
  const menuToggle = document.querySelector('.header__toggle');
  const mobileDrawer = document.querySelector('.mobile-drawer');

  function toggleMobileMenu() {
    if (!menuToggle || !mobileDrawer) return;
    const isOpen = mobileDrawer.classList.contains('mobile-drawer--open');

    if (isOpen) {
      closeMobileMenu();
    } else {
      openMobileMenu();
    }
  }

  function openMobileMenu() {
    mobileDrawer.classList.add('mobile-drawer--open');
    menuToggle.classList.add('header__toggle--active');
    menuToggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeMobileMenu() {
    mobileDrawer.classList.remove('mobile-drawer--open');
    menuToggle.classList.remove('header__toggle--active');
    menuToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', toggleMobileMenu);
  }

  // Close on link click
  if (mobileDrawer) {
    mobileDrawer.querySelectorAll('a').forEach(function(link) {
      link.addEventListener('click', closeMobileMenu);
    });
  }

  // Close on Escape
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && mobileDrawer && mobileDrawer.classList.contains('mobile-drawer--open')) {
      closeMobileMenu();
    }
  });

  // === Intersection Observer - Scroll Animations ===
  function initScrollAnimations() {
    var revealEls = document.querySelectorAll('.reveal');
    var staggerEls = document.querySelectorAll('.stagger-children');

    if (!('IntersectionObserver' in window)) {
      // Fallback: show everything
      revealEls.forEach(function(el) { el.classList.add('reveal--visible'); });
      staggerEls.forEach(function(el) { el.classList.add('stagger-children--visible'); });
      return;
    }

    var revealObserver = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal--visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(function(el) { revealObserver.observe(el); });

    var staggerObserver = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('stagger-children--visible');
          staggerObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });

    staggerEls.forEach(function(el) { staggerObserver.observe(el); });
  }

  // === Counter Animation ===
  function initCounters() {
    var counters = document.querySelectorAll('[data-counter]');

    if (!counters.length) return;

    var counterObserver = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(function(el) { counterObserver.observe(el); });
  }

  function animateCounter(el) {
    var target = parseInt(el.dataset.counter, 10);
    var suffix = el.dataset.suffix || '';
    var prefix = el.dataset.prefix || '';
    var duration = 2000;
    var start = 0;
    var startTime = null;

    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      var progress = Math.min((timestamp - startTime) / duration, 1);
      // Ease out cubic
      var eased = 1 - Math.pow(1 - progress, 3);
      var current = Math.floor(eased * target);
      el.textContent = prefix + current.toLocaleString() + suffix;

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = prefix + target.toLocaleString() + suffix;
      }
    }

    requestAnimationFrame(step);
  }

  // === Process Line Animation ===
  function initProcessLine() {
    var processLine = document.querySelector('.process__line');
    var processSteps = document.querySelectorAll('.process__step');

    if (!processLine || !processSteps.length) return;

    var processObserver = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          processLine.classList.add('process__line--animated');
          processSteps.forEach(function(step, i) {
            setTimeout(function() {
              step.classList.add('process__step--active');
            }, 300 * (i + 1));
          });
          processObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });

    processObserver.observe(processLine.parentElement);
  }

  // === Testimonials Carousel ===
  function initCarousel() {
    var track = document.querySelector('.testimonial-track');
    var dots = document.querySelectorAll('.carousel-dot');

    if (!track || !dots.length) return;

    var items = track.children;
    var current = 0;
    var total = items.length;
    var interval = null;
    var isPaused = false;

    function goTo(index) {
      current = ((index % total) + total) % total;
      // RTL: use positive translateX
      track.style.transform = 'translateX(' + (current * 100) + '%)';
      dots.forEach(function(dot, i) {
        dot.classList.toggle('carousel-dot--active', i === current);
      });
    }

    function next() {
      goTo(current + 1);
    }

    function startAuto() {
      interval = setInterval(function() {
        if (!isPaused) next();
      }, 5000);
    }

    dots.forEach(function(dot, i) {
      dot.addEventListener('click', function() {
        goTo(i);
      });
    });

    var carousel = track.closest('.testimonials-carousel');
    if (carousel) {
      carousel.addEventListener('mouseenter', function() { isPaused = true; });
      carousel.addEventListener('mouseleave', function() { isPaused = false; });
    }

    goTo(0);
    startAuto();
  }

  // === Accordion ===
  function initAccordion() {
    var triggers = document.querySelectorAll('.accordion__trigger');

    triggers.forEach(function(trigger) {
      trigger.addEventListener('click', function() {
        var item = this.closest('.accordion__item');
        var content = item.querySelector('.accordion__content');
        var body = content.querySelector('.accordion__body');
        var isOpen = item.classList.contains('accordion__item--open');

        // Close all in same accordion
        var accordion = item.closest('.accordion, .accordion__category');
        if (accordion) {
          accordion.querySelectorAll('.accordion__item--open').forEach(function(openItem) {
            if (openItem !== item) {
              openItem.classList.remove('accordion__item--open');
              openItem.querySelector('.accordion__content').style.maxHeight = '0';
              openItem.querySelector('.accordion__trigger').setAttribute('aria-expanded', 'false');
            }
          });
        }

        if (isOpen) {
          item.classList.remove('accordion__item--open');
          content.style.maxHeight = '0';
          this.setAttribute('aria-expanded', 'false');
        } else {
          item.classList.add('accordion__item--open');
          content.style.maxHeight = body.scrollHeight + 'px';
          this.setAttribute('aria-expanded', 'true');
        }
      });
    });

    // Also handle expandable cards
    document.querySelectorAll('.expandable-card__header').forEach(function(header) {
      header.addEventListener('click', function() {
        var card = this.closest('.expandable-card');
        var content = card.querySelector('.expandable-card__content');
        var body = content.querySelector('.expandable-card__body');
        var isOpen = card.classList.contains('expandable-card--open');

        if (isOpen) {
          card.classList.remove('expandable-card--open');
          content.style.maxHeight = '0';
        } else {
          card.classList.add('expandable-card--open');
          content.style.maxHeight = body.scrollHeight + 'px';
        }
      });
    });
  }

  // === Gallery Filter ===
  function initFilter() {
    var filterTabs = document.querySelectorAll('.filter-tab');
    var filterItems = document.querySelectorAll('[data-category]');

    if (!filterTabs.length || !filterItems.length) return;

    filterTabs.forEach(function(tab) {
      tab.addEventListener('click', function() {
        var category = this.dataset.filter;

        // Update active tab
        filterTabs.forEach(function(t) { t.classList.remove('filter-tab--active'); });
        this.classList.add('filter-tab--active');

        // Filter items
        filterItems.forEach(function(item) {
          if (category === 'all' || item.dataset.category === category) {
            item.style.opacity = '0';
            item.style.transform = 'scale(0.95)';
            item.style.display = '';
            requestAnimationFrame(function() {
              requestAnimationFrame(function() {
                item.style.opacity = '1';
                item.style.transform = 'scale(1)';
              });
            });
          } else {
            item.style.opacity = '0';
            item.style.transform = 'scale(0.95)';
            setTimeout(function() {
              item.style.display = 'none';
            }, 300);
          }
        });
      });
    });
  }

  // === Lightbox ===
  function initLightbox() {
    var lightbox = document.querySelector('.lightbox');
    if (!lightbox) return;

    var content = lightbox.querySelector('.lightbox__content');
    var image = lightbox.querySelector('.lightbox__image');
    var closeBtn = lightbox.querySelector('.lightbox__close');
    var prevBtn = lightbox.querySelector('.lightbox__nav--prev');
    var nextBtn = lightbox.querySelector('.lightbox__nav--next');
    var infoTitle = lightbox.querySelector('.lightbox__info-title');
    var infoMeta = lightbox.querySelector('.lightbox__info-meta');

    var items = document.querySelectorAll('.gallery-item[data-lightbox]');
    var currentIndex = 0;

    function openLightbox(index) {
      currentIndex = index;
      updateLightbox();
      lightbox.classList.add('lightbox--open');
      document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
      lightbox.classList.remove('lightbox--open');
      document.body.style.overflow = '';
    }

    function updateLightbox() {
      var item = items[currentIndex];
      if (!item) return;

      var bg = item.querySelector('.gallery-item__bg');
      if (bg && image) {
        // Copy the gradient background
        image.style.background = window.getComputedStyle(bg).background;
      }

      if (infoTitle) infoTitle.textContent = item.dataset.title || '';
      if (infoMeta) infoMeta.textContent = item.dataset.meta || '';
    }

    function nextItem() {
      currentIndex = (currentIndex + 1) % items.length;
      updateLightbox();
    }

    function prevItem() {
      currentIndex = (currentIndex - 1 + items.length) % items.length;
      updateLightbox();
    }

    items.forEach(function(item, i) {
      item.addEventListener('click', function() { openLightbox(i); });
      item.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightbox(i);
        }
      });
    });

    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (prevBtn) prevBtn.addEventListener('click', prevItem);
    if (nextBtn) nextBtn.addEventListener('click', nextItem);

    lightbox.addEventListener('click', function(e) {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', function(e) {
      if (!lightbox.classList.contains('lightbox--open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') prevItem(); // RTL
      if (e.key === 'ArrowLeft') nextItem(); // RTL
    });
  }

  // === WhatsApp Float ===
  function initWhatsApp() {
    var waFloat = document.querySelector('.whatsapp-float');
    if (!waFloat) return;

    setTimeout(function() {
      waFloat.classList.add('whatsapp-float--visible');
    }, 2000);
  }

  // === 3D Card Tilt ===
  function initCardTilt() {
    var cards = document.querySelectorAll('.card--tilt');

    cards.forEach(function(card) {
      card.addEventListener('mousemove', function(e) {
        var rect = card.getBoundingClientRect();
        var x = e.clientX - rect.left;
        var y = e.clientY - rect.top;
        var centerX = rect.width / 2;
        var centerY = rect.height / 2;
        var rotateX = (y - centerY) / centerY * -5;
        var rotateY = (x - centerX) / centerX * 5;

        card.style.transform = 'perspective(1000px) rotateX(' + rotateX + 'deg) rotateY(' + rotateY + 'deg) translateY(-4px)';
      });

      card.addEventListener('mouseleave', function() {
        card.style.transform = '';
      });
    });
  }

  // === Form Validation ===
  function initFormValidation() {
    var form = document.querySelector('.contact-form');
    if (!form) return;

    var submitBtn = form.querySelector('.btn--submit');

    form.addEventListener('submit', function(e) {
      e.preventDefault();

      var isValid = true;
      var requiredInputs = form.querySelectorAll('[required]');

      requiredInputs.forEach(function(input) {
        var error = input.parentElement.querySelector('.form-error');

        if (!input.value.trim()) {
          input.classList.add('error');
          if (error) error.style.display = 'block';
          isValid = false;
        } else {
          input.classList.remove('error');
          if (error) error.style.display = 'none';
        }

        // Email validation
        if (input.type === 'email' && input.value.trim()) {
          var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(input.value)) {
            input.classList.add('error');
            if (error) error.style.display = 'block';
            isValid = false;
          }
        }

        // Phone validation
        if (input.type === 'tel' && input.value.trim()) {
          var phoneRegex = /^[\d\-\+\s()]{7,15}$/;
          if (!phoneRegex.test(input.value)) {
            input.classList.add('error');
            if (error) error.style.display = 'block';
            isValid = false;
          }
        }
      });

      if (isValid && submitBtn) {
        submitBtn.classList.add('loading');
        setTimeout(function() {
          submitBtn.classList.remove('loading');
          alert('תודה רבה! פנייתך התקבלה בהצלחה. ניצור איתך קשר בהקדם.');
          form.reset();
        }, 1500);
      }
    });

    // Real-time validation
    form.querySelectorAll('.form-input, .form-textarea').forEach(function(input) {
      input.addEventListener('blur', function() {
        var error = this.parentElement.querySelector('.form-error');
        if (this.hasAttribute('required') && !this.value.trim()) {
          this.classList.add('error');
          if (error) error.style.display = 'block';
        } else {
          this.classList.remove('error');
          if (error) error.style.display = 'none';
        }
      });
    });
  }

  // === Smooth Scroll for Anchor Links ===
  document.querySelectorAll('a[href^="#"]').forEach(function(link) {
    link.addEventListener('click', function(e) {
      var target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        var headerOffset = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-height')) || 80;
        var elementPosition = target.getBoundingClientRect().top;
        var offsetPosition = elementPosition + window.scrollY - headerOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    });
  });

  // === Copyright Year ===
  var yearEls = document.querySelectorAll('.current-year');
  var currentYear = new Date().getFullYear();
  yearEls.forEach(function(el) {
    el.textContent = currentYear;
  });

  // === Scroll Event Handler ===
  var scrollTicking = false;
  window.addEventListener('scroll', function() {
    if (!scrollTicking) {
      requestAnimationFrame(function() {
        handleHeaderScroll();
        updateScrollProgress();
        scrollTicking = false;
      });
      scrollTicking = true;
    }
  }, { passive: true });

  // === Initialize Everything ===
  function init() {
    handleHeaderScroll();
    updateScrollProgress();
    initScrollAnimations();
    initCounters();
    initProcessLine();
    initCarousel();
    initAccordion();
    initFilter();
    initLightbox();
    initWhatsApp();
    initCardTilt();
    initFormValidation();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
