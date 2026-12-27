/* ==========================================================================
   Matale Medical Center - Main JavaScript
   Preloader, Sticky Header, Mobile Menu, Hero Carousel, Share Buttons, Reveal
   ========================================================================== */

(function () {
  "use strict";

  /* 1. Preloader --------------------------------------------------------- */
  const preloader = document.getElementById("preloader");
  if (preloader) {
    const hidePreloader = () => {
      preloader.classList.add("is-hidden");
      setTimeout(() => {
        if (preloader.parentNode) {
          preloader.parentNode.removeChild(preloader);
        }
      }, 500);
    };

    if (document.readyState === "complete") {
      setTimeout(hidePreloader, 250);
    } else {
      window.addEventListener("load", () => setTimeout(hidePreloader, 250), { once: true });
      // Safety fallback in case an external resource (Google Fonts/Map) is slow
      setTimeout(hidePreloader, 1800);
    }
  }

  /* 2. Sticky Header Shadow ---------------------------------------------- */
  const header = document.getElementById("site-header");
  if (header) {
    const onScroll = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* 3. Mobile Navigation Drawer ------------------------------------------ */
  const navToggle = document.getElementById("nav-toggle");
  const mobileNav = document.getElementById("mobile-nav");
  if (navToggle && mobileNav) {
    const setOpen = (open) => {
      navToggle.setAttribute("aria-expanded", String(open));
      mobileNav.classList.toggle("is-open", open);
    };

    navToggle.addEventListener("click", () => {
      const isOpen = navToggle.getAttribute("aria-expanded") === "true";
      setOpen(!isOpen);
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setOpen(false);
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 767) setOpen(false);
    });
  }

  /* 4. Hero Carousel ----------------------------------------------------- */
  const slider = document.querySelector("[data-hero-slider]");
  if (slider) {
    const slides = Array.from(slider.querySelectorAll(".hero-slide"));
    const dots = Array.from(slider.querySelectorAll(".hero-slider__dot"));
    const prevBtn = slider.querySelector(".hero-slider__arrow--prev");
    const nextBtn = slider.querySelector(".hero-slider__arrow--next");
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let current = slides.findIndex((s) => s.classList.contains("is-active"));
    if (current < 0) current = 0;
    let timer = null;

    const goTo = (index) => {
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        const active = i === current;
        slide.classList.toggle("is-active", active);
        slide.setAttribute("aria-hidden", String(!active));
      });
      dots.forEach((dot, i) => {
        const active = i === current;
        dot.classList.toggle("is-active", active);
        dot.setAttribute("aria-selected", String(active));
      });
    };

    const startAuto = () => {
      if (prefersReduced || slides.length <= 1) return;
      stopAuto();
      timer = window.setInterval(() => goTo(current + 1), 5000);
    };

    const stopAuto = () => {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    };

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        goTo(current - 1);
        startAuto();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        goTo(current + 1);
        startAuto();
      });
    }

    dots.forEach((dot, i) => {
      dot.addEventListener("click", () => {
        goTo(i);
        startAuto();
      });
    });

    slider.addEventListener("mouseenter", stopAuto);
    slider.addEventListener("mouseleave", startAuto);
    slider.addEventListener("focusin", stopAuto);
    slider.addEventListener("focusout", startAuto);

    // Keyboard navigation when slider is focused
    slider.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        goTo(current - 1);
        startAuto();
      } else if (event.key === "ArrowRight") {
        goTo(current + 1);
        startAuto();
      }
    });

    // Touch swipe support
    let touchStartX = 0;
    slider.addEventListener(
      "touchstart",
      (event) => {
        touchStartX = event.changedTouches[0].screenX;
      },
      { passive: true }
    );
    slider.addEventListener(
      "touchend",
      (event) => {
        const deltaX = event.changedTouches[0].screenX - touchStartX;
        if (Math.abs(deltaX) > 45) {
          goTo(deltaX < 0 ? current + 1 : current - 1);
          startAuto();
        }
      },
      { passive: true }
    );

    goTo(current);
    startAuto();
  }

  /* 5. Share Buttons (About Us page) ------------------------------------- */
  const shareButtons = document.querySelectorAll("[data-share]");
  if (shareButtons.length) {
    const shareUrl = encodeURIComponent("https://www.matalemedicalcenter.lk/");
    const shareText = encodeURIComponent("Matale Medical Center - Quality Care for Everyone");
    const destinations = {
      whatsapp: `https://api.whatsapp.com/send?text=${shareText}%20${shareUrl}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`,
      x: `https://twitter.com/intent/tweet?text=${shareText}&url=${shareUrl}`,
    };

    shareButtons.forEach((btn) => {
      const key = btn.getAttribute("data-share");
      if (destinations[key]) {
        btn.setAttribute("href", destinations[key]);
      }
    });
  }

  /* 6. Unconfigured Footer Social Links Guard ---------------------------- */
  document.querySelectorAll(".footer-social__link[data-placeholder-social]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
    });
  });

  /* 7. Scroll Reveal Animation (vertical only, zero horizontal overflow) - */
  const revealEls = document.querySelectorAll(".reveal");
  if (revealEls.length) {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    } else {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
      );
      revealEls.forEach((el) => observer.observe(el));
    }
  }
})();
