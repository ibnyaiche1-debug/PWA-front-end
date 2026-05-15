/**
 * Gym App - Main Application JavaScript v2.0
 * Enhanced with form validation, accessibility, and new features.
 */

document.addEventListener("DOMContentLoaded", function() {
  // ============================================
  // CONFIGURATION
  // ============================================
  const CONFIG = {
    loaderTimeout: 1500,
    scrollThreshold: 50,
    counterDuration: 2000,
    revealThreshold: 0.1,
    particleCount: 30,
    formValidation: {
      emailRegex: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      phoneRegex: /^[\d\s\-\+\(\)]{10,}$/,
      cardRegex: /^\d{4}\s?\d{4}\s?\d{4}\s?\d{4}$/,
    }
  };

  // ============================================
  // UTILITY FUNCTIONS
  // ============================================
  const Utils = {
    // Debounce function for performance
    debounce(func, wait) {
      let timeout;
      return function executedFunction(...args) {
        const later = () => {
          clearTimeout(timeout);
          func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
      };
    },

    // Throttle function for scroll events
    throttle(func, limit) {
      let inThrottle;
      return function(...args) {
        if (!inThrottle) {
          func.apply(this, args);
          inThrottle = true;
          setTimeout(() => inThrottle = false, limit);
        }
      };
    },

    // Format phone number
    formatPhone(value) {
      const cleaned = value.replace(/\D/g, '');
      const match = cleaned.match(/^(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})$/);
      if (match) {
        return `${match[1]} ${match[2]} ${match[3]} ${match[4]} ${match[5]}`;
      }
      return value;
    },

    // Validate email
    isValidEmail(email) {
      return CONFIG.formValidation.emailRegex.test(email);
    },

    // Validate phone
    isValidPhone(phone) {
      return CONFIG.formValidation.phoneRegex.test(phone.replace(/\s/g, ''));
    },

    // Animate element
    animate(element, animation, duration = 300) {
      return new Promise(resolve => {
        element.style.animation = `${animation} ${duration}ms ease`;
        setTimeout(() => {
          element.style.animation = '';
          resolve();
        }, duration);
      });
    },

    // Smooth scroll to element
    scrollTo(element, offset = 80) {
      const targetPosition = element.getBoundingClientRect().top + window.pageYOffset - offset;
      window.scrollTo({
        top: targetPosition,
        behavior: 'smooth'
      });
    }
  };

  // ============================================
  // LOADER
  // ============================================
  const loader = document.getElementById("loader");
  if (loader) {
    setTimeout(() => {
      loader.classList.add("hidden");
      setTimeout(() => loader.remove(), 500);
    }, CONFIG.loaderTimeout);
  }

  // ============================================
  // NAVBAR SCROLL EFFECT
  // ============================================
  const navbar = document.querySelector(".navbar");
  const navLinks = document.querySelectorAll(".nav-link");

  if (navbar) {
    const handleScroll = Utils.throttle(() => {
      const scrollY = window.scrollY;
      
      if (scrollY > CONFIG.scrollThreshold) {
        navbar.classList.add("scrolled");
      } else {
        navbar.classList.remove("scrolled");
      }

      // Update active nav link based on scroll position
      const sections = document.querySelectorAll("section[id]");
      sections.forEach(section => {
        const sectionTop = section.offsetTop - 100;
        const sectionHeight = section.offsetHeight;
        const sectionId = section.getAttribute("id");
        
        if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
          navLinks.forEach(link => {
            link.classList.remove("active");
            if (link.getAttribute("href") === `#${sectionId}`) {
              link.classList.add("active");
            }
          });
        }
      });
    }, 100);

    window.addEventListener("scroll", handleScroll);
  }

  // ============================================
  // COUNTER ANIMATION
  // ============================================
  function animateCounter(el) {
    const target = parseInt(el.getAttribute("data-count"));
    const duration = CONFIG.counterDuration;
    const step = target / (duration / 16);
    let current = 0;
    const suffix = el.getAttribute("data-suffix") || "";
    
    const timer = setInterval(() => {
      current += step;
      if (current >= target) {
        el.textContent = target.toLocaleString() + suffix;
        clearInterval(timer);
      } else {
        el.textContent = Math.floor(current).toLocaleString() + suffix;
      }
    }, 16);
  }

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll("[data-count]").forEach(el => counterObserver.observe(el));

  // ============================================
  // SCROLL REVEAL ANIMATION
  // ============================================
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("active");
        // Optionally unobserve after animation
        // revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: CONFIG.revealThreshold, rootMargin: "0px 0px -50px 0px" });

  const revealElements = document.querySelectorAll(
    ".service-card, .pricing-card, .contact-item, .about-images, .section-header, .feature-item, .banner-stat"
  );
  
  revealElements.forEach(el => {
    el.classList.add("reveal");
    revealObserver.observe(el);
  });

  // ============================================
  // SMOOTH SCROLL FOR ANCHOR LINKS
  // ============================================
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener("click", function(e) {
      const href = this.getAttribute("href");
      if (href === "#") return;
      
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        Utils.scrollTo(target);
        
        // Close mobile menu if open
        const navbarCollapse = document.querySelector(".navbar-collapse");
        if (navbarCollapse && navbarCollapse.classList.contains("show")) {
          new bootstrap.Collapse(navbarCollapse).hide();
        }
      }
    });
  });

  // Hero subscribe button scroll to pricing
  const heroBtn = document.getElementById("btn-hero-subscribe");
  if (heroBtn) {
    heroBtn.addEventListener("click", () => {
      const pricingSection = document.getElementById("pricing");
      if (pricingSection) {
        Utils.scrollTo(pricingSection);
      }
    });
  }

  // ============================================
  // FORM VALIDATION & HANDLING
  // ============================================
  class FormValidator {
    constructor(form) {
      this.form = form;
      this.errors = new Map();
      this.init();
    }

    init() {
      this.form.addEventListener("submit", (e) => this.handleSubmit(e));
      
      // Real-time validation
      this.form.querySelectorAll("input, textarea, select").forEach(field => {
        field.addEventListener("blur", () => this.validateField(field));
        field.addEventListener("input", Utils.debounce(() => this.validateField(field), 300));
      });
    }

    validateField(field) {
      const value = field.value.trim();
      const name = field.name || field.id;
      let error = null;

      // Required check
      if (field.hasAttribute("required") && !value) {
        error = "Ce champ est obligatoire";
      }
      // Email validation
      else if (field.type === "email" && value && !Utils.isValidEmail(value)) {
        error = "Email invalide";
      }
      // Phone validation
      else if (field.type === "tel" && value && !Utils.isValidPhone(value)) {
        error = "Numéro de téléphone invalide";
      }
      // Card number validation
      else if (field.id === "sub-card" && value) {
        const cardValue = value.replace(/\s/g, "");
        if (!/^\d{16}$/.test(cardValue)) {
          error = "Numéro de carte invalide";
        }
      }
      // Min length validation
      else if (field.minLength > 0 && value.length < field.minLength) {
        error = `Minimum ${field.minLength} caractères requis`;
      }

      this.setFieldError(field, error);
      return !error;
    }

    setFieldError(field, error) {
      const fieldName = field.name || field.id;
      
      if (error) {
        this.errors.set(fieldName, error);
        field.classList.add("is-invalid");
        field.classList.remove("is-valid");
        
        // Show error message
        let errorEl = field.parentElement.querySelector(".invalid-feedback");
        if (!errorEl) {
          errorEl = document.createElement("div");
          errorEl.className = "invalid-feedback";
          field.parentElement.appendChild(errorEl);
        }
        errorEl.textContent = error;
        errorEl.style.display = "block";
      } else {
        this.errors.delete(fieldName);
        field.classList.remove("is-invalid");
        field.classList.add("is-valid");
        
        // Remove error message
        const errorEl = field.parentElement.querySelector(".invalid-feedback");
        if (errorEl) {
          errorEl.style.display = "none";
        }
      }
    }

    handleSubmit(e) {
      e.preventDefault();
      
      let isValid = true;
      this.form.querySelectorAll("input, textarea, select").forEach(field => {
        if (!this.validateField(field)) {
          isValid = false;
        }
      });

      if (isValid) {
        this.onSuccess();
      } else {
        // Focus first invalid field
        const firstInvalid = this.form.querySelector(".is-invalid");
        if (firstInvalid) {
          firstInvalid.focus();
          Utils.scrollTo(firstInvalid, 100);
        }
      }
    }

    onSuccess() {
      // Override in subclasses
      console.log("Form submitted successfully");
    }
  }

  // Subscribe Form
  const subscribeModal = document.getElementById("subscribeModal") 
    ? new bootstrap.Modal(document.getElementById("subscribeModal")) 
    : null;
  const successToast = document.getElementById("successToast") 
    ? new bootstrap.Toast(document.getElementById("successToast")) 
    : null;

  const subscribeForm = document.getElementById("subscribe-form");
  if (subscribeForm) {
    const validator = new FormValidator(subscribeForm);
    
    validator.onSuccess = function() {
      const formData = new FormData(subscribeForm);
      const data = Object.fromEntries(formData.entries());
      
      // Log subscription data (in production, send to server)
      console.log("Subscription:", {
        name: document.getElementById("sub-name")?.value,
        email: document.getElementById("sub-email")?.value,
        phone: document.getElementById("sub-phone")?.value,
        plan: document.getElementById("sub-plan")?.value,
      });

      // Queue for background sync if offline
      if ("serviceWorker" in navigator && "sync" in window.ServiceWorkerRegistration.prototype) {
        navigator.serviceWorker.ready.then(registration => {
          registration.sync.register("sync-forms").catch(console.error);
        });
      }

      // Show success and reset
      if (subscribeModal) subscribeModal.hide();
      subscribeForm.reset();
      subscribeForm.querySelectorAll(".is-valid").forEach(el => el.classList.remove("is-valid"));
      if (successToast) successToast.show();
    };
  }

  // Pricing card buttons open modal
  document.querySelectorAll(".btn-subscribe").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const card = e.target.closest(".pricing-card");
      const planName = card?.querySelector("h3")?.textContent;
      const planSelect = document.getElementById("sub-plan");
      
      if (planSelect && planName) {
        planSelect.value = planName;
      }
      
      if (subscribeModal) {
        subscribeModal.show();
        // Focus first input after modal opens
        setTimeout(() => {
          document.getElementById("sub-name")?.focus();
        }, 500);
      }
    });
  });

  // Contact Form
  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    const validator = new FormValidator(contactForm);
    
    validator.onSuccess = function() {
      const formData = new FormData(contactForm);
      const data = Object.fromEntries(formData.entries());
      
      console.log("Contact form:", data);

      // Show success message
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalContent = submitBtn.innerHTML;
      submitBtn.innerHTML = '<i class="fas fa-check me-2"></i>Message envoyé !';
      submitBtn.disabled = true;
      submitBtn.classList.add("btn-success");
      submitBtn.classList.remove("btn-neon");

      setTimeout(() => {
        submitBtn.innerHTML = originalContent;
        submitBtn.disabled = false;
        submitBtn.classList.remove("btn-success");
        submitBtn.classList.add("btn-neon");
        contactForm.reset();
        contactForm.querySelectorAll(".is-valid").forEach(el => el.classList.remove("is-valid"));
      }, 3000);
    };
  }

  // Newsletter Form (footer)
  const newsletterForm = document.querySelector(".footer-newsletter");
  if (newsletterForm) {
    const emailInput = newsletterForm.querySelector('input[type="email"]');
    const submitBtn = newsletterForm.querySelector('button[type="submit"]');
    
    newsletterForm.addEventListener("submit", (e) => {
      e.preventDefault();
      
      const email = emailInput.value.trim();
      if (!Utils.isValidEmail(email)) {
        emailInput.classList.add("is-invalid");
        return;
      }
      
      emailInput.classList.remove("is-invalid");
      emailInput.classList.add("is-valid");
      
      console.log("Newsletter subscription:", email);
      
      // Visual feedback
      submitBtn.innerHTML = '<i class="fas fa-check"></i>';
      emailInput.value = "";
      
      setTimeout(() => {
        submitBtn.innerHTML = '<i class="fas fa-arrow-right"></i>';
        emailInput.classList.remove("is-valid");
      }, 2000);
    });
  }

  // ============================================
  // CARD NUMBER FORMATTING
  // ============================================
  const cardInput = document.getElementById("sub-card");
  if (cardInput) {
    cardInput.addEventListener("input", (e) => {
      let value = e.target.value.replace(/\D/g, "");
      value = value.replace(/(\d{4})(?=\d)/g, "$1 ");
      e.target.value = value.substring(0, 19); // Max 16 digits + 3 spaces
    });
  }

  // Phone number formatting
  const phoneInput = document.getElementById("sub-phone");
  if (phoneInput) {
    phoneInput.addEventListener("input", (e) => {
      e.target.value = Utils.formatPhone(e.target.value);
    });
  }

  // ============================================
  // PARTICLES ANIMATION
  // ============================================
  const particlesContainer = document.getElementById("particles");
  if (particlesContainer) {
    for (let i = 0; i < CONFIG.particleCount; i++) {
      const particle = document.createElement("div");
      const size = Math.random() * 4 + 1;
      const left = Math.random() * 100;
      const top = Math.random() * 100;
      const duration = Math.random() * 10 + 5;
      const delay = Math.random() * 5;
      const opacity = Math.random() * 0.3 + 0.1;
      
      particle.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        background: rgba(0, 255, 136, ${opacity});
        border-radius: 50%;
        left: ${left}%;
        top: ${top}%;
        animation: float ${duration}s ease-in-out ${delay}s infinite;
        pointer-events: none;
      `;
      
      particlesContainer.appendChild(particle);
    }
  }

  // ============================================
  // SERVICE WORKER REGISTRATION
  // ============================================
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("js/service-worker.js")
        .then(reg => {
          console.log("[SW] Registered:", reg.scope);
          
          // Listen for SW messages
          navigator.serviceWorker.addEventListener("message", event => {
            if (event.data && event.data.type === "SW_ACTIVATED") {
              console.log("[SW] Activated version:", event.data.version);
            }
          });
        })
        .catch(err => console.error("[SW] Registration failed:", err));
    });
  }

  // ============================================
  // PWA INSTALL PROMPT
  // ============================================
  let deferredPrompt = null;
  const installBanner = document.getElementById("install-banner");
  const btnInstall = document.getElementById("btn-install");
  const btnDismiss = document.getElementById("btn-dismiss");

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if (installBanner) {
      installBanner.classList.remove("d-none");
    }
  });

  if (btnInstall) {
    btnInstall.addEventListener("click", async () => {
      if (!deferredPrompt) return;
      
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      
      console.log("[PWA] Install prompt outcome:", outcome);
      
      if (outcome === "accepted") {
        console.log("[PWA] User accepted the install prompt");
      }
      
      deferredPrompt = null;
      if (installBanner) {
        installBanner.classList.add("d-none");
      }
    });
  }

  if (btnDismiss) {
    btnDismiss.addEventListener("click", () => {
      if (installBanner) {
        installBanner.classList.add("d-none");
      }
    });
  }

  window.addEventListener("appinstalled", () => {
    console.log("[PWA] App installed successfully");
    if (installBanner) {
      installBanner.classList.add("d-none");
    }
    deferredPrompt = null;
  });

  // ============================================
  // ACCESSIBILITY ENHANCEMENTS
  // ============================================
  
  // Keyboard navigation for custom interactive elements
  document.querySelectorAll(".service-card, .pricing-card").forEach(card => {
    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "article");
    
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        card.click();
      }
    });
  });

  // Skip to content link
  const skipLink = document.createElement("a");
  skipLink.href = "#main-content";
  skipLink.className = "skip-link";
  skipLink.textContent = "Aller au contenu principal";
  skipLink.style.cssText = `
    position: absolute;
    top: -40px;
    left: 0;
    background: var(--neon);
    color: var(--dark);
    padding: 8px 16px;
    z-index: 10000;
    transition: top 0.3s;
  `;
  document.body.insertBefore(skipLink, document.body.firstChild);

  skipLink.addEventListener("focus", () => {
    skipLink.style.top = "0";
  });

  skipLink.addEventListener("blur", () => {
    skipLink.style.top = "-40px";
  });

  // ============================================
  // LAZY LOADING FOR IMAGES
  // ============================================
  if ("IntersectionObserver" in window) {
    const imageObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          if (img.dataset.src) {
            img.src = img.dataset.src;
            img.removeAttribute("data-src");
          }
          imageObserver.unobserve(img);
        }
      });
    }, { rootMargin: "50px 0px" });

    document.querySelectorAll("img[data-src]").forEach(img => {
      imageObserver.observe(img);
    });
  }

  // ============================================
  // PERFORMANCE MONITORING
  // ============================================
  if ("PerformanceObserver" in window) {
    // Monitor Largest Contentful Paint
    try {
      const lcpObserver = new PerformanceObserver((entryList) => {
        const entries = entryList.getEntries();
        const lastEntry = entries[entries.length - 1];
        console.log("[Performance] LCP:", lastEntry.startTime, "ms");
      });
      lcpObserver.observe({ entryTypes: ["largest-contentful-paint"] });
    } catch (e) {
      // Performance Observer not supported for this entry type
    }

    // Monitor First Input Delay
    try {
      const fidObserver = new PerformanceObserver((entryList) => {
        const entries = entryList.getEntries();
        entries.forEach(entry => {
          console.log("[Performance] FID:", entry.processingStart - entry.startTime, "ms");
        });
      });
      fidObserver.observe({ entryTypes: ["first-input"] });
    } catch (e) {
      // Performance Observer not supported for this entry type
    }
  }

  // ============================================
  // ONLINE/OFFLINE STATUS
  // ============================================
  function updateOnlineStatus() {
    const status = navigator.onLine ? "online" : "offline";
    console.log("[Network] Status:", status);
    
    // Update UI if needed
    if (!navigator.onLine) {
      // Show offline indicator
      const offlineIndicator = document.createElement("div");
      offlineIndicator.id = "offline-indicator";
      offlineIndicator.className = "offline-indicator";
      offlineIndicator.innerHTML = '<i class="fas fa-wifi-slash"></i> Vous êtes hors ligne';
      offlineIndicator.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        background: #ff6b6b;
        color: white;
        text-align: center;
        padding: 8px;
        z-index: 10000;
        font-size: 0.9rem;
      `;
      document.body.prepend(offlineIndicator);
    } else {
      const indicator = document.getElementById("offline-indicator");
      if (indicator) {
        indicator.remove();
      }
    }
  }

  window.addEventListener("online", updateOnlineStatus);
  window.addEventListener("offline", updateOnlineStatus);

  // ============================================
  // SCROLL TO TOP BUTTON
  // ============================================
  const scrollTopBtn = document.createElement("button");
  scrollTopBtn.className = "scroll-top-btn";
  scrollTopBtn.innerHTML = '<i class="fas fa-arrow-up"></i>';
  scrollTopBtn.setAttribute("aria-label", "Retour en haut");
  scrollTopBtn.style.cssText = `
    position: fixed;
    bottom: 30px;
    right: 30px;
    width: 50px;
    height: 50px;
    border-radius: 50%;
    background: var(--neon);
    color: var(--dark);
    border: none;
    cursor: pointer;
    opacity: 0;
    visibility: hidden;
    transition: all 0.3s ease;
    z-index: 1000;
    box-shadow: 0 4px 15px rgba(0, 255, 136, 0.3);
  `;
  document.body.appendChild(scrollTopBtn);

  const toggleScrollTop = Utils.throttle(() => {
    if (window.scrollY > 500) {
      scrollTopBtn.style.opacity = "1";
      scrollTopBtn.style.visibility = "visible";
    } else {
      scrollTopBtn.style.opacity = "0";
      scrollTopBtn.style.visibility = "hidden";
    }
  }, 100);

  window.addEventListener("scroll", toggleScrollTop);

  scrollTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // Add hover effect
  scrollTopBtn.addEventListener("mouseenter", () => {
    scrollTopBtn.style.transform = "translateY(-3px)";
    scrollTopBtn.style.boxShadow = "0 6px 20px rgba(0, 255, 136, 0.4)";
  });

  scrollTopBtn.addEventListener("mouseleave", () => {
    scrollTopBtn.style.transform = "translateY(0)";
    scrollTopBtn.style.boxShadow = "0 4px 15px rgba(0, 255, 136, 0.3)";
  });

  // ============================================
  // INITIALIZATION COMPLETE
  // ============================================
  console.log("[Gym App] Initialized successfully");
});