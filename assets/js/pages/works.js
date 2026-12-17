/**
 * Works 페이지 인터랙션 스크립트
 */
import { initHeaderGnb } from "../common/gnb.js";

/* 카테고리 탭 필터링 및 슬라이드 인디케이터 */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function normalizeWorkAsset(path) {
  return path ? path.replace(/^\/?(?:\.\.\/)?/, "../") : "";
}

function applyWorksFilter(filter, animate = false) {
  const cards = Array.from(document.querySelectorAll(".work-card"));
  const matchedCards = [];

  cards.forEach((card) => {
    const categories = (card.dataset.category || "").split(/\s+/).filter(Boolean);
    const matches =
      filter === "all" ||
      categories.includes(filter) ||
      (filter === "erp" && categories.includes("pos"));
    card.classList.toggle("is-hidden", !matches);
    if (animate) {
      card.classList.remove("is-visible");
    }
    if (matches) {
      matchedCards.push(card);
    } else {
      card.style.removeProperty("--work-stagger");
    }
  });

  // 보이는 카드 순서대로 90ms 간격 순차 지연 부여
  matchedCards.forEach((card, idx) => {
    card.style.setProperty("--work-stagger", `${idx * 90}ms`);
  });

  if (animate && matchedCards.length) {
    // 초기 숨김 상태를 한 프레임 확정 지은 뒤 순차 등장 트리거
    void document.querySelector(".works-grid")?.offsetHeight;
    requestAnimationFrame(() => {
      matchedCards.forEach((card) => {
        card.classList.add("is-visible");
      });
    });
  }
}

function updateWorksTabCounts(items, root = document) {
  const tabs = root.querySelectorAll(".works-tab");
  tabs.forEach((tab) => {
    const filter = tab.dataset.filter || "all";
    const labelEl = tab.querySelector("span");
    if (!labelEl) return;
    const baseName = labelEl.textContent.replace(/\s*\(\d+\)\s*$/, "").trim();
    const count =
      filter === "all"
        ? items.length
        : items.filter((item) => {
            const cats = Array.isArray(item.categories) ? item.categories : [];
            return cats.includes(filter) || (filter === "erp" && cats.includes("pos"));
          }).length;
    labelEl.textContent = `${baseName} (${count})`;
  });
}

function renderWorksGrid(items, root = document) {
  const gridEl = root.querySelector(".works-grid");
  if (!gridEl || !Array.isArray(items) || !items.length) return;

  gridEl.innerHTML = items
    .map((item) => {
      const cats = Array.isArray(item.categories) ? item.categories : [];
      const catAttr = cats.join(" ");
      const tagLabel = cats.length ? cats.slice(0, 2).map((c) => c.toUpperCase()).join(" / ") : "PROJECT";
      const thumbSrc = normalizeWorkAsset(item.thumbnail);
      const detailUrl = `./works-detail.html?id=${encodeURIComponent(item.id)}`;
      return `
        <article class="work-card works-reveal" data-category="${escapeHtml(catAttr)}">
          <a href="${detailUrl}" class="work-card__link">
            <div class="work-card__thumb">
              <img src="${escapeHtml(thumbSrc)}" alt="${escapeHtml(item.title)}" loading="lazy" />
            </div>
            <div class="work-card__body">
              <div class="work-card__meta">
                <span class="work-card__tag">${escapeHtml(tagLabel)}</span>
                <span class="work-card__date">${escapeHtml(item.date || "")}</span>
              </div>
              <h3 class="work-card__title">${escapeHtml(item.title || "")}</h3>
              <p class="work-card__desc">${escapeHtml(item.subtitle || item.homeDesc || "")}</p>
            </div>
            <div class="work-card__footer">
              <span>VIEW CASE</span>
              <svg class="work-card__arrow" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M4 10H16M16 10L11 5M16 10L11 15" stroke="currentColor" stroke-width="1.8"
                  stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </div>
          </a>
        </article>
      `;
    })
    .join("");

  updateWorksTabCounts(items, root);
  if (root === document) {
    const activeTab = document.querySelector(".works-tab.is-active");
    applyWorksFilter(activeTab?.dataset.filter || "all");
    initScrollReveal();
    window.dispatchEvent(new CustomEvent("wh:works-tabs-updated"));
  }
}

async function fetchWorksManifest(manifestPath = "/content/works-manifest.json") {
  const res = await fetch(`${manifestPath}?t=${Date.now()}`, { cache: "no-cache" });
  if (!res.ok) return null;
  const items = await res.json();
  return Array.isArray(items) && items.length ? items : null;
}

/* 커튼 슬라이드 진입 전 nextWrap에 Works 목록을 미리 렌더링해 전환 후 2차 로딩 방지 */
export async function prehydrateWorks(rootEl) {
  if (!rootEl) return;
  try {
    const items = await fetchWorksManifest("/content/works-manifest.json");
    if (items) {
      renderWorksGrid(items, rootEl);
      const showcase = rootEl.querySelector(".works-showcase");
      if (showcase) showcase.dataset.prehydrated = "1";
    }
  } catch (err) {
    console.warn("Works prehydrate skipped:", err);
  }
}

async function initWorksCms() {
  const showcase = document.querySelector(".works-showcase");
  if (showcase?.dataset.prehydrated === "1") {
    delete showcase.dataset.prehydrated;
    return;
  }

  const run = async () => {
    try {
      const items = await fetchWorksManifest("/content/works-manifest.json");
      if (items) renderWorksGrid(items, document);
    } catch (err) {
      console.warn("Works manifest load skipped:", err);
    }
  };

  if (window.whLoader?.track) {
    await window.whLoader.track(run, 200);
  } else {
    await run();
  }
}

function initWorksFilter() {
  const tabsWrap = document.querySelector(".works-tabs");
  const tabs = document.querySelectorAll(".works-tab");
  if (!tabsWrap || !tabs.length) return;

  let indicator = tabsWrap.querySelector(".works-tabs__indicator");
  if (!indicator) {
    indicator = document.createElement("span");
    indicator.className = "works-tabs__indicator";
    indicator.setAttribute("aria-hidden", "true");
    tabsWrap.prepend(indicator);
  }
  tabsWrap.classList.add("has-indicator");

  const moveIndicator = (targetTab, animate = true) => {
    if (!targetTab) return;
    if (!animate) {
      indicator.style.transition = "none";
    }
    indicator.style.width = `${targetTab.offsetWidth}px`;
    indicator.style.transform = `translate3d(${targetTab.offsetLeft}px, 0, 0)`;
    if (!animate) {
      indicator.offsetHeight;
      indicator.style.transition = "";
    }
  };

  const tabsOuter = tabsWrap.closest(".works-tabs-wrap");
  const prevBtn = tabsOuter?.querySelector(".works-tabs__prev");
  const nextBtn = tabsOuter?.querySelector(".works-tabs__next");

  const setNavState = (btn, visible) => {
    if (!btn) return;
    btn.setAttribute("aria-hidden", String(!visible));
    btn.tabIndex = visible ? 0 : -1;
  };

  // 좌우 가로 오버플로우 여부에 따라 페이드 + 화살표 인디케이터 노출 제어
  const syncTabsOverflow = () => {
    if (!tabsOuter) return;
    const hasLeft = tabsWrap.scrollLeft > 4;
    const hasRight = tabsWrap.scrollWidth - tabsWrap.clientWidth - tabsWrap.scrollLeft > 4;
    tabsOuter.classList.toggle("has-overflow-left", hasLeft);
    tabsOuter.classList.toggle("has-overflow-right", hasRight);
    setNavState(prevBtn, hasLeft);
    setNavState(nextBtn, hasRight);
  };

  const scrollTabsByDirection = (direction) => {
    const step = Math.max(160, Math.round(tabsWrap.clientWidth * 0.6));
    tabsWrap.scrollBy({ left: step * direction, behavior: "smooth" });
  };

  if (prevBtn) {
    prevBtn.addEventListener("click", () => scrollTabsByDirection(-1));
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => scrollTabsByDirection(1));
  }

  tabsWrap.addEventListener("scroll", syncTabsOverflow, { passive: true });

  const initialActive = tabsWrap.querySelector(".works-tab.is-active") || tabs[0];
  moveIndicator(initialActive, false);
  syncTabsOverflow();
  document.fonts?.ready.then(() => {
    const current = tabsWrap.querySelector(".works-tab.is-active") || tabs[0];
    moveIndicator(current, false);
    syncTabsOverflow();
  });

  window.addEventListener(
    "resize",
    () => {
      const current = tabsWrap.querySelector(".works-tab.is-active") || tabs[0];
      moveIndicator(current, false);
      syncTabsOverflow();
    },
    { passive: true }
  );

  window.addEventListener("wh:works-tabs-updated", () => {
    const current = tabsWrap.querySelector(".works-tab.is-active") || tabs[0];
    moveIndicator(current, false);
    syncTabsOverflow();
  });

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const filter = tab.dataset.filter || "all";

      tabs.forEach((btn) => {
        const isCurrent = btn === tab;
        btn.classList.toggle("is-active", isCurrent);
        btn.setAttribute("aria-selected", String(isCurrent));
      });

      tab.scrollIntoView({ behavior: "smooth", inline: "nearest", block: "nearest" });
      // 아이콘 너비 변화 반영 후 클릭한 탭 위치로 슬라이드 트랜지션
      requestAnimationFrame(() => moveIndicator(tab, true));
      applyWorksFilter(filter, true);
    });
  });
}

/* 스크롤 다운 버튼 부드러운 이동 및 스크롤 시 숨김 트랜지션 */
function initScrollDown() {
  const scrollBtn = document.getElementById("works-scroll-btn");
  const target = document.querySelector(".works-tabs") || document.getElementById("sec-showcase");
  if (!scrollBtn) return;

  const updateVisibility = () => {
    scrollBtn.classList.toggle("is-hidden", window.scrollY > 20);
  };

  window.addEventListener("scroll", updateVisibility, { passive: true });
  updateVisibility();

  if (target) {
    scrollBtn.addEventListener("click", () => {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }
}

/* 섹션 및 카드 스크롤 등장 애니메이션 (카드는 순차 지연 적용) */
function initScrollReveal() {
  const targets = document.querySelectorAll(".works-reveal");
  if (!targets.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      let cardOrder = 0;
      entries.forEach((entry) => {
        if (entry.isIntersecting && entry.target.classList.contains("work-card") && !entry.target.classList.contains("is-hidden")) {
          entry.target.style.setProperty("--work-stagger", `${cardOrder * 90}ms`);
          cardOrder += 1;
        }
        entry.target.classList.toggle("is-visible", entry.isIntersecting);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );

  targets.forEach((el) => observer.observe(el));
}

/* 히어로 보케 캔버스 (영상 재생 후 5.5초 시점에 자연스럽게 페이드인) */
function initHeroBokeh() {
  const hero = document.querySelector(".wh-hero");
  const canvas = hero?.querySelector(".wh-hero__bokeh");
  const video = hero?.querySelector(".wh-hero__bg-video");
  if (!hero || !canvas) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const palette = [
    [220, 162, 92],  // 웜 앰버
    [232, 184, 118], // 소프트 골드
    [164, 194, 222], // 쿨 슬레이트 블루
    [198, 214, 230], // 은은한 미스트
  ];

  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = null;
  let lastTime = 0;
  let isHeroVisible = true;
  let isStarted = false;
  let mouseX = 0;
  let mouseY = 0;
  let targetMouseX = 0;
  let targetMouseY = 0;

  const rand = (min, max) => min + Math.random() * (max - min);

  const spawnOrb = (staggerStart = false) => {
    const isLarge = Math.random() < 0.45;
    const color = palette[Math.floor(Math.random() * palette.length)];
    const lifespan = rand(5000, 9000);
    return {
      x: rand(0.08, 0.92),
      y: rand(0.1, 0.9),
      r: isLarge ? rand(54, 96) : rand(26, 48),
      vx: rand(-0.000032, 0.000032),
      vy: rand(-0.000028, 0.000022),
      swayAmp: rand(0.008, 0.02),
      swayFreq: rand(0.0009, 0.0018),
      swayPhase: rand(0, Math.PI * 2),
      maxAlpha: isLarge ? rand(0.09, 0.15) : rand(0.11, 0.17),
      tilt: rand(-0.45, 0.45),
      squash: rand(0.84, 0.94),
      parallax: isLarge ? rand(14, 22) : rand(6, 12),
      blur: isLarge ? 6 : 3.5,
      age: staggerStart ? rand(0, lifespan) : 0,
      lifespan,
      color,
    };
  };

  const orbs = Array.from({ length: 10 }, () => spawnOrb(true));

  const resize = () => {
    const rect = hero.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = Math.max(1, Math.floor(rect.width));
    height = Math.max(1, Math.floor(rect.height));
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const drawFrame = (dt) => {
    ctx.clearRect(0, 0, width, height);
    mouseX += (targetMouseX - mouseX) * 0.035;
    mouseY += (targetMouseY - mouseY) * 0.035;

    for (let i = 0; i < orbs.length; i += 1) {
      let orb = orbs[i];
      if (!reducedMotion) {
        orb.age += dt;
        if (orb.age >= orb.lifespan) {
          orb = spawnOrb(false);
          orbs[i] = orb;
        }
        orb.x += orb.vx * dt;
        orb.y += orb.vy * dt;
      }

      const lifeProgress = reducedMotion ? 0.5 : Math.min(1, orb.age / orb.lifespan);
      const envelope = Math.pow(Math.sin(Math.PI * lifeProgress), 1.35);
      const a = orb.maxAlpha * envelope;
      if (a <= 0.002) continue;

      const swayX = reducedMotion ? 0 : Math.sin(orb.age * orb.swayFreq + orb.swayPhase) * orb.swayAmp;
      const swayY = reducedMotion ? 0 : Math.cos(orb.age * orb.swayFreq * 0.8 + orb.swayPhase) * orb.swayAmp * 0.7;
      const cx = (orb.x + swayX) * width + mouseX * orb.parallax;
      const cy = (orb.y + swayY) * height + mouseY * orb.parallax;
      const [r, g, b] = orb.color;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(orb.tilt);
      ctx.scale(1, orb.squash);
      if ("filter" in ctx) {
        ctx.filter = `blur(${orb.blur}px)`;
      }

      const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, orb.r);
      grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${(a * 0.52).toFixed(3)})`);
      grad.addColorStop(0.58, `rgba(${r}, ${g}, ${b}, ${(a * 0.72).toFixed(3)})`);
      grad.addColorStop(0.8, `rgba(${r}, ${g}, ${b}, ${(a * 0.85).toFixed(3)})`);
      grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, orb.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  };

  const loop = (now) => {
    if (!isStarted || !isHeroVisible || document.hidden) {
      rafId = null;
      lastTime = 0;
      return;
    }
    const dt = lastTime ? Math.min(50, now - lastTime) : 16;
    lastTime = now;
    drawFrame(dt);
    rafId = window.requestAnimationFrame(loop);
  };

  const startLoop = () => {
    if (reducedMotion) {
      drawFrame(0);
      return;
    }
    if (isStarted && !rafId && isHeroVisible && !document.hidden) {
      lastTime = 0;
      rafId = window.requestAnimationFrame(loop);
    }
  };

  const activateBokeh = () => {
    if (isStarted) return;
    isStarted = true;
    canvas.classList.add("is-active");
    startLoop();
  };

  resize();

  if (video) {
    const onTimeUpdate = () => {
      if (video.currentTime >= 5.5 || video.ended) {
        video.removeEventListener("timeupdate", onTimeUpdate);
        activateBokeh();
      }
    };
    video.addEventListener("timeupdate", onTimeUpdate);
    video.addEventListener("ended", activateBokeh, { once: true });
    window.setTimeout(activateBokeh, 5500);
  } else {
    window.setTimeout(activateBokeh, 5500);
  }

  window.addEventListener("resize", resize, { passive: true });
  hero.addEventListener(
    "mousemove",
    (e) => {
      const rect = hero.getBoundingClientRect();
      targetMouseX = (e.clientX - rect.left) / rect.width - 0.5;
      targetMouseY = (e.clientY - rect.top) / rect.height - 0.5;
    },
    { passive: true }
  );

  if ("IntersectionObserver" in window) {
    const obs = new IntersectionObserver(
      (entries) => {
        isHeroVisible = entries[0].isIntersecting;
        if (isHeroVisible) startLoop();
      },
      { threshold: 0.05 }
    );
    obs.observe(hero);
  }

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) startLoop();
  });
}

export function initWorksPage() {
  initHeroBokeh();
  initScrollDown();
  initWorksFilter();
  initScrollReveal();
  initWorksCms();
}

document.addEventListener("DOMContentLoaded", () => {
  initHeaderGnb();
  initWorksPage();
});
