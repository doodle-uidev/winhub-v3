/**
 * Works 페이지 인터랙션 스크립트
 */
import { initHeaderGnb } from "../common/gnb.js";

/* 카테고리 탭 필터링 및 슬라이드 인디케이터 */
function initWorksFilter() {
  const tabsWrap = document.querySelector(".works-tabs");
  const tabs = document.querySelectorAll(".works-tab");
  const cards = document.querySelectorAll(".work-card");
  if (!tabsWrap || !tabs.length || !cards.length) return;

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

  const initialActive = tabsWrap.querySelector(".works-tab.is-active") || tabs[0];
  moveIndicator(initialActive, false);
  document.fonts?.ready.then(() => {
    const current = tabsWrap.querySelector(".works-tab.is-active") || tabs[0];
    moveIndicator(current, false);
  });

  window.addEventListener(
    "resize",
    () => {
      const current = tabsWrap.querySelector(".works-tab.is-active") || tabs[0];
      moveIndicator(current, false);
    },
    { passive: true }
  );

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const filter = tab.dataset.filter || "all";

      tabs.forEach((btn) => {
        const isCurrent = btn === tab;
        btn.classList.toggle("is-active", isCurrent);
        btn.setAttribute("aria-selected", String(isCurrent));
      });

      // 아이콘 너비 변화 반영 후 클릭한 탭 위치로 슬라이드 트랜지션
      requestAnimationFrame(() => moveIndicator(tab, true));

      cards.forEach((card) => {
        const categories = (card.dataset.category || "").split(/\s+/).filter(Boolean);
        const matches = filter === "all" || categories.includes(filter);
        card.classList.toggle("is-hidden", !matches);
      });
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

/* 섹션 및 카드 스크롤 등장 애니메이션 */
function initScrollReveal() {
  const targets = document.querySelectorAll(".works-reveal");
  if (!targets.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("is-visible", entry.isIntersecting);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );

  targets.forEach((el) => observer.observe(el));
}

export function initWorksPage() {
  initScrollDown();
  initWorksFilter();
  initScrollReveal();
}

document.addEventListener("DOMContentLoaded", () => {
  initHeaderGnb();
  initWorksPage();
});
