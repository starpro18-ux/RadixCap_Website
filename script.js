const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");
const stagePanel = document.querySelector("[data-stage-panel]");
const timelineItems = document.querySelectorAll(".timeline-item");
const filters = document.querySelectorAll(".filter");
const portfolioCards = document.querySelectorAll(".portfolio-card");
const cursorLight = document.querySelector(".cursor-light");
const navLinks = document.querySelectorAll(".nav a");
const sections = document.querySelectorAll("main section[id]");
const signalNodes = document.querySelectorAll(".node");
const signalReadout = document.querySelector("[data-signal-readout]");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const scrollProgress = document.createElement("div");
scrollProgress.className = "scroll-progress";
scrollProgress.setAttribute("aria-hidden", "true");
document.body.prepend(scrollProgress);

const backToTop = document.createElement("button");
backToTop.className = "back-to-top";
backToTop.type = "button";
backToTop.setAttribute("aria-label", "Back to top");
backToTop.textContent = "Top";
document.body.append(backToTop);

const syncScrollState = () => {
  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
  scrollProgress.style.setProperty("--scroll-progress", progress.toFixed(3));
  document.querySelector(".site-header")?.classList.toggle("is-scrolled", window.scrollY > 16);
  backToTop.classList.toggle("visible", window.scrollY > window.innerHeight * 0.7);
};

let scrollTicking = false;
window.addEventListener(
  "scroll",
  () => {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(() => {
      syncScrollState();
      scrollTicking = false;
    });
  },
  { passive: true }
);
syncScrollState();

backToTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
});

const stageCopy = {
  first:
    "We use the first meeting to understand the founder's insight, the market transition, and why the opportunity may be mispriced or overlooked.",
  second:
    "We pressure-test the wedge, distribution path, customer urgency, and evidence that the company can compound beyond its initial market.",
  third:
    "We align on conviction, ownership, support needs, and the specific ways Radix can help the company reach its next proof point.",
  investing:
    "After investing, we support founders through targeted introductions, capital strategy, follow-on readiness, and ongoing pattern recognition."
};

menuToggle?.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  document.body.classList.toggle("menu-open", isOpen);
});

nav?.addEventListener("click", (event) => {
  if (event.target instanceof HTMLAnchorElement) {
    nav.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
    document.body.classList.remove("menu-open");
  }
});

timelineItems.forEach((item) => {
  item.addEventListener("click", () => {
    timelineItems.forEach((stage) => stage.classList.remove("active"));
    item.classList.add("active");
    timelineItems.forEach((stage) => stage.setAttribute("aria-pressed", String(stage === item)));
    stagePanel.textContent = stageCopy[item.dataset.stage] || stageCopy.first;
    stagePanel.classList.remove("is-changing");
    window.requestAnimationFrame(() => stagePanel.classList.add("is-changing"));
  });
});

timelineItems.forEach((item) => {
  item.setAttribute("aria-pressed", String(item.classList.contains("active")));
});

signalNodes.forEach((node) => {
  const updateSignal = () => {
    const title = node.dataset.signalTitle || node.textContent || "Founder Insight";
    const body =
      node.dataset.signalBody ||
      "We look for founders with a non-obvious view of the customer, market timing, or distribution path.";
    signalNodes.forEach((item) => item.classList.remove("active"));
    node.classList.add("active");
    signalNodes.forEach((item) => item.setAttribute("aria-pressed", String(item === node)));
    if (signalReadout) {
      signalReadout.replaceChildren();
      const titleElement = document.createElement("span");
      const bodyElement = document.createElement("p");
      titleElement.textContent = title;
      bodyElement.textContent = body;
      signalReadout.append(titleElement, bodyElement);
      signalReadout.classList.remove("is-changing");
      window.requestAnimationFrame(() => signalReadout.classList.add("is-changing"));
    }
  };

  node.addEventListener("mouseenter", updateSignal);
  node.addEventListener("focus", updateSignal);
  node.addEventListener("click", updateSignal);
});

signalNodes.forEach((node) => {
  node.setAttribute("aria-pressed", String(node.classList.contains("active")));
});

filters.forEach((filter) => {
  filter.addEventListener("click", () => {
    const selected = filter.dataset.filter;
    filters.forEach((button) => button.classList.remove("active"));
    filter.classList.add("active");
    filters.forEach((button) => button.setAttribute("aria-pressed", String(button === filter)));

    portfolioCards.forEach((card) => {
      const shouldShow = selected === "all" || card.dataset.category === selected;
      card.classList.toggle("hidden", !shouldShow);
    });
  });
});

filters.forEach((filter) => {
  filter.setAttribute("aria-pressed", String(filter.classList.contains("active")));
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

document.querySelectorAll(".reveal").forEach((element, index) => {
  element.style.setProperty("--reveal-delay", `${Math.min(index % 6, 5) * 55}ms`);
  observer.observe(element);
});

window.addEventListener("pointermove", (event) => {
  document.body.classList.add("pointer-active");
  if (cursorLight) {
    cursorLight.style.left = `${event.clientX}px`;
    cursorLight.style.top = `${event.clientY}px`;
  }
});

window.addEventListener("pointerleave", () => {
  document.body.classList.remove("pointer-active");
});

const navObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
      });
    });
  },
  { rootMargin: "-45% 0px -45% 0px", threshold: 0.01 }
);

sections.forEach((section) => navObserver.observe(section));
