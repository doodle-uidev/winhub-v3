/**
 * Contact 페이지 인터랙션 스크립트 (문의 폼 / EmailJS / 카카오맵)
 */
import { initHeaderGnb } from "../common/gnb.js";

const KAKAO_APP_KEY = "23c46de86bb70cdce2502d7d213bd765";
const EMAILJS_PUBLIC_KEY = "KP61W9VFSlI9aXaqE";
const EMAILJS_SERVICE_ID = "service_9s8v415";
const EMAILJS_TEMPLATE_ID = "template_xwc8u4g";

/* 지축역 에이스하이엔드타워 정확한 기본 좌표 (지오코딩 폴백) */
const OFFICE_ADDRESS = "경기도 고양시 덕양구 동축로 60";
const OFFICE_COORDS = { lat: 37.64615, lng: 126.91548 };

/* 다크 모노크롬 핀 마커 SVG 데이터 URI */
const MARKER_SVG =
  "data:image/svg+xml;charset=UTF-8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="38" height="48" viewBox="0 0 38 48" fill="none">' +
      '<path d="M19 2C9.611 2 2 9.611 2 19c0 12.1 17 27 17 27s17-14.9 17-27C36 9.611 28.389 2 19 2z" fill="#151515" stroke="#ffffff" stroke-width="2.5"/>' +
      '<circle cx="19" cy="19" r="6" fill="#ffffff"/>' +
    "</svg>"
  );

/* 스크롤 다운 버튼 부드러운 이동 및 스크롤 시 숨김 트랜지션 */
function initScrollDown() {
  const scrollBtn = document.getElementById("contact-scroll-btn");
  const target = document.getElementById("sec-inquiry");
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

/* 문의 분야 칩 선택 + 슬라이딩 마스크 인디케이터 + 커스텀 드롭다운 + EmailJS 폼 전송 */
function initInquiryForm() {
  const chipsWrap = document.querySelector(".contact-chips");
  const chips = document.querySelectorAll(".contact-chip");
  const categoryInput = document.getElementById("contact-category");
  const typeSelect = document.getElementById("contact-type");
  const form = document.getElementById("contact-inquiry-form");
  const statusEl = document.getElementById("contact-form-status");
  const submitBtn = form?.querySelector(".contact-submit");

  if (chipsWrap && chips.length) {
    let indicator = chipsWrap.querySelector(".contact-chips__indicator");
    if (!indicator) {
      indicator = document.createElement("span");
      indicator.className = "contact-chips__indicator";
      indicator.setAttribute("aria-hidden", "true");
      chipsWrap.prepend(indicator);
    }
    chipsWrap.classList.add("has-indicator");

    const moveIndicator = (targetChip, animate = true) => {
      if (!targetChip) return;
      if (!animate) {
        indicator.style.transition = "none";
      }
      indicator.style.width = `${targetChip.offsetWidth}px`;
      indicator.style.height = `${targetChip.offsetHeight}px`;
      indicator.style.transform = `translate3d(${targetChip.offsetLeft}px, ${targetChip.offsetTop}px, 0)`;
      if (!animate) {
        indicator.offsetHeight;
        indicator.style.transition = "";
      }
    };

    const navWrap = document.querySelector(".contact-chips-nav");
    const navTrack = navWrap?.querySelector(".contact-chips-nav__track");
    const navThumb = navWrap?.querySelector(".contact-chips-nav__thumb");

    const syncChipsNav = () => {
      if (!navWrap || !navTrack || !navThumb) return;
      const maxScroll = chipsWrap.scrollWidth - chipsWrap.clientWidth;
      if (maxScroll <= 2) {
        navWrap.classList.add("is-hidden");
        return;
      }
      navWrap.classList.remove("is-hidden");
      const trackW = navTrack.clientWidth;
      const ratio = chipsWrap.clientWidth / chipsWrap.scrollWidth;
      const thumbW = Math.max(14, Math.min(Math.round(trackW * 0.55), Math.round(trackW * ratio)));
      const maxTravel = Math.max(0, trackW - thumbW);
      const progress = Math.max(0, Math.min(1, chipsWrap.scrollLeft / maxScroll));
      navThumb.style.width = `${thumbW}px`;
      navThumb.style.transform = `translate3d(${(maxTravel * progress).toFixed(2)}px, 0, 0)`;
    };

    const initialActive = chipsWrap.querySelector(".contact-chip.is-active") || chips[0];
    moveIndicator(initialActive, false);
    syncChipsNav();

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        const current = chipsWrap.querySelector(".contact-chip.is-active");
        if (current) moveIndicator(current, false);
        syncChipsNav();
      });
    }

    chipsWrap.addEventListener("scroll", syncChipsNav, { passive: true });

    if (navTrack && navThumb) {
      const scrollToTrackClientX = (clientX) => {
        const maxScroll = chipsWrap.scrollWidth - chipsWrap.clientWidth;
        if (maxScroll <= 0) return;
        const rect = navTrack.getBoundingClientRect();
        const thumbW = navThumb.offsetWidth || 20;
        const maxTravel = Math.max(1, rect.width - thumbW);
        const rawX = clientX - rect.left - thumbW / 2;
        const ratio = Math.max(0, Math.min(1, rawX / maxTravel));
        chipsWrap.scrollLeft = ratio * maxScroll;
      };

      let draggingNav = false;
      navTrack.addEventListener("pointerdown", (e) => {
        draggingNav = true;
        navTrack.setPointerCapture?.(e.pointerId);
        scrollToTrackClientX(e.clientX);
      });
      navTrack.addEventListener("pointermove", (e) => {
        if (!draggingNav) return;
        scrollToTrackClientX(e.clientX);
      });
      const stopDrag = () => {
        draggingNav = false;
      };
      navTrack.addEventListener("pointerup", stopDrag);
      navTrack.addEventListener("pointercancel", stopDrag);
    }

    window.addEventListener(
      "resize",
      () => {
        const current = chipsWrap.querySelector(".contact-chip.is-active");
        if (current) moveIndicator(current, false);
        syncChipsNav();
      },
      { passive: true }
    );

    chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        chips.forEach((c) => c.classList.remove("is-active"));
        chip.classList.add("is-active");
        if (categoryInput) {
          categoryInput.value = chip.dataset.category || "";
        }
        if (chipsWrap.scrollWidth > chipsWrap.clientWidth) {
          chip.scrollIntoView({ behavior: "smooth", inline: "nearest", block: "nearest" });
        }
        window.requestAnimationFrame(() => moveIndicator(chip, true));
      });
    });
  }

  /* 커스텀 드롭다운 UI (원본 #contact-type 셀렉트와 1:1 동기화) */
  let resetDropdown = null;
  if (typeSelect && typeSelect.parentElement && !typeSelect.parentElement.querySelector(".contact-dropdown")) {
    const fieldWrap = typeSelect.parentElement;
    fieldWrap.classList.add("contact-field--has-dropdown");

    const placeholderOpt = typeSelect.querySelector('option[value=""]');
    const placeholderText = placeholderOpt ? placeholderOpt.textContent.trim() : "문의 목적";
    const options = Array.from(typeSelect.options).filter((opt) => opt.value !== "");

    const dropdown = document.createElement("div");
    dropdown.className = "contact-dropdown";

    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "contact-dropdown__trigger is-placeholder";
    trigger.setAttribute("aria-haspopup", "listbox");
    trigger.setAttribute("aria-expanded", "false");

    const triggerLabel = document.createElement("span");
    triggerLabel.textContent = placeholderText;

    const arrowSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    arrowSvg.setAttribute("class", "contact-select__arrow");
    arrowSvg.setAttribute("viewBox", "0 0 20 12");
    arrowSvg.setAttribute("fill", "none");
    arrowSvg.setAttribute("aria-hidden", "true");
    arrowSvg.innerHTML =
      '<path d="M2 2L10 10L18 2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />';

    trigger.appendChild(triggerLabel);
    trigger.appendChild(arrowSvg);

    const menu = document.createElement("ul");
    menu.className = "contact-dropdown__menu";
    menu.setAttribute("role", "listbox");
    menu.setAttribute("aria-label", placeholderText);

    const optionButtons = options.map((opt) => {
      const li = document.createElement("li");
      li.setAttribute("role", "presentation");

      const optBtn = document.createElement("button");
      optBtn.type = "button";
      optBtn.className = "contact-dropdown__option";
      optBtn.setAttribute("role", "option");
      optBtn.setAttribute("aria-selected", "false");
      optBtn.dataset.value = opt.value;

      const textSpan = document.createElement("span");
      textSpan.textContent = opt.textContent.trim();

      const checkSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      checkSvg.setAttribute("class", "contact-dropdown__check");
      checkSvg.setAttribute("viewBox", "0 0 16 16");
      checkSvg.setAttribute("fill", "none");
      checkSvg.setAttribute("aria-hidden", "true");
      checkSvg.innerHTML =
        '<path d="M3 8.5L6.5 12L13 4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />';

      optBtn.appendChild(textSpan);
      optBtn.appendChild(checkSvg);

      optBtn.addEventListener("click", () => {
        typeSelect.value = opt.value;
        typeSelect.dispatchEvent(new Event("change", { bubbles: true }));
        triggerLabel.textContent = opt.textContent.trim();
        trigger.classList.remove("is-placeholder");
        optionButtons.forEach((btn) => {
          const selected = btn === optBtn;
          btn.classList.toggle("is-selected", selected);
          btn.setAttribute("aria-selected", selected ? "true" : "false");
        });
        closeMenu();
        trigger.focus();
      });

      li.appendChild(optBtn);
      menu.appendChild(li);
      return optBtn;
    });

    const closeMenu = () => {
      dropdown.classList.remove("is-open");
      fieldWrap.classList.remove("is-dropdown-open");
      trigger.setAttribute("aria-expanded", "false");
    };

    const openMenu = () => {
      dropdown.classList.add("is-open");
      fieldWrap.classList.add("is-dropdown-open");
      trigger.setAttribute("aria-expanded", "true");
    };

    trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      if (dropdown.classList.contains("is-open")) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    dropdown.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeMenu();
        trigger.focus();
      } else if (e.key === "ArrowDown" && !dropdown.classList.contains("is-open")) {
        e.preventDefault();
        openMenu();
        optionButtons[0]?.focus();
      }
    });

    document.addEventListener("click", (e) => {
      if (!dropdown.contains(e.target)) {
        closeMenu();
      }
    });

    typeSelect.addEventListener("invalid", (e) => {
      e.preventDefault();
      openMenu();
      trigger.focus();
    });

    resetDropdown = () => {
      triggerLabel.textContent = placeholderText;
      trigger.classList.add("is-placeholder");
      optionButtons.forEach((btn) => {
        btn.classList.remove("is-selected");
        btn.setAttribute("aria-selected", "false");
      });
      closeMenu();
    };

    dropdown.appendChild(trigger);
    dropdown.appendChild(menu);
    fieldWrap.appendChild(dropdown);
  }

  if (!form) return;

  const nameInput = document.getElementById("contact-name");
  const companyInput = document.getElementById("contact-company");
  const phoneInput = document.getElementById("contact-phone");
  const emailInput = document.getElementById("contact-email");
  const messageInput = document.getElementById("contact-message");
  const dropdownTrigger = form.querySelector(".contact-dropdown__trigger");

  const clearInvalid = (el) => {
    if (el) el.classList.remove("is-invalid");
  };

  [nameInput, companyInput, phoneInput, emailInput, messageInput].forEach((input) => {
    input?.addEventListener("input", () => {
      clearInvalid(input);
      if (statusEl?.classList.contains("is-error")) {
        statusEl.textContent = "";
        statusEl.classList.remove("is-error");
      }
    });
  });

  typeSelect?.addEventListener("change", () => {
    clearInvalid(dropdownTrigger);
    if (statusEl?.classList.contains("is-error")) {
      statusEl.textContent = "";
      statusEl.classList.remove("is-error");
    }
  });

  const validateForm = () => {
    const fields = [nameInput, companyInput, phoneInput, emailInput, dropdownTrigger, messageInput];
    fields.forEach(clearInvalid);

    const nameVal = nameInput?.value.trim() || "";
    const companyVal = companyInput?.value.trim() || "";
    const phoneVal = phoneInput?.value.trim() || "";
    const emailVal = emailInput?.value.trim() || "";
    const typeVal = typeSelect?.value.trim() || "";
    const messageVal = messageInput?.value.trim() || "";

    const digitsCount = phoneVal.replace(/\D/g, "").length;
    const phonePattern = /^[0-9+\-\s()]{8,20}$/;
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    let invalidTarget = null;
    let errorMsg = "";

    if (!nameVal) {
      invalidTarget = nameInput;
      errorMsg = "성함을 입력해 주세요.";
    } else if (!companyVal) {
      invalidTarget = companyInput;
      errorMsg = "회사명을 입력해 주세요.";
    } else if (!phoneVal || !phonePattern.test(phoneVal) || digitsCount < 8) {
      invalidTarget = phoneInput;
      errorMsg = "올바른 연락처를 입력해 주세요. (숫자 8자리 이상)";
    } else if (!emailVal || !emailPattern.test(emailVal)) {
      invalidTarget = emailInput;
      errorMsg = "올바른 이메일 주소를 입력해 주세요.";
    } else if (!typeVal) {
      invalidTarget = dropdownTrigger || typeSelect;
      errorMsg = "문의 목적을 선택해 주세요.";
    } else if (messageVal.length < 5) {
      invalidTarget = messageInput;
      errorMsg = "문의 내용을 5자 이상 입력해 주세요.";
    }

    if (invalidTarget) {
      invalidTarget.classList.add("is-invalid");
      invalidTarget.focus?.();
      if (statusEl) {
        statusEl.classList.add("is-error");
        statusEl.textContent = errorMsg;
      }
      return false;
    }

    return true;
  };

  if (window.emailjs && typeof window.emailjs.init === "function") {
    window.emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!statusEl || !submitBtn) return;

    if (!validateForm()) return;

    statusEl.classList.remove("is-error");
    statusEl.textContent = "문의 내용을 전송하고 있습니다...";
    submitBtn.disabled = true;
    submitBtn.classList.add("is-loading");

    try {
      if (window.emailjs && typeof window.emailjs.sendForm === "function") {
        await window.emailjs.sendForm(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, form, {
          publicKey: EMAILJS_PUBLIC_KEY,
        });
        statusEl.textContent = "문의가 정상적으로 접수되었습니다. 담당자(torouso@winhub.co.kr)가 확인 후 빠르게 연락드리겠습니다.";
        form.reset();
        if (resetDropdown) resetDropdown();
      } else {
        statusEl.textContent = "문의가 접수되었습니다. 빠른 상담이 필요하시면 torouso@winhub.co.kr 로 연락해 주세요.";
      }
    } catch (err) {
      console.error("EmailJS send error:", err?.status, err?.text || err);
      statusEl.classList.add("is-error");
      statusEl.textContent = "전송 중 문제가 발생했습니다. Tel. 031-998-1815 또는 torouso@winhub.co.kr 로 문의해 주세요.";
    } finally {
      submitBtn.disabled = false;
      submitBtn.classList.remove("is-loading");
    }
  });
}

/* 카카오맵 동적 로드 및 초기화 (v2 로직 유지) */
function loadKakaoSdk() {
  if (window.kakao && window.kakao.maps) {
    return Promise.resolve(window.kakao.maps);
  }

  return new Promise((resolve, reject) => {
    const existing = document.querySelector('script[src*="dapi.kakao.com/v2/maps/sdk.js"]');
    if (existing) {
      existing.addEventListener("load", () => resolve(window.kakao?.maps));
      existing.addEventListener("error", reject);
      return;
    }

    const script = document.createElement("script");
    script.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${KAKAO_APP_KEY}&libraries=services&autoload=false`;
    script.async = true;
    script.onload = () => resolve(window.kakao?.maps);
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

function renderKakaoMapInstance(maps, container, coords, zoomInBtn, zoomOutBtn) {
  const center = new maps.LatLng(coords.lat, coords.lng);
  const map = new maps.Map(container, {
    center,
    level: 3,
  });

  const directionsUrl = `https://map.kakao.com/link/to/${encodeURIComponent("WINHUB 본사 (에이스하이엔드타워 지축역)")},${coords.lat},${coords.lng}`;
  const overlayEl = document.createElement("div");
  overlayEl.className = "contact-map-popup";
  overlayEl.innerHTML = `
    <div class="contact-map-popup__title">WINHUB 본사</div>
    <div class="contact-map-popup__addr">에이스하이엔드타워 지축역 309호</div>
    <a href="${directionsUrl}" target="_blank" rel="noopener noreferrer" class="contact-map-popup__link">
      <span>카카오맵 길찾기</span>
      <span aria-hidden="true">→</span>
    </a>
  `;

  const overlay = new maps.CustomOverlay({
    content: overlayEl,
    position: center,
    yAnchor: 1.48,
    clickable: true,
  });

  let isOpen = false;
  let pinBtnRef = null;
  const closePopup = () => {
    if (!isOpen) return;
    overlay.setMap(null);
    isOpen = false;
  };
  const togglePopup = (e) => {
    if (e) e.stopPropagation();
    if (isOpen) {
      closePopup();
    } else {
      overlay.setMap(map);
      isOpen = true;
    }
  };

  overlayEl.addEventListener("click", (e) => {
    e.stopPropagation();
  });

  maps.event.addListener(map, "click", closePopup);
  document.addEventListener("click", (e) => {
    if (!isOpen) return;
    if (overlayEl.contains(e.target) || (pinBtnRef && pinBtnRef.contains(e.target))) return;
    closePopup();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closePopup();
  });

  if (zoomInBtn) {
    zoomInBtn.addEventListener("click", () => {
      map.setLevel(Math.max(1, map.getLevel() - 1));
    });
  }

  if (zoomOutBtn) {
    zoomOutBtn.addEventListener("click", () => {
      map.setLevel(Math.min(14, map.getLevel() + 1));
    });
  }

  window.addEventListener(
    "resize",
    () => {
      map.relayout();
      map.setCenter(center);
    },
    { passive: true }
  );

  /* 액센트 블루 마커 + 대중교통 경로 SVG 투영 레이어 */
  const transitItems = document.querySelectorAll("[data-transit-route]");
  const mapWrapper = container.closest(".contact-map") || container.parentElement;
  if (!mapWrapper) return;

  const svgNS = "http://www.w3.org/2000/svg";
  const routeSvg = document.createElementNS(svgNS, "svg");
  routeSvg.setAttribute("class", "contact-map__route-svg");
  routeSvg.setAttribute("aria-hidden", "true");
  routeSvg.innerHTML = `
    <defs>
      <marker id="wh-route-arrow-subway" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto">
        <polygon points="0,1.2 8.5,5 0,8.8" fill="#ef4444" />
      </marker>
      <marker id="wh-route-arrow-bus" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto">
        <polygon points="0,1.2 8.5,5 0,8.8" fill="#1a56db" />
      </marker>
    </defs>
  `;

  const routePathEl = document.createElementNS(svgNS, "path");
  routePathEl.setAttribute("class", "contact-map__route-path");
  routeSvg.appendChild(routePathEl);
  mapWrapper.appendChild(routeSvg);

  const pinBtn = document.createElement("button");
  pinBtnRef = pinBtn;
  pinBtn.type = "button";
  pinBtn.className = "contact-map__pin";
  pinBtn.setAttribute("aria-label", "WINHUB 본사 위치 마커");
  pinBtn.innerHTML =
    '<svg viewBox="0 0 38 48" fill="none" aria-hidden="true">' +
      '<path d="M19 2C9.611 2 2 9.611 2 19c0 12.1 17 27 17 27s17-14.9 17-27C36 9.611 28.389 2 19 2z" fill="#1a56db"/>' +
      '<circle cx="19" cy="19" r="6" fill="#ffffff"/>' +
    "</svg>";
  pinBtn.addEventListener("click", togglePopup);
  mapWrapper.appendChild(pinBtn);

  const routes = {
    subway: {
      color: "#ef4444",
      badgeText: "3호선 지축역",
      duration: 850,
      level: 4,
      focusCenter: new maps.LatLng(coords.lat - 0.00045, coords.lng + 0.0029),
      waypoints: [
        { lat: 37.64802, lng: 126.91388 },
        { lat: 37.64628, lng: 126.91358 },
        { lat: 37.64545, lng: 126.91308 },
        { lat: 37.64512, lng: 126.91295 },
        { lat: 37.64565, lng: 126.91212 },
        { lat: 37.64642, lng: 126.91105 },
        { lat: 37.64718, lng: 126.90992 },
        { lat: 37.64768, lng: 126.90888 },
        { lat: 37.64778, lng: 126.90830 },
        { lat: coords.lat, lng: coords.lng },
      ],
    },
    bus: {
      color: "#1a56db",
      badgeText: "버스 정류장",
      badgeYAnchor: -0.35,
      duration: 550,
      level: 3,
      focusCenter: center,
      waypoints: [
        { lat: coords.lat - 0.00102, lng: coords.lng - 0.00018 },
        { lat: coords.lat - 0.00086, lng: coords.lng - 0.00034 },
        { lat: coords.lat - 0.00024, lng: coords.lng + 0.00004 },
        { lat: coords.lat, lng: coords.lng },
      ],
    },
  };

  let activeType = null;
  let activeBadge = null;
  let routeRafId = null;
  let currentProgress = 0;

  const projectPathD = (waypoints) => {
    const proj = map.getProjection();
    if (!proj) return "";
    const pts = waypoints.map((wp) => proj.containerPointFromCoords(new maps.LatLng(wp.lat, wp.lng)));
    return pts.map((pt, idx) => `${idx === 0 ? "M" : "L"}${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`).join(" ");
  };

  const syncMapOverlays = () => {
    const proj = map.getProjection();
    if (!proj) return;

    const pinPt = proj.containerPointFromCoords(center);
    pinBtn.style.left = `${pinPt.x.toFixed(1)}px`;
    pinBtn.style.top = `${pinPt.y.toFixed(1)}px`;

    if (!activeType) return;
    const config = routes[activeType];
    const d = projectPathD(config.waypoints);
    if (!d) return;
    routePathEl.setAttribute("d", d);
    const totalLen = routePathEl.getTotalLength();
    routePathEl.style.strokeDasharray = `${totalLen}`;
    routePathEl.style.strokeDashoffset = `${totalLen * (1 - currentProgress)}`;
  };

  maps.event.addListener(map, "center_changed", syncMapOverlays);
  maps.event.addListener(map, "zoom_changed", syncMapOverlays);
  maps.event.addListener(map, "drag", syncMapOverlays);
  maps.event.addListener(map, "bounds_changed", syncMapOverlays);
  maps.event.addListener(map, "tilesloaded", syncMapOverlays);
  syncMapOverlays();

  const clearRoute = (restoreView = false) => {
    activeType = null;
    currentProgress = 0;
    if (routeRafId) {
      window.cancelAnimationFrame(routeRafId);
      routeRafId = null;
    }
    routePathEl.removeAttribute("d");
    routePathEl.removeAttribute("marker-end");
    routePathEl.style.strokeDasharray = "";
    routePathEl.style.strokeDashoffset = "";
    if (activeBadge) {
      activeBadge.setMap(null);
      activeBadge = null;
    }
    if (restoreView) {
      if (map.getLevel() !== 3) map.setLevel(3);
      map.panTo(center);
    }
  };

  const drawRoute = (type) => {
    const config = routes[type];
    if (!config) return;

    clearRoute(false);
    activeType = type;
    currentProgress = 0;

    if (map.getLevel() !== config.level) {
      map.setLevel(config.level);
    }
    map.panTo(config.focusCenter);

    const startLatLng = new maps.LatLng(config.waypoints[0].lat, config.waypoints[0].lng);
    const badgeEl = document.createElement("div");
    badgeEl.className = `contact-map-route-badge contact-map-route-badge--${type}`;
    badgeEl.textContent = config.badgeText;

    activeBadge = new maps.CustomOverlay({
      content: badgeEl,
      position: startLatLng,
      yAnchor: config.badgeYAnchor ?? 1.35,
      zIndex: 5,
    });
    activeBadge.setMap(map);

    routePathEl.setAttribute("stroke", config.color);
    routePathEl.removeAttribute("marker-end");
    syncMapOverlays();

    const startTime = performance.now();
    const step = (now) => {
      if (!activeType) return;
      const raw = Math.min(1, (now - startTime) / config.duration);
      currentProgress = 1 - Math.pow(1 - raw, 3);
      syncMapOverlays();

      if (raw < 1) {
        routeRafId = window.requestAnimationFrame(step);
      } else {
        routePathEl.setAttribute("marker-end", `url(#wh-route-arrow-${type})`);
        routeRafId = null;
      }
    };

    routeRafId = window.requestAnimationFrame(step);
  };

  transitItems.forEach((item) => {
    const routeType = item.getAttribute("data-transit-route");
    item.addEventListener("mouseenter", () => {
      item.classList.add("is-active");
      drawRoute(routeType);
    });
    item.addEventListener("mouseleave", () => {
      item.classList.remove("is-active");
      clearRoute(true);
    });
    item.addEventListener("focus", () => {
      item.classList.add("is-active");
      drawRoute(routeType);
    });
    item.addEventListener("blur", () => {
      item.classList.remove("is-active");
      clearRoute(true);
    });
  });
}

async function initKakaoMap() {
  const container = document.getElementById("kakao-map");
  const zoomInBtn = document.getElementById("wh-map-zoom-in");
  const zoomOutBtn = document.getElementById("wh-map-zoom-out");
  if (!container) return;

  try {
    const maps = await loadKakaoSdk();
    if (!maps || typeof maps.load !== "function") return;

    maps.load(() => {
      if (maps.services && typeof maps.services.Geocoder === "function") {
        const geocoder = new maps.services.Geocoder();
        geocoder.addressSearch(OFFICE_ADDRESS, (result, status) => {
          if (status === maps.services.Status.OK && result[0]) {
            renderKakaoMapInstance(
              maps,
              container,
              { lat: parseFloat(result[0].y), lng: parseFloat(result[0].x) },
              zoomInBtn,
              zoomOutBtn
            );
          } else {
            renderKakaoMapInstance(maps, container, OFFICE_COORDS, zoomInBtn, zoomOutBtn);
          }
        });
      } else {
        renderKakaoMapInstance(maps, container, OFFICE_COORDS, zoomInBtn, zoomOutBtn);
      }
    });
  } catch (err) {
    /* SDK 로드 실패 시 하단 정적 맵 fallback 이미지 노출 */
    console.warn("Kakao Map fallback active:", err);
  }
}

/* 섹션 스크롤 등장 애니메이션 (display: contents 컬럼 대응 + 우측 협업 프로세스는 최초 1회만 실행) */
function initScrollReveal() {
  const inquirySection = document.getElementById("sec-inquiry");
  const formCol = document.querySelector(".contact-form-col");
  const processCol = document.querySelector(".contact-process-col");
  const locationEls = document.querySelectorAll(".contact-location .contact-reveal");

  const revealInquiry = (isInView) => {
    if (formCol) {
      formCol.classList.toggle("is-visible", isInView);
    }
    if (processCol) {
      processCol.classList.toggle("is-visible", isInView);
    }
  };

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.target === inquirySection) {
            revealInquiry(entry.isIntersecting);
            return;
          }
          entry.target.classList.toggle("is-visible", entry.isIntersecting);
        });
      },
      { threshold: 0.05, rootMargin: "0px 0px -20px 0px" }
    );

    if (inquirySection) {
      observer.observe(inquirySection);
      const rect = inquirySection.getBoundingClientRect();
      if (rect.top < window.innerHeight - 20 && rect.bottom > 0) {
        revealInquiry(true);
      }
    }

    locationEls.forEach((el) => {
      observer.observe(el);
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight - 20 && rect.bottom > 0) {
        el.classList.add("is-visible");
      }
    });
  } else {
    revealInquiry(true);
    locationEls.forEach((el) => el.classList.add("is-visible"));
  }
}

/* 히어로 보케 캔버스 (야간 스카이라인·석양 톤, 9.5초 시점 페이드인 후 12초 정지 프레임 위 부유) */
function initHeroBokeh() {
  const hero = document.querySelector(".contact-hero");
  const canvas = hero?.querySelector(".contact-hero__bokeh");
  const video = hero?.querySelector(".contact-hero__bg-video");
  if (!hero || !canvas) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const palette = [
    [232, 168, 96],  // 석양 웜 앰버
    [242, 194, 128], // 도시 야경 골드
    [142, 178, 224], // 트와일라이트 블루
    [204, 218, 236], // 은은한 미스트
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
      if (video.currentTime >= 9.5 || video.ended) {
        video.removeEventListener("timeupdate", onTimeUpdate);
        activateBokeh();
      }
    };
    video.addEventListener("timeupdate", onTimeUpdate);
    video.addEventListener("ended", activateBokeh, { once: true });
    window.setTimeout(activateBokeh, 9500);
  } else {
    window.setTimeout(activateBokeh, 9500);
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

export function initContactPage() {
  const secInquiry = document.getElementById("sec-inquiry");
  if (secInquiry) {
    if (secInquiry.dataset.contactInit === "1") return;
    secInquiry.dataset.contactInit = "1";
  }
  initHeroBokeh();
  initScrollReveal();
  initScrollDown();
  initInquiryForm();
  initKakaoMap();
}

const bootContactPage = () => {
  initHeaderGnb();
  initContactPage();
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootContactPage);
} else {
  bootContactPage();
}
