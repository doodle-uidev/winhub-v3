// 공통 헤더 스크롤 방향 감지(다운 숨김 / 업 노출) 및 v2 커튼 플로우 GNB 제어

export function initHeaderGnb() {
  const header = document.querySelector(".site-header");
  const menuBtn = document.querySelector(".site-header__menu-btn");
  const curtain = document.getElementById("gnb-curtain");
  const pageWrap = document.querySelector(".page-wrap");
  const navLinks = document.querySelectorAll(".gnb-curtain__link");

  if (!header || !menuBtn || !curtain || !pageWrap) return;

  let lastScrollY = window.scrollY;
  let savedScrollY = 0;
  let closeTimer = null;

  // 스크롤 방향에 따라 헤더 숨김/노출 처리 (미세 떨림 방지용 델타 임계값 적용)
  const onScroll = () => {
    if (document.body.classList.contains("is-nav-locked")) return;
    const currentY = window.scrollY;
    if (document.body.dataset.anchorScrolling === "true") {
      lastScrollY = currentY;
      return;
    }
    const delta = currentY - lastScrollY;

    if (currentY <= 40) {
      header.classList.remove("is-hidden");
      document.body.classList.remove("is-header-hidden");
      lastScrollY = currentY;
      return;
    }

    if (Math.abs(delta) < 6) return;

    if (delta > 0 && currentY > 80) {
      header.classList.add("is-hidden");
      document.body.classList.add("is-header-hidden");
    } else if (delta < 0) {
      header.classList.remove("is-hidden");
      document.body.classList.remove("is-header-hidden");
    }
    lastScrollY = currentY;
  };
  window.addEventListener("scroll", onScroll, { passive: true });

  const openMenu = () => {
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }

    // 현재 스크롤 위치를 보존한 채 page-wrap을 뷰포트에 고정 후 커튼 다운
    if (!document.body.classList.contains("is-nav-locked")) {
      savedScrollY = window.scrollY;
      document.body.classList.add("is-nav-locked");
      pageWrap.scrollTop = savedScrollY;
    }

    requestAnimationFrame(() => {
      document.body.classList.add("is-nav-open");
    });

    curtain.setAttribute("aria-hidden", "false");
    menuBtn.setAttribute("aria-expanded", "true");
    menuBtn.setAttribute("aria-label", "전체 메뉴 닫기");
  };

  const closeMenu = () => {
    document.body.classList.remove("is-nav-open");
    curtain.setAttribute("aria-hidden", "true");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "전체 메뉴 열기");

    // 커튼 복귀 트랜지션 종료 후 원래 스크롤 위치로 매끄럽게 복원
    closeTimer = setTimeout(() => {
      document.body.classList.remove("is-nav-locked");
      window.scrollTo({ top: savedScrollY, behavior: "instant" });
      lastScrollY = savedScrollY;
      closeTimer = null;
    }, 560);
  };

  menuBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (document.body.classList.contains("is-nav-open")) closeMenu();
    else openMenu();
  });

  // 커튼이 열린 상태에서 아래로 내려간 본문 영역 클릭 시 닫기
  pageWrap.addEventListener("click", () => {
    if (document.body.classList.contains("is-nav-open")) {
      closeMenu();
    }
  });

  navLinks.forEach((link) => {
    const href = link.getAttribute("href");
    if (href && window.location.pathname.endsWith(href)) {
      link.classList.add("is-active");
    }
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && document.body.classList.contains("is-nav-open")) {
      closeMenu();
    }
  });

  initBackToTop();
  initDisabledLinks();
}

// 임시 비활성화된 타 페이지 이동 링크 클릭 차단
function initDisabledLinks() {
  document.addEventListener("click", (e) => {
    const disabledLink = e.target.closest("a[data-disabled-link]");
    if (disabledLink) {
      e.preventDefault();
    }
  });
}

// 스크롤 다운 시 우측 하단 Top 버튼 노출 및 클릭 시 상단으로 부드럽게 이동
function initBackToTop() {
  const topBtn = document.querySelector(".wh-back-to-top");
  if (!topBtn) return;

  // .page-wrap의 transform 컨테이닝 블록 영향 없이 뷰포트 기준 fixed 고정되도록 body 직계로 이동
  if (topBtn.parentElement !== document.body) {
    document.body.appendChild(topBtn);
  }

  const updateVisibility = () => {
    topBtn.classList.toggle("is-visible", window.scrollY > 120);
  };

  window.addEventListener("scroll", updateVisibility, { passive: true });
  updateVisibility();

  topBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}
