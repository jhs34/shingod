import { getEl, queryAll } from './dom';

const TRACKED_SECTION_IDS = [
  'sanctuary-top',
  'sacred-gallery',
  'offering-altar',
  'daily-oracle',
  'sacred-canon',
  'devotee-chronicle',
] as const;

export function initScrollEffects(prefersReducedMotion: boolean): void {
  if (!CSS.supports('animation-timeline', 'scroll()') && !prefersReducedMotion) {
    const progressEl = getEl<HTMLElement>('scroll-progress');
    const updateScrollProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      progressEl.style.transform = `scaleX(${ratio})`;
    };
    window.addEventListener('scroll', updateScrollProgress, { passive: true });
    updateScrollProgress();
  }

  const revealEls = queryAll<HTMLElement>('.reveal');
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 },
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  initNavScrollSpy(prefersReducedMotion);
}

function initNavScrollSpy(prefersReducedMotion: boolean): void {
  const sanctumNav = document.querySelector<HTMLElement>('.sanctum-nav');
  const navLinks = queryAll<HTMLAnchorElement>('.nav-links a[href^="#"]');
  if (navLinks.length === 0) return;

  const linkById = new Map<string, HTMLAnchorElement>();
  navLinks.forEach((link) => {
    const href = link.getAttribute('href');
    if (href && href.length > 1) {
      linkById.set(href.slice(1), link);
    }
  });

  const sections: HTMLElement[] = [];
  TRACKED_SECTION_IDS.forEach((id) => {
    const el = document.getElementById(id);
    if (el && linkById.has(id)) {
      sections.push(el);
    }
  });
  if (sections.length === 0) return;

  let activeId = '';

  const centerLinkHorizontally = (link: HTMLAnchorElement): void => {
    if (!sanctumNav) return;
    if (sanctumNav.scrollWidth <= sanctumNav.clientWidth + 2) return;
    const navRect = sanctumNav.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    const linkCenter = linkRect.left - navRect.left + sanctumNav.scrollLeft + linkRect.width / 2;
    const maxScroll = sanctumNav.scrollWidth - sanctumNav.clientWidth;
    const targetLeft = Math.max(0, Math.min(maxScroll, linkCenter - sanctumNav.clientWidth / 2));
    sanctumNav.scrollTo({
      left: targetLeft,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  const setActiveSection = (id: string): void => {
    if (!id || id === activeId || !linkById.has(id)) return;
    activeId = id;
    navLinks.forEach((link) => {
      if (link.getAttribute('href') === `#${id}`) {
        link.setAttribute('aria-current', 'location');
        centerLinkHorizontally(link);
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      const href = link.getAttribute('href');
      if (href && href.length > 1) {
        setActiveSection(href.slice(1));
      }
    });
  });

  const intersectingRatios = new Map<string, number>();

  const resolveActiveSection = (): void => {
    if (window.scrollY <= 24) {
      setActiveSection(sections[0].id);
      return;
    }

    const docEl = document.documentElement;
    if (window.innerHeight + window.scrollY >= docEl.scrollHeight - 24) {
      setActiveSection(sections[sections.length - 1].id);
      return;
    }

    let bestId = '';
    let bestRatio = -1;
    intersectingRatios.forEach((ratio, id) => {
      if (ratio > bestRatio) {
        bestRatio = ratio;
        bestId = id;
      }
    });

    if (bestId) {
      setActiveSection(bestId);
      return;
    }

    const headerH =
      parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-height')) || 64;
    const probeY = headerH + window.innerHeight * 0.28;
    let fallbackId = sections[0].id;
    for (const sec of sections) {
      if (sec.getBoundingClientRect().top <= probeY) {
        fallbackId = sec.id;
      } else {
        break;
      }
    }
    setActiveSection(fallbackId);
  };

  if ('IntersectionObserver' in window) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const id = entry.target.id;
          if (entry.isIntersecting) {
            intersectingRatios.set(id, entry.intersectionRatio);
          } else {
            intersectingRatios.delete(id);
          }
        });
        resolveActiveSection();
      },
      {
        rootMargin: '-22% 0px -56% 0px',
        threshold: [0, 0.15, 0.4, 0.7],
      },
    );
    sections.forEach((section) => spyObserver.observe(section));
  }

  let scrollTicking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (scrollTicking) return;
      scrollTicking = true;
      window.requestAnimationFrame(() => {
        scrollTicking = false;
        resolveActiveSection();
      });
    },
    { passive: true },
  );

  resolveActiveSection();
}
