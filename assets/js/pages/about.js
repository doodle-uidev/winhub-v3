// ABOUT US 페이지 인터랙션 (핵심 사업영역 탭 전환, 연혁 슬라이더, 앵커 스크롤 스파이)

import { initHeaderGnb } from "../common/gnb.js";

const DOMAIN_DATA = {
  retail: {
    pill: "CORE 01",
    title: "유통/서비스 상세 솔루션",
    layout: "3col",
    items: [
      {
        icon: "/assets/icons/about/ic-pop.svg",
        name: "POP 시스템",
        en: "Point of Purchase Advertising",
        desc: "판매사원을 대신하여 고객에게 올바른 쇼핑정보(가격, 소재, 규격, 특징)를 제공하여 고객으로 하여금 구매동기를 유발시켜 매출증대에 기여하는 중요한 광고수단의 역할을 합니다.",
      },
      {
        icon: "/assets/icons/about/ic-pos.svg",
        name: "POS 시스템",
        en: "Point of Sale",
        desc: "상품공급, 물류, 매장서비스, 솔루션 구축에 이르는 서비스 전 과정의 프로세스를 지원하여 주유소, 편의점, 리조트, 호텔, 식품 사업군 등 현장 고객에서 기업고객에 이르는 전 분야의 서비스를 제공합니다.",
      },
      {
        icon: "/assets/icons/about/ic-scm.svg",
        name: "SCM 시스템",
        en: "Supply Chain Management",
        desc: "계획, 조달, 생산, 수주에 이르는 공급 전 과정의 프로세스를 지원하여 공급망 관리, 공급망 실행, 공급자 관계 관리에 이르는 포괄적인 공급망 관리시스템을 구축, 제공하여 고객의 물류시스템 혁신을 주도합니다.",
      },
    ],
  },
  erp: {
    pill: "CORE 02",
    title: "인테리어/ERP 상세 솔루션",
    layout: "2col",
    groups: [
      {
        title: "인테리어 공사",
        tag: "✓ INTERIOR",
        items: [
          {
            icon: "/assets/icons/about/ic-interior-web.svg",
            name: "WEB Back Office 시스템",
            desc: "시공관련 기초데이터, 거래처, 관리 리포트, 의사결정 지원 KPI 지표관리",
          },
          {
            icon: "/assets/icons/about/ic-interior-mobile.svg",
            name: "Mobile Front 시스템",
            desc: "시공관리에 최적화된 Mobile 시스템을 통해 현장에서 실측 및 시공 단계별 주요 Data를 실시간으로 관리합니다.",
          },
        ],
      },
      {
        title: "대리점/협력사 ERP",
        tag: "✓ ERP",
        items: [
          {
            icon: "/assets/icons/about/ic-erp-web.svg",
            name: "WEB Back Office 시스템",
            desc: "고객, 영업, 견적, 주문, A/S, 입고, 출고, 재고, 마감/정산에 이르는 대리점 전 과정의 프로세스를 지원합니다.",
          },
          {
            icon: "/assets/icons/about/ic-erp-window.svg",
            name: "창호견적/ 주문,제작 시스템",
            desc: "원부자재 발주 / 입고 / 수불관리, 랩핑, 가공절단 / 가공 / 용접, 출고의 프로세스를 지원합니다.",
          },
        ],
      },
    ],
  },
  hardware: {
    pill: "CORE 03",
    title: "하드웨어 상세 솔루션",
    layout: "3col",
    items: [
      {
        icon: "/assets/icons/about/ic-self-checkout.svg",
        name: "Self-Checkout",
        en: "셀프 체크아웃",
        desc: "고객 주도형 무인 결제 단말 및 대형 유통·리테일 매장 최적화 셀프 결제 인프라",
      },
      {
        icon: "/assets/icons/about/ic-kiosk.svg",
        name: "Kiosk",
        en: "키오스크",
        desc: "비대면 주문·결제·안내를 지원하는 고성능 터치 키오스크 및 안정적 OS 연동",
      },
      {
        icon: "/assets/icons/about/ic-mobile-pos.svg",
        name: "Mobile POS",
        en: "모바일 POS",
        desc: "현장 이동 결제, 실시간 재고 조회 및 즉각적인 고객 응대를 위한 휴대형 단말 솔루션",
      },
    ],
  },
};

function initDomainTabs() {
  const cardsWrap = document.querySelector(".domain-cards");
  const buttons = document.querySelectorAll(".domain-card");
  const detailBox = document.getElementById("domain-detail");
  const detailHeader = detailBox?.querySelector(".domain-detail__header");
  const detailPill = document.getElementById("domain-detail-pill");
  const detailTitle = document.getElementById("domain-detail-title");
  const detailGrid = document.getElementById("domain-detail-grid");

  if (!buttons.length || !detailGrid || !detailBox) return;

  let currentIndex = Number(detailBox.dataset.activeIndex || 0);
  let swapTimer = null;
  let heightTimer = null;

  const applyContent = (data) => {
    detailPill.textContent = data.pill;
    detailTitle.textContent = data.title;
    detailGrid.classList.toggle("is-2col", data.layout === "2col");

    if (data.layout === "2col") {
      detailGrid.innerHTML = data.groups
        .map(
          (group) => `
        <article class="erp-group-card">
          <div class="erp-group-card__head">
            <h4 class="erp-group-card__title">${group.title}</h4>
            <span class="erp-group-card__tag">${group.tag}</span>
          </div>
          <div class="erp-sublist">
            ${group.items
              .map(
                (item) => `
              <div class="erp-subitem">
                <div class="erp-subitem__icon">
                  <img src="${item.icon}" alt="" loading="lazy" />
                </div>
                <div>
                  <h5 class="erp-subitem__name">${item.name}</h5>
                  <p class="erp-subitem__desc">${item.desc}</p>
                </div>
              </div>
            `
              )
              .join("")}
          </div>
        </article>
      `
        )
        .join("");
      return;
    }

    detailGrid.innerHTML = data.items
      .map(
        (item) => `
      <article class="solution-card">
        <div>
          <div class="solution-card__icon">
            <img src="${item.icon}" alt="" loading="lazy" />
          </div>
          <h4 class="solution-card__title">${item.name}</h4>
          <p class="solution-card__en">${item.en}</p>
        </div>
        <div>
          <div class="solution-card__divider"></div>
          <p class="solution-card__desc">${item.desc}</p>
        </div>
      </article>
    `
      )
      .join("");
  };

  const renderDetail = (key, idx) => {
    const data = DOMAIN_DATA[key];
    const nextIndex = Number(idx);
    if (!data || nextIndex === currentIndex) return;

    const dir = nextIndex > currentIndex ? 1 : -1;
    currentIndex = nextIndex;

    if (cardsWrap) cardsWrap.dataset.activeIndex = idx;
    detailBox.dataset.activeIndex = idx;
    detailBox.style.setProperty("--slide-dir", String(dir));

    clearTimeout(swapTimer);
    clearTimeout(heightTimer);

    detailHeader?.classList.remove("is-entering");
    detailGrid.classList.remove("is-entering");
    detailHeader?.classList.add("is-leaving");
    detailGrid.classList.add("is-leaving");

    swapTimer = setTimeout(() => {
      const prevHeight = detailBox.offsetHeight;
      applyContent(data);

      detailBox.style.height = "auto";
      const nextHeight = detailBox.offsetHeight;
      detailBox.style.height = `${prevHeight}px`;
      void detailBox.offsetHeight;
      detailBox.style.height = `${nextHeight}px`;

      detailHeader?.classList.remove("is-leaving");
      detailGrid.classList.remove("is-leaving");
      detailHeader?.classList.add("is-entering");
      detailGrid.classList.add("is-entering");

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          detailHeader?.classList.remove("is-entering");
          detailGrid.classList.remove("is-entering");
        });
      });

      heightTimer = setTimeout(() => {
        detailBox.style.height = "";
      }, 360);
    }, 160);
  };

  const dots = document.querySelectorAll(".domain-dot");

  const activateTab = (idx) => {
    const targetBtn = [...buttons].find((b) => (b.dataset.index || "0") === String(idx));
    if (!targetBtn) return;

    buttons.forEach((b) => {
      const active = b === targetBtn;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-pressed", active ? "true" : "false");
    });

    dots.forEach((d) => {
      const active = d.dataset.index === String(idx);
      d.classList.toggle("is-active", active);
      d.setAttribute("aria-selected", active ? "true" : "false");
    });

    renderDetail(targetBtn.dataset.domain, targetBtn.dataset.index || "0");
  };

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activateTab(btn.dataset.index || "0");
    });
  });

  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      activateTab(dot.dataset.index || "0");
    });
  });

  // 모바일 터치 스와이프로 핵심 사업영역 카드 전환
  if (cardsWrap) {
    let touchStartX = 0;
    cardsWrap.addEventListener(
      "touchstart",
      (e) => {
        touchStartX = e.changedTouches[0].clientX;
      },
      { passive: true }
    );
    cardsWrap.addEventListener(
      "touchend",
      (e) => {
        if (window.innerWidth > 768) return;
        const diff = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(diff) < 40) return;
        const next = diff < 0 ? Math.min(buttons.length - 1, currentIndex + 1) : Math.max(0, currentIndex - 1);
        activateTab(next);
      },
      { passive: true }
    );
  }
}

function initHistorySlider() {
  const track = document.querySelector(".history-track");
  const prevBtn = document.querySelector(".history-btn--prev");
  const nextBtn = document.querySelector(".history-btn--next");
  const originals = [...document.querySelectorAll(".history-item")];

  if (!track || !prevBtn || !nextBtn || originals.length < 2) return;

  const total = originals.length;
  const cloneCount = 2;

  // 무한 루프를 위해 앞뒤로 2개씩 복제 노드 배치 (2018 활성 시 좌측에 2026이 자연스럽게 연결)
  const headClones = originals.slice(-cloneCount).map((el) => {
    const clone = el.cloneNode(true);
    clone.classList.remove("is-active");
    clone.setAttribute("aria-hidden", "true");
    return clone;
  });
  const tailClones = originals.slice(0, cloneCount).map((el) => {
    const clone = el.cloneNode(true);
    clone.classList.remove("is-active");
    clone.setAttribute("aria-hidden", "true");
    return clone;
  });

  headClones.reverse().forEach((clone) => track.prepend(clone));
  tailClones.forEach((clone) => track.append(clone));

  const allItems = [...track.querySelectorAll(".history-item")];
  // 초기 활성 항목: 2019 (원본 index 1 -> 복제 포함 trackIndex 3)
  let trackIndex = cloneCount + 1;

  const getStep = () => {
    const itemWidth = allItems[0].getBoundingClientRect().width;
    const gap = parseFloat(getComputedStyle(track).gap) || 0;
    return itemWidth + gap;
  };

  const applyTransform = (animate = true) => {
    // 모바일(<=768px)은 세로 타임라인 레이아웃이므로 가로 이동 초기화
    if (window.innerWidth <= 768) {
      track.style.transition = "";
      track.style.transform = "";
      allItems.forEach((item) => item.classList.add("is-active"));
      return;
    }

    if (!animate) track.style.transition = "none";
    const activeSlot = window.innerWidth <= 1024 ? 0 : 1;
    const offset = (activeSlot - trackIndex) * getStep();
    track.style.transform = `translateX(${offset}px)`;
    allItems.forEach((item, i) => item.classList.toggle("is-active", i === trackIndex));
    if (!animate) {
      void track.offsetWidth;
      track.style.transition = "";
    }
  };

  const normalizeIndex = () => {
    if (trackIndex < cloneCount) {
      trackIndex += total;
      applyTransform(false);
    } else if (trackIndex >= cloneCount + total) {
      trackIndex -= total;
      applyTransform(false);
    }
  };

  const moveTo = (nextTrackIndex) => {
    normalizeIndex();
    trackIndex = nextTrackIndex;
    applyTransform(true);
  };

  track.addEventListener("transitionend", (e) => {
    if (e.propertyName === "transform") normalizeIndex();
  });

  prevBtn.addEventListener("click", () => moveTo(trackIndex - 1));
  nextBtn.addEventListener("click", () => moveTo(trackIndex + 1));

  allItems.forEach((item, i) => {
    item.addEventListener("click", () => {
      if (i === trackIndex) return;
      moveTo(i);
    });
  });

  window.addEventListener("resize", () => applyTransform(false));
  applyTransform(false);
}

function initAnchorTabs() {
  const nav = document.querySelector(".about-tabs");
  const toggleBtn = document.querySelector(".about-tabs__toggle");
  const toggleText = document.querySelector(".about-tabs__toggle-text");
  const links = document.querySelectorAll(".about-tabs__link");
  const sections = [...links]
    .map((l) => document.querySelector(l.getAttribute("href")))
    .filter(Boolean);

  if (!links.length || !sections.length) return;

  const setActiveLink = (targetId) => {
    links.forEach((link) => {
      const isMatch = link.getAttribute("href") === `#${targetId}`;
      link.classList.toggle("is-active", isMatch);
      if (isMatch && toggleText) {
        toggleText.textContent = link.textContent.trim();
      }
    });
  };

  let anchorScrollTimer = null;
  const headerEl = document.querySelector(".site-header");

  const startAnchorScrollLock = () => {
    document.body.dataset.anchorScrolling = "true";
    headerEl?.classList.add("is-hidden");
    document.body.classList.add("is-header-hidden");

    const release = () => {
      delete document.body.dataset.anchorScrolling;
      clearTimeout(anchorScrollTimer);
      window.removeEventListener("scrollend", release);
    };

    clearTimeout(anchorScrollTimer);
    window.removeEventListener("scrollend", release);
    window.addEventListener("scrollend", release, { once: true });
    anchorScrollTimer = setTimeout(release, 900);
  };

  links.forEach((link) => {
    link.addEventListener("click", () => {
      startAnchorScrollLock();
      if (nav) nav.classList.remove("is-open");
      if (toggleBtn) toggleBtn.setAttribute("aria-expanded", "false");
      const id = link.getAttribute("href")?.slice(1);
      if (id) setActiveLink(id);
    });
  });

  if (toggleBtn && nav) {
    toggleBtn.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("is-open");
      toggleBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    document.addEventListener("click", (e) => {
      if (nav.classList.contains("is-open") && !nav.contains(e.target)) {
        nav.classList.remove("is-open");
        toggleBtn.setAttribute("aria-expanded", "false");
      }
    });
  }

  const updateStuck = () => {
    if (!nav) return;
    const stuck = nav.getBoundingClientRect().top <= 2;
    nav.classList.toggle("is-stuck", stuck);
    if (stuck && !document.body.classList.contains("is-header-hidden") && nav.classList.contains("is-open")) {
      nav.classList.remove("is-open");
      toggleBtn?.setAttribute("aria-expanded", "false");
    }
  };

  window.addEventListener("scroll", updateStuck, { passive: true });
  updateStuck();

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        setActiveLink(entry.target.id);
      });
    },
    { rootMargin: "-35% 0px -55% 0px" }
  );

  sections.forEach((sec) => observer.observe(sec));
}

function initSectionReveal() {
  const targets = document.querySelectorAll(
    "#sec-vision, .philosophy-grid, #sec-business, #sec-competency, #sec-history"
  );
  if (!targets.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("is-visible", entry.isIntersecting);
      });
    },
    { threshold: 0.16 }
  );

  targets.forEach((el) => observer.observe(el));
}

/* 히어로 영상 1회 재생 후 마지막 프레임에서 정지 */
function initHeroVideoLoop() {
  const video = document.querySelector(".wh-hero__bg-video");
  if (!video) return;

  video.loop = false;
  video.addEventListener("ended", () => {
    video.pause();
  });
}

function initHeroBokeh() {
  const hero = document.querySelector(".wh-hero");
  const canvas = hero?.querySelector(".wh-hero__bokeh");
  const video = hero?.querySelector(".wh-hero__bg-video");
  if (!hero || !canvas) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const palette = [
    [220, 162, 92],  // 웜 앰버 (도크/실내 조명 톤)
    [232, 184, 118], // 소프트 골드
    [164, 194, 222], // 쿨 슬레이트 블루 (빗물/유리 반사)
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

  // 한꺼번에 몰리지 않도록 소수(10개)의 보케가 각기 다른 주기로 개별 생성·소멸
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
      // 각 보케가 서서히 나타났다 서서히 사라지는 개별 수명 곡선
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
    if (!isHeroVisible || document.hidden) {
      rafId = null;
      lastTime = 0;
      return;
    }
    const dt = lastTime ? Math.min(50, now - lastTime) : 16;
    lastTime = now;
    drawFrame(dt);
    rafId = window.requestAnimationFrame(loop);
  };

  const start = () => {
    if (reducedMotion) {
      drawFrame(0);
      return;
    }
    if (isStarted && !rafId && isHeroVisible && !document.hidden) {
      lastTime = 0;
      rafId = window.requestAnimationFrame(loop);
    }
  };

  // 히어로 영상 후반부/종료 시점에 맞춰 보케 효과 활성화
  const activateBokeh = () => {
    if (isStarted) return;
    isStarted = true;
    canvas.classList.add("is-active");
    start();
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
        if (isHeroVisible) start();
      },
      { threshold: 0.05 }
    );
    obs.observe(hero);
  }

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) start();
  });
}

function initHeroScrollIndicator() {
  const scrollEl = document.querySelector(".wh-hero__scroll");
  if (!scrollEl) return;

  const update = () => {
    scrollEl.classList.toggle("is-hidden", window.scrollY > 20);
  };

  window.addEventListener("scroll", update, { passive: true });
  update();
}

export function initAboutPage() {
  initHeroVideoLoop();
  initHeroBokeh();
  initHeroScrollIndicator();
  initDomainTabs();
  initHistorySlider();
  initAnchorTabs();
  initSectionReveal();
}

document.addEventListener("DOMContentLoaded", () => {
  initHeaderGnb();
  initAboutPage();
});
