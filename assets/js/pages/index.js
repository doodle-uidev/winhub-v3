/**
 * Index 페이지 인터랙션 스크립트
 */
import { initHeaderGnb } from "../common/gnb.js";

const FLOW_SVGS = {
  pos: '<svg class="flow-svg flow-svg--pos" viewBox="0 0 44 38" fill="none"><defs><clipPath id="posScreenClip"><rect x="3" y="3" width="38" height="25" rx="2" /></clipPath></defs><rect class="flow-svg__screen" x="2" y="2" width="40" height="27" rx="3" fill="#e6e9f2" stroke="#406a92" stroke-width="1.35" /><g clip-path="url(#posScreenClip)"><polygon class="flow-svg__sheen" points="-18,28 -4,28 10,2 -4,2" fill="#ffffff" opacity="0.85" /></g><path d="M18 29V36M26 29V36M13 36H31" stroke="#406a92" stroke-width="1.35" stroke-linecap="round" /></svg>',
  cloud: '<svg class="flow-svg flow-svg--cloud" viewBox="0 0 54 36" fill="none"><path class="flow-svg__cloud-body" d="M12.5 34H42C47.5228 34 52 29.5228 52 24C52 18.8 48.02 14.53 42.93 14.05C41.88 7.22 35.98 2 28.85 2C21.35 2 15.2 7.77 14.62 15.12C14.09 15.04 13.55 15 13 15C7.47715 15 3 19.4772 3 25C3 29.9706 6.72 34 12.5 34Z" fill="#e6e9f2" stroke="#406a92" stroke-width="1.35" stroke-linejoin="round" /><path d="M10.5 30.2C7.4 29 5.8 25.7 6.8 22.4C7.7 19.5 10.3 17.7 13.3 17.8M17.8 14.2C18.6 9 23.1 5.2 28.6 5.2" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" opacity="0.85" /></svg>',
  db: '<svg class="flow-svg flow-svg--db" viewBox="0 0 38 40" fill="none"><g class="flow-svg__db-tier flow-svg__db-tier--3"><path d="M3 24.5V31.5C3 35.1 10.2 38 19 38C27.8 38 35 35.1 35 31.5V24.5" fill="#e6e9f2" stroke="#406a92" stroke-width="1.35" /><ellipse cx="19" cy="24.5" rx="16" ry="6.5" fill="#e6e9f2" stroke="#406a92" stroke-width="1.35" /></g><g class="flow-svg__db-tier flow-svg__db-tier--2"><path d="M3 16.5V24.5C3 28.1 10.2 31 19 31C27.8 31 35 28.1 35 24.5V16.5" fill="#e6e9f2" stroke="#406a92" stroke-width="1.35" /><ellipse cx="19" cy="16.5" rx="16" ry="6.5" fill="#e6e9f2" stroke="#406a92" stroke-width="1.35" /></g><g class="flow-svg__db-tier flow-svg__db-tier--1"><path d="M3 8.5V16.5C3 20.1 10.2 23 19 23C27.8 23 35 20.1 35 16.5V8.5" fill="#e6e9f2" stroke="#406a92" stroke-width="1.35" /><ellipse cx="19" cy="8.5" rx="16" ry="6.5" fill="#e6e9f2" stroke="#406a92" stroke-width="1.35" /></g></svg>',
  apiHub: '<svg class="flow-svg flow-svg--api-hub" viewBox="0 0 54 44" fill="none"><path d="M12.5 32H41C46.5 32 51 27.6 51 22.2C51 17.1 47.1 12.9 42.1 12.4C41.1 6.1 35.4 2 28.5 2C21.3 2 15.3 7.3 14.7 14.2C14.2 14.1 13.6 14.1 13 14.1C7.6 14.1 3.2 18.3 3.2 23.5C3.2 28.2 6.8 32 12.5 32Z" fill="#e6e9f2" stroke="#406a92" stroke-width="1.35" stroke-linejoin="round" /><circle cx="27" cy="29" r="11" fill="#ffffff" /><g class="flow-svg__sync"><path d="M21.5 26C22.8 23.6 25.6 22.4 28.4 23C30.2 23.4 31.6 24.4 32.5 25.8M32.5 25.8V22.8M32.5 25.8H29.5" stroke="#151515" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" /><path d="M32.5 32C31.2 34.4 28.4 35.6 25.6 35C23.8 34.6 22.4 33.6 21.5 32.2M21.5 32.2V35.2M21.5 32.2H24.5" stroke="#151515" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" /></g></svg>',
  dashboard: '<svg class="flow-svg flow-svg--dashboard" viewBox="0 0 46 38" fill="none"><rect x="2" y="2" width="42" height="34" rx="3" fill="#e6e9f2" stroke="#406a92" stroke-width="1.35" /><path d="M2 9.5H44" stroke="#406a92" stroke-width="1.35" /><circle cx="7" cy="5.8" r="1.2" fill="#406a92" /><circle cx="11" cy="5.8" r="1.2" fill="#406a92" /><circle cx="15" cy="5.8" r="1.2" fill="#406a92" /><circle cx="13.5" cy="22.5" r="6" stroke="#406a92" stroke-width="1.35" /><path d="M13.5 16.5V22.5H19.5" stroke="#406a92" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" /><rect class="flow-svg__bar" x="23.5" y="23" width="2.4" height="7" fill="#406a92" /><rect class="flow-svg__bar" x="28" y="18" width="2.4" height="12" fill="#406a92" /><rect class="flow-svg__bar" x="32.5" y="20" width="2.4" height="10" fill="#406a92" /><rect class="flow-svg__bar" x="37" y="15" width="2.4" height="15" fill="#406a92" /></svg>',
  device: '<svg class="flow-svg flow-svg--device" viewBox="0 0 48 38" fill="none"><defs><clipPath id="devScreenClip"><rect x="3" y="3" width="30" height="22" rx="1.5" /></clipPath></defs><g class="flow-svg__phone"><rect x="29" y="8" width="17" height="28" rx="2.5" fill="#e6e9f2" stroke="#406a92" stroke-width="1.35" /><path d="M29 29H46" stroke="#406a92" stroke-width="1.2" /><circle cx="37.5" cy="32.5" r="1" fill="#406a92" /></g><rect class="flow-svg__screen" x="2" y="2" width="32" height="24" rx="2.5" fill="#e6e9f2" stroke="#406a92" stroke-width="1.35" /><g clip-path="url(#devScreenClip)"><polygon class="flow-svg__sheen" points="-18,25 -4,25 10,2 -4,2" fill="#ffffff" opacity="0.85" /></g><path d="M14 26V35M22 26V35M10 35H26" stroke="#406a92" stroke-width="1.35" stroke-linecap="round" /></svg>',
  gateway: '<svg class="flow-svg flow-svg--gateway" viewBox="0 0 52 38" fill="none"><path class="flow-svg__gw-cloud" d="M14 26H42.5C46.6 26 50 22.6 50 18.5C50 14.6 47 11.4 43.2 11C42.1 5.8 37.5 2 32 2C25.8 2 20.8 6.8 20.4 12.8C16.7 13.4 14 16.5 14 20.2" fill="#e6e9f2" stroke="#406a92" stroke-width="1.35" stroke-linejoin="round" /><g class="flow-svg__gw-router"><rect x="2" y="20" width="31" height="11" rx="2" fill="#e6e9f2" stroke="#406a92" stroke-width="1.35" /><circle class="flow-svg__led" cx="7.5" cy="25.5" r="1.5" fill="#406a92" /><circle class="flow-svg__led" cx="12.5" cy="25.5" r="1.5" fill="#406a92" /></g><g class="flow-svg__shield"><path d="M35 16L42.5 13L50 16V23.5C50 28.5 42.5 33 42.5 33C42.5 33 35 28.5 35 23.5V16Z" fill="#e6e9f2" stroke="#406a92" stroke-width="1.35" stroke-linejoin="round" /><path d="M39 22.5L41.5 25L46 20.5" stroke="#406a92" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" /></g></svg>',
  server: '<svg class="flow-svg flow-svg--server" viewBox="0 0 46 38" fill="none"><g class="flow-svg__rack flow-svg__rack--1"><rect x="2" y="2" width="32" height="10" rx="2" fill="#e6e9f2" stroke="#406a92" stroke-width="1.35" /><circle class="flow-svg__led" cx="7.5" cy="7" r="1.5" fill="#406a92" /></g><g class="flow-svg__rack flow-svg__rack--2"><rect x="2" y="14" width="32" height="10" rx="2" fill="#e6e9f2" stroke="#406a92" stroke-width="1.35" /><circle class="flow-svg__led" cx="7.5" cy="19" r="1.5" fill="#406a92" /></g><g class="flow-svg__rack flow-svg__rack--3"><rect x="2" y="26" width="32" height="10" rx="2" fill="#e6e9f2" stroke="#406a92" stroke-width="1.35" /><circle class="flow-svg__led" cx="7.5" cy="31" r="1.5" fill="#406a92" /></g><g class="flow-svg__shield"><path d="M29 17L36.5 14L44 17V24C44 29.5 36.5 34 36.5 34C36.5 34 29 29.5 29 24V17Z" fill="#e6e9f2" stroke="#406a92" stroke-width="1.35" stroke-linejoin="round" /><path d="M33.5 23.5L35.8 25.8L40 21.5" stroke="#406a92" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" /></g></svg>'
};

/** 비즈니스 영역 탭별 체크리스트 및 아키텍처 다이어그램 데이터 (Figma Frame 325 기준) */
const BUSINESS_DATA = {
  retail: {
    items: [
      "고객 맞춤형 POP 광고·쇼핑정보 제공",
      "업종별 특화 POS 솔루션 구축",
      "실시간 재고 및 물류 프로세스 연동",
      "온·오프라인 통합 데이터 동기화",
      "계획·조달 생산 통합 SCM 관리",
      "공급망 실행 및 공급자 관계 최적화",
      "현장부터 기업까지 전 분야 서비스 지원"
    ],
    flowTitle: "API & DATA Flow",
    nodes: [
      { label: "매장 POS<br />단말기", svg: FLOW_SVGS.pos },
      { label: "클라우드<br />API", svg: FLOW_SVGS.cloud },
      { label: "동시통합<br />ERP", svg: FLOW_SVGS.db }
    ],
    badge: "실시간 장애 관제"
  },
  erp: {
    items: [
      "전사적 자원관리 (ERP) 맞춤형 설계",
      "레거시 시스템 및 외부 API 통합",
      "실시간 재무·물류·재고 데이터 동기화",
      "자동화된 정산 및 리포팅 파이프라인",
      "대용량 데이터 무중단 마이그레이션",
      "다중 보안 인증 및 권한 관리",
      "24/7 데이터 정합성 모니터링"
    ],
    flowTitle: "ERP & DATA Pipeline",
    nodes: [
      { label: "기존 시스템<br />DB", svg: FLOW_SVGS.db },
      { label: "통합 API<br />허브", svg: FLOW_SVGS.apiHub },
      { label: "맞춤형<br />ERP", svg: FLOW_SVGS.dashboard }
    ],
    badge: "실시간 데이터 적합성 검증"
  },
  hardware: {
    items: [
      "고성능 POS 및 키오스크 단말기 공급",
      "산업용 바코드 스캐너·프린터 풀 세트",
      "매장 환경 맞춤형 네트워크 인프라 구축",
      "하드웨어·소프트웨어 인프라 구축",
      "원격 장비 상태 진단 및 펌웨어 관리",
      "장애 발생 시 즉각적인 현장 유지보수",
      "안정적인 무중단 운영 환경 보장"
    ],
    flowTitle: "Hardware & Infra Architecture",
    nodes: [
      { label: "매장 디바이스", svg: FLOW_SVGS.device },
      { label: "전용 게이트웨이", svg: FLOW_SVGS.gateway },
      { label: "통합 관제 센터", svg: FLOW_SVGS.server }
    ],
    badge: "원격 장애 진단 및 유지보수"
  }
};

/**
 * 비즈니스 영역 탭 전환 초기화
 */
function initBusinessTabs() {
  const card = document.getElementById("business-card");
  const mobileTrigger = document.getElementById("business-mobile-trigger");
  const mobileLabel = document.getElementById("business-mobile-label");
  const tabs = document.querySelectorAll("[data-business-tab]");
  const panel = document.getElementById("business-panel");
  const checklistEl = document.getElementById("business-checklist");
  const titleEl = document.querySelector("[data-flow-title]");
  const badgeEl = document.querySelector("[data-flow-badge]");
  const flowLabels = document.querySelectorAll("[data-flow-node]");
  const flowIcons = document.querySelectorAll("[data-flow-icon]");

  if (!tabs.length || !panel || !checklistEl) return;

  if (mobileTrigger && card) {
    mobileTrigger.addEventListener("click", () => {
      const open = card.classList.toggle("is-dropdown-open");
      mobileTrigger.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  const checkSvg =
    '<svg viewBox="0 0 20 20" fill="none"><path d="M4.5 10.5L8.2 14.2L15.5 6.8" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>';

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const key = tab.dataset.businessTab;
      const data = BUSINESS_DATA[key];

      if (card && mobileTrigger) {
        card.classList.remove("is-dropdown-open");
        mobileTrigger.setAttribute("aria-expanded", "false");
      }

      if (!data || tab.classList.contains("is-active")) return;

      if (mobileLabel) {
        mobileLabel.textContent = tab.textContent.trim();
      }

      tabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", active ? "true" : "false");
      });

      panel.classList.add("is-switching");
      window.setTimeout(() => {
        checklistEl.innerHTML = data.items
          .map(
            (text) => `
              <li class="business-checklist__item">
                <span class="business-checklist__icon" aria-hidden="true">${checkSvg}</span>
                <span>${text}</span>
              </li>`
          )
          .join("");

        if (titleEl) {
          titleEl.textContent = data.flowTitle;
        }

        data.nodes.forEach((node, idx) => {
          if (flowLabels[idx]) {
            flowLabels[idx].innerHTML = node.label;
          }
          if (flowIcons[idx]) {
            flowIcons[idx].innerHTML = node.svg;
          }
        });

        if (badgeEl) {
          badgeEl.textContent = data.badge;
        }

        const flowEl = document.getElementById("business-flow");
        if (flowEl && flowEl._restartFlow) {
          flowEl._restartFlow();
        }

        panel.classList.remove("is-switching");
      }, 180);
    });
  });

  initBusinessFlowAnimation();
}

/**
 * 비즈니스 영역 Flow 다이어그램:
 * 1) 순차 등장 (노드1 → 화살표1 → 노드2 → 화살표2 → 노드3 → 하단 관제 연결)
 * 2) 등장 완료 후 멈춘 상태에서 SVG 아이콘만 차례대로 애니메이션 루프
 */
function initBusinessFlowAnimation() {
  const section = document.getElementById("business-area");
  const flowEl = document.getElementById("business-flow");
  if (!flowEl) return;

  const clearAllTimers = () => {
    if (flowEl._introTimers) {
      flowEl._introTimers.forEach((id) => window.clearTimeout(id));
      flowEl._introTimers = [];
    }
    if (flowEl._iconTimer) {
      window.clearInterval(flowEl._iconTimer);
      flowEl._iconTimer = null;
    }
  };

  const resetClasses = () => {
    flowEl.classList.add("is-resetting");
    flowEl.classList.remove("is-step-1", "is-step-2", "is-step-3", "is-step-4", "is-step-5", "is-step-6", "is-flow-ready");
    flowEl.removeAttribute("data-icon-step");
    void flowEl.offsetWidth;
    flowEl.classList.remove("is-resetting");
  };

  const startIconLoop = () => {
    if (flowEl._iconTimer) return;
    let iconIdx = 0;
    flowEl.setAttribute("data-icon-step", String(iconIdx));
    flowEl._iconTimer = window.setInterval(() => {
      iconIdx = (iconIdx + 1) % 6;
      flowEl.setAttribute("data-icon-step", String(iconIdx));
    }, 760);
  };

  const playSequence = () => {
    clearAllTimers();
    resetClasses();

    const stepDelays = [140, 340, 540, 740, 940, 1160];
    flowEl._introTimers = stepDelays.map((delay, idx) =>
      window.setTimeout(() => {
        flowEl.classList.add(`is-step-${idx + 1}`);
      }, delay)
    );

    // 등장 완료 후 정지 상태 고정 + 아이콘·화살표 순차 루프 시작
    flowEl._introTimers.push(
      window.setTimeout(() => {
        flowEl.classList.add("is-flow-ready");
        startIconLoop();
      }, 1840)
    );
  };

  flowEl._restartFlow = playSequence;

  let isVisibleState = false;
  if (section && "IntersectionObserver" in window) {
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = Boolean(entries[0]?.isIntersecting);
        if (visible === isVisibleState) return;
        isVisibleState = visible;
        if (visible) {
          playSequence();
        } else {
          clearAllTimers();
          resetClasses();
        }
      },
      { threshold: 0.14 }
    );
    obs.observe(section);
  } else {
    playSequence();
  }
}

/**
 * 히어로 스크롤 다운 버튼 이동 및 스크롤 시 자동 숨김 (about.html과 동일)
 */
function initHeroScroll() {
  const scrollBtn = document.getElementById("hero-scroll-btn");
  if (!scrollBtn) return;

  const target = document.getElementById("partners") || document.getElementById("achievements");
  if (target) {
    scrollBtn.addEventListener("click", () => {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  const updateVisibility = () => {
    scrollBtn.classList.toggle("is-hidden", window.scrollY > 20);
  };

  window.addEventListener("scroll", updateVisibility, { passive: true });
  updateVisibility();
}

const SCRAMBLE_DIGITS = "0123456789";
const SCRAMBLE_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/**
 * 글자별 폭을 고정한 뒤 왼쪽부터 차례로 암호가 풀리듯 복원되는 스크램블 애니메이션
 */
function prepareScrambleChars(el, targetText) {
  if (el._charSpans) return el._charSpans;

  el.innerHTML = "";
  const spans = [...targetText].map((ch) => {
    const span = document.createElement("span");
    span.className = "wh-ch";
    span.textContent = ch === " " ? "\u00A0" : ch;
    el.appendChild(span);
    return { span, ch };
  });

  // 현재 폰트 크기 대비 em 단위로 폭을 고정해 PC·모바일 리사이즈 및 호버 스케일에도 간격 유지
  const fontSize = parseFloat(window.getComputedStyle(el).fontSize) || 16;
  spans.forEach(({ span }) => {
    const w = span.offsetWidth;
    if (w > 0) {
      span.style.width = `${(w / fontSize).toFixed(4)}em`;
    }
  });

  el._charSpans = spans;
  return spans;
}

function getRandomCharFor(ch, prev = "") {
  const pool = /[0-9]/.test(ch)
    ? SCRAMBLE_DIGITS
    : /[A-Z]/i.test(ch)
      ? SCRAMBLE_LETTERS
      : null;

  if (!pool) return ch;

  let next = pool[Math.floor(Math.random() * pool.length)];
  if (pool.length > 1 && next === prev) {
    next = pool[(pool.indexOf(next) + 1) % pool.length];
  }
  return next;
}

function scrambleText(el, targetText, stepMs = 22, reverse = false) {
  if (!el || !targetText) return;
  if (el._scrambleTimer) {
    window.clearInterval(el._scrambleTimer);
    el._scrambleTimer = null;
  }

  const spans = prepareScrambleChars(el, targetText);
  const staggerTicks = 3; // 이전 글자가 풀리는 흐름에 맞춰 순차 등장 (약 66ms 간격)
  const rollTicks = 9; // 속도감 있게 충분히 회전하는 랜덤 횟수
  const total = spans.length;
  let tickCount = 0;

  // 정방향 진입 시에만 시작 전 글자 숨김, 리버스 복귀 시에는 현재 텍스트에서 역순 스크램블
  spans.forEach(({ span, ch }) => {
    if (reverse) {
      span.textContent = ch === " " ? "\u00A0" : ch;
      span.style.opacity = "1";
    } else {
      span.style.opacity = "0";
    }
  });

  el._scrambleTimer = window.setInterval(() => {
    tickCount += 1;
    let allDone = true;

    spans.forEach(({ span, ch }, idx) => {
      if (ch === " ") {
        span.textContent = "\u00A0";
        span.style.opacity = "1";
        return;
      }

      const orderIdx = reverse ? total - 1 - idx : idx;
      const startTick = orderIdx * staggerTicks;
      const endTick = startTick + rollTicks;

      if (tickCount < startTick) {
        if (!reverse) span.style.opacity = "0";
        allDone = false;
      } else if (tickCount < endTick) {
        span.style.opacity = "1";
        span.textContent = getRandomCharFor(ch, span.textContent);
        allDone = false;
      } else {
        span.style.opacity = "1";
        span.textContent = ch;
      }
    });

    if (allDone) {
      window.clearInterval(el._scrambleTimer);
      el._scrambleTimer = null;
    }
  }, stepMs);
}

/**
 * Achievements 카드 hover 전환 및 숫자 텍스트 해독 애니메이션
 */
function initAchievementCards() {
  const section = document.getElementById("achievements");
  const cards = document.querySelectorAll(".achievement-card");
  if (!cards.length) return;

  const runAllScrambles = () => {
    cards.forEach((card, idx) => {
      const valueEl = card.querySelector("[data-scramble]");
      if (!valueEl) return;
      window.setTimeout(() => {
        scrambleText(valueEl, valueEl.dataset.scramble, 22);
      }, idx * 70);
    });
  };

  if (section && "IntersectionObserver" in window) {
    const obs = new IntersectionObserver(
      (entries, observer) => {
        if (!entries[0]?.isIntersecting) return;
        runAllScrambles();
        observer.disconnect();
      },
      { threshold: 0.25 }
    );
    obs.observe(section);
  } else {
    runAllScrambles();
  }

  cards.forEach((card) => {
    let leaveTimer = null;
    card.addEventListener("mouseenter", () => {
      if (leaveTimer) {
        window.clearTimeout(leaveTimer);
        leaveTimer = null;
      }
      card.classList.remove("is-leaving");
      cards.forEach((c) => c.classList.remove("is-active"));
      card.classList.add("is-active");
      const valueEl = card.querySelector("[data-scramble]");
      if (valueEl) {
        scrambleText(valueEl, valueEl.dataset.scramble, 22);
      }
    });

    card.addEventListener("mouseleave", () => {
      card.classList.remove("is-active");
      card.classList.add("is-leaving");
      const valueEl = card.querySelector("[data-scramble]");
      if (valueEl) {
        scrambleText(valueEl, valueEl.dataset.scramble, 22, true);
      }
      leaveTimer = window.setTimeout(() => {
        card.classList.remove("is-leaving");
        leaveTimer = null;
      }, 680);
    });
  });

  // 24/7 모니터 아이콘 실시간 그래프 웨이브 애니메이션 (v2 원본과 동일)
  const monitorCard = document.querySelector(".wh-stat-svg--monitor")?.closest(".achievement-card");
  if (monitorCard) {
    const dot1 = monitorCard.querySelector(".wh-svg-node-dot-1");
    const dot2 = monitorCard.querySelector(".wh-svg-node-dot-2");
    const dot3 = monitorCard.querySelector(".wh-svg-node-dot-3");
    const line1 = monitorCard.querySelector(".wh-svg-node-line-1");
    const line2 = monitorCard.querySelector(".wh-svg-node-line-2");

    if (dot1 && dot2 && dot3 && line1 && line2) {
      const base = [50.3, 28.8, 44.6];
      const peak = [28.8, 50.3, 28.8];
      const forwardDelays = [0, 130, 260];
      const reverseDelays = [260, 130, 0];
      let activeDelays = forwardDelays;
      let rafId = null;
      let startTime = null;

      const applyY = (y1, y2, y3) => {
        dot1.setAttribute("cy", y1);
        dot2.setAttribute("cy", y2);
        dot3.setAttribute("cy", y3);
        line1.setAttribute("y1", y1);
        line1.setAttribute("y2", y2);
        line2.setAttribute("y1", y2);
        line2.setAttribute("y2", y3);
      };

      const waveEase = (elapsed, delay) => {
        const t = elapsed - delay;
        if (t <= 0 || t >= 580) return 0;
        const s = Math.sin((t / 580) * Math.PI);
        return -(Math.cos(Math.PI * s) - 1) / 2;
      };

      const step = (now) => {
        if (!startTime) startTime = now;
        const elapsed = now - startTime;
        const p1 = waveEase(elapsed, activeDelays[0]);
        const p2 = waveEase(elapsed, activeDelays[1]);
        const p3 = waveEase(elapsed, activeDelays[2]);

        applyY(
          base[0] + (peak[0] - base[0]) * p1,
          base[1] + (peak[1] - base[1]) * p2,
          base[2] + (peak[2] - base[2]) * p3
        );

        if (elapsed < 920) {
          rafId = window.requestAnimationFrame(step);
        } else {
          applyY(base[0], base[1], base[2]);
          rafId = null;
        }
      };

      monitorCard.addEventListener("mouseenter", () => {
        if (rafId) window.cancelAnimationFrame(rafId);
        activeDelays = forwardDelays;
        startTime = null;
        rafId = window.requestAnimationFrame(step);
      });

      monitorCard.addEventListener("mouseleave", () => {
        if (rafId) window.cancelAnimationFrame(rafId);
        activeDelays = reverseDelays;
        startTime = null;
        rafId = window.requestAnimationFrame(step);
      });
    }
  }
}

/**
 * 각 섹션 인/아웃 스크롤 트랜지션 (.is-visible 토글 — about.html과 동일 방식)
 */
function initScrollReveal() {
  const targets = document.querySelectorAll("#achievements, #business-area, #recent-works, #cta");
  if (!targets.length) return;

  if (!("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("is-visible", entry.isIntersecting);
      });
    },
    { threshold: 0.14 }
  );

  targets.forEach((el) => observer.observe(el));
}

function escapeWorkHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function normalizeWorkAsset(path) {
  return String(path || "").replace(/^\/?(?:\.\.\/)?/, "./");
}

async function renderRecentWorks(root = document) {
  const grid = root.querySelector("#recent-works .works-grid");
  if (!grid) return false;

  const res = await fetch(`/content/works-manifest.json?t=${Date.now()}`, { cache: "no-cache" });
  if (!res.ok) return false;

  const manifest = await res.json();
  if (!Array.isArray(manifest) || !manifest.length) return false;

  const featuredItems = manifest
    .filter((item) => item.featuredOnHome === true)
    .sort((a, b) => (a.homeOrder ?? 999) - (b.homeOrder ?? 999));
  const fallbackItems = manifest.filter((item) => item.mainVisible !== false);
  const items = (featuredItems.length ? featuredItems : fallbackItems).slice(0, 3);

  grid.innerHTML = items
    .map((item) => {
      const id = encodeURIComponent(item.id || "");
      const tag = Array.isArray(item.categories) && item.categories.length
        ? item.categories.slice(0, 2).map((c) => String(c).toUpperCase()).join(" / ")
        : "PROJECT";
      const thumb = normalizeWorkAsset(item.thumbnail);
      const title = escapeWorkHtml(item.title || "");
      const summary = escapeWorkHtml(item.summary || item.subtitle || "");
      const date = escapeWorkHtml(item.date || "");

      return `
        <article class="work-card">
          <a href="./pages/works-detail.html?id=${id}" class="work-card__link">
            <div class="work-card__thumb">
              <img src="${escapeWorkHtml(thumb)}" alt="${title}" loading="lazy" />
            </div>
            <div class="work-card__body">
              <div class="work-card__meta">
                <span class="work-card__tag">${escapeWorkHtml(tag)}</span>
                <span class="work-card__date">${date}</span>
              </div>
              <h3 class="work-card__title">${title}</h3>
              <p class="work-card__desc">${summary}</p>
            </div>
            <div class="work-card__footer">
              <span>VIEW CASE</span>
              <svg class="work-card__arrow" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M4 10H16M16 10L11 5M16 10L11 15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </div>
          </a>
        </article>`;
    })
    .join("");
  return true;
}

/* 커튼 슬라이드 진입 전 nextWrap에 Recent Works를 미리 렌더링해 전환 후 2차 로딩 방지 */
export async function prehydrateIndex(rootEl) {
  if (!rootEl) return;
  try {
    const ok = await renderRecentWorks(rootEl);
    if (ok) {
      const section = rootEl.querySelector("#recent-works");
      if (section) section.dataset.prehydrated = "1";
    }
  } catch {
    /* 폴백 정적 카드 유지 */
  }
}

/* Decap CMS works-manifest.json 기반 Recent Works 3개 동기화 */
async function initRecentWorksCms() {
  const section = document.querySelector("#recent-works");
  if (section?.dataset.prehydrated === "1") {
    delete section.dataset.prehydrated;
    return;
  }

  const run = async () => {
    try {
      await renderRecentWorks(document);
    } catch {
      /* 폴백 정적 카드 유지 */
    }
  };

  if (window.whLoader?.track) {
    await window.whLoader.track(run, 200);
  } else {
    await run();
  }
}

export function initIndexPage() {
  const heroVideo = document.querySelector(".wh-hero__bg-video");
  if (heroVideo && heroVideo.paused && heroVideo.dataset.resumeAfterCurtain !== "1") {
    heroVideo.play().catch(() => {});
  }
  initHeroScroll();
  initAchievementCards();
  initBusinessTabs();
  initRecentWorksCms();
  initScrollReveal();
}

document.addEventListener("DOMContentLoaded", () => {
  initHeaderGnb();
  initIndexPage();
});
