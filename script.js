const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.querySelector(".site-nav");
const root = document.documentElement;
const body = document.body;
const backToTop = document.querySelector(".back-to-top");
const statNumbers = document.querySelectorAll(".hero-stats strong[data-count]");
const scrollStage = document.querySelector(".scroll-stage");
const cursorGlow = document.querySelector(".cursor-glow");

navToggle?.addEventListener("click", () => {
  const isOpen = siteNav.classList.toggle("is-open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
});

siteNav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    siteNav.classList.remove("is-open");
    navToggle?.setAttribute("aria-expanded", "false");
  });
});

const revealItems = document.querySelectorAll(".reveal");

revealItems.forEach((item, index) => {
  item.style.setProperty("--reveal-delay", `${Math.min(index * 70, 280)}ms`);
});

document.querySelectorAll(".project-card").forEach((card, index) => {
  card.style.setProperty("--card-delay", `${index * 90}ms`);
});

document.querySelectorAll(".skill-columns > div").forEach((item, index) => {
  item.style.setProperty("--skill-delay", `${index * 45}ms`);
});

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.16 }
  );

  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

const animateCount = (element) => {
  if (element.dataset.counted === "true") return;
  element.dataset.counted = "true";

  const target = Number(element.dataset.count || 0);
  const decimals = Number(element.dataset.decimals || 0);
  const suffix = element.dataset.suffix || "";
  const duration = 1200;
  const start = performance.now();

  const tick = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = target * eased;
    element.textContent = `${value.toFixed(decimals)}${suffix}`;

    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      element.textContent = `${target.toFixed(decimals)}${suffix}`;
    }
  };

  requestAnimationFrame(tick);
};

if ("IntersectionObserver" in window) {
  const statsObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          statNumbers.forEach(animateCount);
          statsObserver.disconnect();
        }
      });
    },
    { threshold: 0.4 }
  );

  const statsPanel = document.querySelector(".hero-stats");
  if (statsPanel) statsObserver.observe(statsPanel);
} else {
  statNumbers.forEach(animateCount);
}

const navLinks = [...document.querySelectorAll(".site-nav a[href^='#']")];
const sectionTargets = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);
const allDepthSections = document.querySelectorAll(".section, .contact-section");

const setActiveNav = () => {
  const current = sectionTargets
    .filter((section) => section.getBoundingClientRect().top <= 140)
    .at(-1);

  navLinks.forEach((link) => {
    const isActive = current && link.getAttribute("href") === `#${current.id}`;
    link.classList.toggle("is-active", Boolean(isActive));
  });

  if (scrollStage) {
    const label = current?.id ? current.id : "home";
    scrollStage.textContent = label.charAt(0).toUpperCase() + label.slice(1);
  }
};

let ticking = false;

const updateScrollEffects = () => {
  const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
  const progress = window.scrollY / maxScroll;
  root.style.setProperty("--scroll-progress", progress.toFixed(4));
  root.style.setProperty("--hero-parallax", Math.min(window.scrollY * 0.18, 120).toFixed(2));
  root.style.setProperty("--text-parallax", Math.min(window.scrollY * 0.05, 42).toFixed(2));
  root.style.setProperty("--profile-parallax", Math.min(window.scrollY * -0.04, 0).toFixed(2));
  allDepthSections.forEach((section) => {
    const rect = section.getBoundingClientRect();
    const midpoint = rect.top + rect.height / 2 - window.innerHeight / 2;
    const depth = Math.max(Math.min(midpoint * -0.012, 10), -10);
    section.style.setProperty("--section-depth", depth.toFixed(2));
  });
  body.classList.toggle("is-scrolled", window.scrollY > 18);
  backToTop?.classList.toggle("is-visible", window.scrollY > 560);
  setActiveNav();
  ticking = false;
};

const requestScrollUpdate = () => {
  if (!ticking) {
    requestAnimationFrame(updateScrollEffects);
    ticking = true;
  }
};

window.addEventListener("scroll", requestScrollUpdate, { passive: true });
window.addEventListener("resize", requestScrollUpdate);
updateScrollEffects();

backToTop?.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

window.addEventListener("pointermove", (event) => {
  root.style.setProperty("--cursor-x", `${event.clientX}px`);
  root.style.setProperty("--cursor-y", `${event.clientY}px`);
  body.classList.add("has-pointer");
});

window.addEventListener("pointerleave", () => {
  body.classList.remove("has-pointer");
});

document.querySelectorAll(".project-card").forEach((card) => {
  card.addEventListener("pointermove", (event) => {
    const rect = card.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * 8;
    const y = ((event.clientY - rect.top) / rect.height - 0.5) * -8;
    card.style.transform = `translateY(-8px) rotateX(${y}deg) rotateY(${x}deg)`;
  });

  card.addEventListener("pointerleave", () => {
    card.style.transform = "";
  });
});
