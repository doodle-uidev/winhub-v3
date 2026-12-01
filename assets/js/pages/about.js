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

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      buttons.forEach((b) => {
        b.classList.remove("is-active");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("is-active");
      btn.setAttribute("aria-pressed", "true");
      renderDetail(btn.dataset.domain, btn.dataset.index || "0");
    });
  });
}

function initHistorySlider() {
  const track = document.querySelector(".history-track");
  const prevBtn = document.querySelector(".history-btn--prev");
  const nextBtn = document.querySelector(".history-btn--next");
  const items = document.querySelectorAll(".history-item");

  if (!track || !prevBtn || !nextBtn || !items.length) return;

  // 기본 활성 항목은 가운데(2번째: 2019)로 시작하고, 좌우 이동 시 활성 항목이 중앙에 위치
  let activeIndex = items.length > 1 ? 1 : 0;
  const maxIndex = items.length - 1;

  const update = () => {
    const itemWidth = items[0].getBoundingClientRect().width;
    const gap = parseFloat(getComputedStyle(track).gap) || 0;
    const offset = (1 - activeIndex) * (itemWidth + gap);
    track.style.transform = `translateX(${offset}px)`;
    items.forEach((item, i) => item.classList.toggle("is-active", i === activeIndex));
    prevBtn.disabled = activeIndex === 0;
    nextBtn.disabled = activeIndex >= maxIndex;
  };

  prevBtn.addEventListener("click", () => {
      if (activeIndex > 0) {
        activeIndex -= 1;
        update();
      }
    });

  nextBtn.addEventListener("click", () => {
      if (activeIndex < maxIndex) {
        activeIndex += 1;
        update();
      }
    });

  items.forEach((item, i) => {
    item.addEventListener("click", () => {
      if (activeIndex === i) return;
      activeIndex = i;
      update();
    });
  });

  window.addEventListener("resize", update);
  update();
}

function initAnchorTabs() {
  const links = document.querySelectorAll(".about-tabs__link");
  const sections = [...links]
    .map((l) => document.querySelector(l.getAttribute("href")))
    .filter(Boolean);

  if (!links.length || !sections.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((link) => {
          link.classList.toggle("is-active", link.getAttribute("href") === `#${entry.target.id}`);
        });
      });
    },
    { rootMargin: "-35% 0px -55% 0px" }
  );

  sections.forEach((sec) => observer.observe(sec));
}

document.addEventListener("DOMContentLoaded", () => {
  initHeaderGnb();
  initDomainTabs();
  initHistorySlider();
  initAnchorTabs();
});
