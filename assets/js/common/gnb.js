// 공통 헤더 스크롤 방향 감지(다운 숨김 / 업 노출) 및 v2 커튼 플로우 GNB 제어

/* 전 페이지 공통 스마트 로더 (200ms 이상 지연 시에만 노출, 220ms 최소 표시로 깜빡임 방지) */
function getGlobalLoader() {
  if (window.whLoader) return window.whLoader;

  let loaderEl = document.querySelector(".wh-loader");
  if (!loaderEl) {
    loaderEl = document.createElement("div");
    loaderEl.className = "wh-loader";
    loaderEl.setAttribute("role", "status");
    loaderEl.setAttribute("aria-live", "polite");
    loaderEl.setAttribute("aria-label", "페이지 로딩 중");
    loaderEl.innerHTML = `
      <div class="wh-loader__bar" aria-hidden="true"></div>
      <div class="wh-loader__pill" aria-hidden="true">
        <span class="wh-loader__dots">
          <span class="wh-loader__dot wh-loader__dot--1"></span>
          <span class="wh-loader__dot wh-loader__dot--2"></span>
          <span class="wh-loader__dot wh-loader__dot--3"></span>
        </span>
        <span class="wh-loader__text">LOADING</span>
      </div>
    `;
    document.body.appendChild(loaderEl);
  }

  let pending = 0;
  let showTimer = null;
  let hideTimer = null;
  let shownAt = 0;

  const show = (delayMs = 200) => {
    pending += 1;
    if (hideTimer) {
      clearTimeout(hideTimer);
      hideTimer = null;
    }
    if (loaderEl.classList.contains("is-active") || showTimer) return;

    showTimer = window.setTimeout(() => {
      showTimer = null;
      if (pending > 0) {
        shownAt = performance.now();
        loaderEl.classList.add("is-active");
      }
    }, delayMs);
  };

  const hide = () => {
    pending = Math.max(0, pending - 1);
    if (pending > 0) return;

    if (showTimer) {
      clearTimeout(showTimer);
      showTimer = null;
    }

    if (!loaderEl.classList.contains("is-active")) return;

    const elapsed = performance.now() - shownAt;
    const remaining = Math.max(0, 220 - elapsed);
    hideTimer = window.setTimeout(() => {
      hideTimer = null;
      if (pending === 0) {
        loaderEl.classList.remove("is-active");
      }
    }, remaining);
  };

  const track = async (promiseOrFn, delayMs = 200) => {
    show(delayMs);
    try {
      return await (typeof promiseOrFn === "function" ? promiseOrFn() : promiseOrFn);
    } finally {
      hide();
    }
  };

  window.whLoader = { show, hide, track };
  return window.whLoader;
}

export function initHeaderGnb() {
  if (document.body.dataset.whGnbInit === "1") return;
  document.body.dataset.whGnbInit = "1";

  const header = document.querySelector(".site-header");
  const menuBtn = document.querySelector(".site-header__menu-btn");
  const curtain = document.getElementById("gnb-curtain");
  const pageWrap = document.querySelector(".page-wrap");
  const navLinks = document.querySelectorAll(".gnb-curtain__link");

  if (!header || !menuBtn || !curtain || !pageWrap) return;

  const whLoader = getGlobalLoader();

  const normalizePath = (p) => (p === "/" ? "/index.html" : p);
  let activePath = normalizePath(window.location.pathname);
  let activeSearch = window.location.search;

  // 브라우저 기본 스크롤 복원이 커튼 전환/스크롤 잠금과 충돌하지 않도록 수동 제어
  if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
  }

  const initHistState = history.state && typeof history.state === "object" ? history.state : {};
  let currentNavIdx = typeof initHistState.whNavIdx === "number" ? initHistState.whNavIdx : 0;
  if (typeof initHistState.whNavIdx !== "number") {
    history.replaceState({ ...initHistState, whNavIdx: currentNavIdx }, "", window.location.href);
  }
  let pendingPopstate = null;

  // 전환 시 상단 다크 영역에 노출되는 페이지명 롤링 배너
  const pageInfo = document.createElement("div");
  pageInfo.className = "wh-page-info";
  pageInfo.setAttribute("aria-hidden", "true");
  pageInfo.innerHTML = `
    <div class="wh-page-info__wrap">
      <div class="wh-page-info__inner">
        <div class="wh-page-info__row" data-page-from>Home</div>
        <div class="wh-page-info__row" data-page-to>Home</div>
      </div>
    </div>
  `;
  document.body.insertBefore(pageInfo, pageWrap);

  const pageInfoInner = pageInfo.querySelector(".wh-page-info__inner");
  const pageFromEl = pageInfo.querySelector("[data-page-from]");
  const pageToEl = pageInfo.querySelector("[data-page-to]");

  const getPageLabel = (pathname) => {
    const p = pathname.toLowerCase();
    if (p.includes("about")) return "About Us";
    if (p.includes("works")) return "Works";
    if (p.includes("contact")) return "Contact Us";
    if (p.includes("policy-terms")) return "이용약관";
    if (p.includes("policy-privacy")) return "개인정보처리방침";
    if (p.includes("policy-email")) return "이메일주소무단수집거부";
    if (p.includes("policy")) return "Legal";
    return "Home";
  };

  let lastScrollY = window.scrollY;
  let savedScrollY = 0;
  let closeTimer = null;
  let videoResumeTimer = null;
  let isTransitioning = false;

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

  const pausePageVideos = () => {
    pageWrap.querySelectorAll("video").forEach((video) => {
      if (!video.paused && !video.ended) {
        video.dataset.pausedByMenu = "1";
        video.pause();
      }
    });
  };

  const resumePageVideos = (includeCurtain = false) => {
    if (document.body.classList.contains("is-nav-open") || isTransitioning) return;
    pageWrap.querySelectorAll("video").forEach((video) => {
      const isMenuPaused = video.dataset.pausedByMenu === "1";
      const isCurtainPending = includeCurtain && video.dataset.resumeAfterCurtain === "1";
      if (isMenuPaused || isCurtainPending) {
        delete video.dataset.pausedByMenu;
        delete video.dataset.resumeAfterCurtain;
        if (!video.ended) {
          video.play().catch(() => {});
        }
      }
    });
  };

  const openMenu = () => {
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
    if (videoResumeTimer) {
      clearTimeout(videoResumeTimer);
      videoResumeTimer = null;
    }

    pausePageVideos();

    // 현재 스크롤 위치를 보존한 채 page-wrap을 뷰포트에 고정 후 커튼 다운
    if (!document.body.classList.contains("is-nav-locked")) {
      savedScrollY = window.scrollY;
      document.body.classList.add("is-nav-locked");
      pageWrap.scrollTop = savedScrollY;
    }

    pageWrap.offsetHeight;
    document.body.classList.add("is-nav-open");

    curtain.removeAttribute("inert");
    curtain.setAttribute("aria-hidden", "false");
    menuBtn.setAttribute("aria-expanded", "true");
    menuBtn.setAttribute("aria-label", "전체 메뉴 닫기");
  };

  const closeMenu = () => {
    // 커튼 내부에 포커스가 남아 있으면 aria-hidden 경고가 발생하므로 먼저 포커스 이동
    if (curtain.contains(document.activeElement)) {
      menuBtn.focus({ preventScroll: true });
      if (curtain.contains(document.activeElement) && document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
    }

    document.body.classList.remove("is-nav-open");
    curtain.setAttribute("aria-hidden", "true");
    curtain.setAttribute("inert", "");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "전체 메뉴 열기");

    // 커튼 복귀 트랜지션 종료 후 원래 스크롤 위치로 매끄럽게 복원
    closeTimer = setTimeout(() => {
      document.body.classList.remove("is-nav-locked");
      window.scrollTo({ top: savedScrollY, behavior: "instant" });
      lastScrollY = savedScrollY;
      closeTimer = null;
      resumePageVideos();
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

  const getPageOrder = (pathname) => {
    const p = pathname.toLowerCase();
    if (p.includes("about")) return 1;
    if (p.includes("works")) return 2;
    if (p.includes("contact")) return 3;
    return 0;
  };

  const loadPageStylesheets = async (doc) => {
    const nextLinks = [...doc.querySelectorAll('link[rel="stylesheet"][href*="/assets/css/pages/"]')];
    const currentLinks = [...document.querySelectorAll('link[rel="stylesheet"][href*="/assets/css/pages/"]')];

    await Promise.all(
      nextLinks.map((link) => {
        const href = link.getAttribute("href");
        if (document.querySelector(`link[rel="stylesheet"][href="${href}"]`)) return Promise.resolve();
        return new Promise((resolve) => {
          const el = document.createElement("link");
          el.rel = "stylesheet";
          el.href = href;
          el.onload = resolve;
          el.onerror = resolve;
          document.head.appendChild(el);
        });
      })
    );

    return () => {
      currentLinks.forEach((link) => {
        const href = link.getAttribute("href");
        if (!nextLinks.some((n) => n.getAttribute("href") === href)) {
          link.remove();
        }
      });
    };
  };

  // 전 페이지 히어로·스크롤·CTA 버튼: 문자별 세로 플립(정방향/리버스) + 아이콘 지연값 설정
  const initHeroButtonAnimations = (root = document) => {
    const buttons = root.querySelectorAll(
      ".wh-hero__btn, .wh-hero__scroll, .index-cta__btn, .works-cta__btn"
    );
    buttons.forEach((btn) => {
      if (btn.dataset.btnFlipInit === "1") return;
      const textSpan = btn.querySelector("span");
      if (!textSpan || textSpan.querySelector(".wh-btn-flip")) return;

      const label = textSpan.textContent.trim();
      if (!label) return;
      btn.dataset.btnFlipInit = "1";
      textSpan.setAttribute("aria-label", label);
      textSpan.textContent = "";

      const flipWrap = document.createElement("span");
      flipWrap.className = "wh-btn-flip";
      flipWrap.setAttribute("aria-hidden", "true");

      const charNodes = [];
      [...label].forEach((ch) => {
        const charEl = document.createElement("span");
        if (ch === " ") {
          charEl.className = "wh-btn-flip__char is-space";
          charEl.innerHTML = "&nbsp;";
        } else {
          charEl.className = "wh-btn-flip__char";
          charEl.style.setProperty("--btn-char-idx", String(charNodes.length));
          charEl.innerHTML = `<span class="wh-btn-flip__track"><span>${ch}</span><span>${ch}</span></span>`;
          charNodes.push(charEl);
        }
        flipWrap.appendChild(charEl);
      });

      // 마우스 아웃 시 뒷글자부터 역순(리버스)으로 복귀하도록 역인덱스 부여
      const totalChars = charNodes.length;
      charNodes.forEach((el, idx) => {
        el.style.setProperty("--btn-char-rev", String(totalChars - 1 - idx));
      });

      textSpan.appendChild(flipWrap);
      btn.style.setProperty("--btn-icon-delay", `${Math.max(0, (totalChars - 1) * 28 + 120)}ms`);
    });
  };

  initHeroButtonAnimations(document);

  const runPageModule = async (pathname) => {
    const p = pathname.toLowerCase();
    try {
      if (p.includes("about")) {
        const mod = await import("../pages/about.js");
        mod.initAboutPage?.();
      } else if (p.includes("works-detail")) {
        const mod = await import("../pages/works-detail.js");
        mod.initWorksDetailPage?.();
      } else if (p.includes("works")) {
        const mod = await import("../pages/works.js");
        mod.initWorksPage?.();
      } else if (p.includes("contact")) {
        const mod = await import("../pages/contact.js");
        mod.initContactPage?.();
      } else {
        const mod = await import("../pages/index.js");
        mod.initIndexPage?.();
      }
      initHeroButtonAnimations(pageWrap);
    } catch (err) {
      console.error("Page module init error:", err);
    }
  };

  // v2 커튼 플로우 좌우 슬라이드 페이지 전환
  const navigateWithCurtain = async (e, href, pushHistory = true, popDirection = null) => {
    if (!href || href.startsWith("#")) return;
    if (e && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) return;

    const targetUrl = new URL(href, window.location.origin);
    const currentNorm = activePath;
    const targetNorm = normalizePath(targetUrl.pathname);

    if (targetNorm === currentNorm && targetUrl.search === activeSearch) {
      if (!targetUrl.hash) {
        if (e) e.preventDefault();
      }
      if (document.body.classList.contains("is-nav-open")) closeMenu();
      return;
    }

    if (e) e.preventDefault();
    if (isTransitioning) {
      if (!pushHistory) {
        pendingPopstate = { href: targetUrl.href, popDirection };
      }
      return;
    }
    isTransitioning = true;

    whLoader.show(200);
    let loaderReleased = false;
    const releaseLoader = () => {
      if (!loaderReleased) {
        loaderReleased = true;
        whLoader.hide();
      }
    };

    let html, doc, nextWrap, cleanupOldStyles;
    try {
      html = await fetchPageHtml(targetUrl.href);
      doc = new DOMParser().parseFromString(html, "text/html");
      nextWrap = doc.querySelector(".page-wrap");
      if (!nextWrap) throw new Error("Missing .page-wrap");

      cleanupOldStyles = await loadPageStylesheets(doc);

      // 전환 전 대상 페이지 데이터 사전 하이드레이션 (이동 후 2차 로딩·깜빡임 방지)
      const lowerTarget = targetNorm.toLowerCase();
      try {
        if (lowerTarget.includes("works-detail")) {
          const detailMod = await import("../pages/works-detail.js");
          await detailMod.prehydrateWorksDetail?.(nextWrap, targetUrl.href, doc);
        } else if (lowerTarget.includes("works")) {
          const worksMod = await import("../pages/works.js");
          await worksMod.prehydrateWorks?.(nextWrap);
        } else if (lowerTarget.endsWith("/index.html") || lowerTarget === "/") {
          const indexMod = await import("../pages/index.js");
          await indexMod.prehydrateIndex?.(nextWrap);
        }
      } catch {
        /* 사전 로드 실패 시 runPageModule 폴백 */
      }
    } catch (err) {
      console.error("Curtain pre-load failed:", err);
      releaseLoader();
      window.location.href = targetUrl.href;
      return;
    }

    releaseLoader();

    try {

      const wasMenuOpen = document.body.classList.contains("is-nav-open");
      const showPageInfo = !wasMenuOpen;
      const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

      // 1단계: 메뉴 외 경로(섹션 링크, 푸터, 브라우저 이전/다음 등)로 이동 시에만 메뉴 대신 페이지명 배너 노출
      if (showPageInfo) {
        document.body.classList.add("is-page-sliding");
        openMenu();
        await wait(560);

        pageFromEl.textContent = getPageLabel(currentNorm);
        pageToEl.textContent = getPageLabel(targetNorm);
        pageInfoInner.style.transition = "none";
        pageInfoInner.classList.remove("is-rolled");
        pageInfoInner.offsetHeight;
        pageInfoInner.style.transition = "";
        pageInfo.classList.add("is-visible");
      }

      // GNB 활성 표시 업데이트 (다음 오픈 시 반영)
      navLinks.forEach((l) => {
        const lHref = l.getAttribute("href");
        l.classList.toggle("is-active", Boolean(lHref && normalizePath(lHref) === targetNorm));
      });

      const clickedPrev = Boolean(e?.target?.closest?.("#wd-prev"));
      const isForward =
        typeof popDirection?.isForward === "boolean"
          ? popDirection.isForward
          : clickedPrev
            ? false
            : getPageOrder(targetNorm) >= getPageOrder(currentNorm);

      // 2단계: 좌우 슬라이드 스테이지 구성 및 실행
      const liveVideos = Array.from(pageWrap.querySelectorAll("video"));
      nextWrap.querySelectorAll("video").forEach((video) => {
        video.removeAttribute("autoplay");
        video.removeAttribute("poster");
        video.autoplay = false;
        video.preload = "auto";
        video.dataset.resumeAfterCurtain = "1";
      });

      document.querySelectorAll(".wh-slide-stage").forEach((el) => el.remove());

      const stage = document.createElement("div");
      stage.className = "wh-slide-stage";
      const track = document.createElement("div");
      track.className = "wh-slide-track";

      const currentPane = document.createElement("div");
      currentPane.className = "wh-slide-pane wh-slide-pane--frozen";
      currentPane.innerHTML = pageWrap.innerHTML;
      currentPane.querySelectorAll("video").forEach((clonedVideo, idx) => {
        const liveVideo = liveVideos[idx];
        if (liveVideo && liveVideo.readyState >= 2 && liveVideo.videoWidth > 0) {
          try {
            const snap = document.createElement("canvas");
            snap.width = liveVideo.videoWidth;
            snap.height = liveVideo.videoHeight;
            snap.className = clonedVideo.className;
            snap.style.cssText = clonedVideo.style.cssText;
            const ctx = snap.getContext("2d");
            if (ctx) {
              ctx.drawImage(liveVideo, 0, 0, snap.width, snap.height);
              clonedVideo.replaceWith(snap);
              return;
            }
          } catch {
            /* 캔버스 캡처 실패 시 아래 폴백 */
          }
        }
        clonedVideo.removeAttribute("autoplay");
        clonedVideo.autoplay = false;
        clonedVideo.pause();
      });

      const nextPane = document.createElement("div");
      nextPane.className = "wh-slide-pane wh-hero-pending";
      nextPane.innerHTML = nextWrap.innerHTML;
      nextPane.querySelectorAll("video").forEach((video) => {
        video.pause();
      });

      track.style.transition = "none";
      if (isForward) {
        track.appendChild(currentPane);
        track.appendChild(nextPane);
        track.style.transform = "translate3d(0, 0, 0)";
      } else {
        track.appendChild(nextPane);
        track.appendChild(currentPane);
        track.style.transform = "translate3d(-50%, 0, 0)";
      }

      stage.appendChild(track);
      document.body.appendChild(stage);
      track.offsetWidth;
      track.style.transition = "";
      currentPane.scrollTop = savedScrollY;
      pageWrap.style.visibility = "hidden";

      await wait(showPageInfo ? 160 : 60);
      requestAnimationFrame(() => {
        if (showPageInfo) {
          pageInfoInner.classList.add("is-rolled");
        }
        track.style.transform = isForward ? "translate3d(-50%, 0, 0)" : "translate3d(0, 0, 0)";
      });

      await wait(740);

      // 3단계: 새 페이지 반영 후 잠깐 정착한 뒤 커튼 위로 복귀
      document.title = doc.title;
      document.body.className = `${doc.body.className} is-nav-locked is-nav-open${showPageInfo ? " is-page-sliding" : ""}`.trim();
      pageWrap.classList.add("wh-hero-pending");
      pageWrap.innerHTML = nextWrap.innerHTML;
      pageWrap.querySelectorAll("video").forEach((video) => {
        if (video.dataset.resumeAfterCurtain === "1") {
          video.pause();
        }
      });
      pageWrap.scrollTop = 0;
      savedScrollY = 0;
      lastScrollY = 0;
      header.classList.remove("is-hidden");
      document.body.classList.remove("is-header-hidden");
      pageWrap.style.visibility = "";
      stage.remove();
      cleanupOldStyles();

      activePath = targetNorm;
      activeSearch = targetUrl.search;
      if (pushHistory) {
        currentNavIdx += 1;
        history.pushState({ href: targetUrl.href, whNavIdx: currentNavIdx }, "", targetUrl.href);
      } else if (typeof popDirection?.navIdx === "number") {
        currentNavIdx = popDirection.navIdx;
      }

      await runPageModule(targetNorm);
      await wait(100);
      pageInfo.classList.remove("is-visible");
      closeMenu();

      await wait(580);
      document.body.classList.remove("is-page-sliding", "is-nav-locked");
      isTransitioning = false;
      pageWrap.classList.remove("wh-hero-pending");
      window.dispatchEvent(new Event("wh:page-entered"));

      // 해시(#sec-business 등)가 포함된 페이지 전환 시 해당 섹션으로 이동
      if (targetUrl.hash) {
        const hashId = decodeURIComponent(targetUrl.hash.slice(1));
        const hashTarget = hashId ? document.getElementById(hashId) : null;
        if (hashTarget) {
          requestAnimationFrame(() => {
            hashTarget.scrollIntoView({ behavior: "smooth", block: "start" });
          });
        }
      }
      // 메뉴 이동 완료 후 1초 대기 뒤 새 페이지 히어로 영상 재생
      videoResumeTimer = setTimeout(() => {
        videoResumeTimer = null;
        resumePageVideos(true);
      }, 1000);

      if (pendingPopstate) {
        const nextPop = pendingPopstate;
        pendingPopstate = null;
        navigateWithCurtain(null, nextPop.href, false, nextPop.popDirection);
      }
    } catch (err) {
      console.error("Curtain transition error:", err);
      document.body.classList.remove("is-page-sliding", "is-nav-open", "is-nav-locked");
      pageWrap.classList.remove("wh-hero-pending");
      pageWrap.style.visibility = "";
      isTransitioning = false;
      pendingPopstate = null;
    }
  };

  window.addEventListener("popstate", (e) => {
    const nextIdx = typeof e.state?.whNavIdx === "number" ? e.state.whNavIdx : null;
    const popDirection =
      nextIdx !== null ? { isForward: nextIdx >= currentNavIdx, navIdx: nextIdx } : null;
    navigateWithCurtain(null, window.location.href, false, popDirection);
  });

  // HTML 메모리 캐시 및 백그라운드 프리페치 (메뉴 호버 / 유휴 시간 사전 로딩)
  const pageHtmlCache = new Map();
  const pageStylesPrefetched = new Set();

  const fetchPageHtml = async (href) => {
    const key = new URL(href, window.location.href).href;
    if (pageHtmlCache.has(key)) {
      return pageHtmlCache.get(key);
    }
    const promise = fetch(key).then((res) => {
      if (!res.ok) throw new Error("Fetch failed");
      return res.text();
    });
    pageHtmlCache.set(key, promise);
    try {
      return await promise;
    } catch (err) {
      pageHtmlCache.delete(key);
      throw err;
    }
  };

  const prefetchPage = (rawHref) => {
    if (!rawHref || rawHref.startsWith("#") || rawHref.startsWith("mailto:") || rawHref.startsWith("tel:")) return;
    let url;
    try {
      url = new URL(rawHref, window.location.href);
    } catch {
      return;
    }
    if (url.origin !== window.location.origin) return;
    const norm = normalizePath(url.pathname);
    if (norm === activePath && url.search === activeSearch) return;

    fetchPageHtml(url.href)
      .then((html) => {
        const doc = new DOMParser().parseFromString(html, "text/html");
        doc.querySelectorAll('link[rel="stylesheet"][href*="/assets/css/pages/"]').forEach((link) => {
          const cssHref = link.getAttribute("href");
          if (cssHref && !pageStylesPrefetched.has(cssHref)) {
            pageStylesPrefetched.add(cssHref);
            const pre = document.createElement("link");
            pre.rel = "prefetch";
            pre.as = "style";
            pre.href = cssHref;
            document.head.appendChild(pre);
          }
        });
      })
      .catch(() => {});
  };

  // 모든 활성 내부 페이지 링크(헤더, GNB, 섹션 버튼, 푸터 등)에 커튼 플로우 전환 적용
  document.addEventListener("click", (e) => {
    const link = e.target.closest("a[href]");
    if (!link) return;
    if (link.hasAttribute("data-disabled-link")) return;
    if (link.target === "_blank" || link.hasAttribute("download")) return;

    const rawHref = link.getAttribute("href");
    if (!rawHref || rawHref.startsWith("#") || rawHref.startsWith("mailto:") || rawHref.startsWith("tel:")) {
      return;
    }

    const url = new URL(rawHref, window.location.href);
    if (url.origin !== window.location.origin) return;

    // 약관/법적 고지 뒤로가기 버튼은 직전 방문 페이지로 히스토리 백 (히스토리 없으면 /index.html 폴백)
    if (link.classList.contains("wh-policy-back-btn")) {
      let hasSameOriginReferrer = false;
      try {
        hasSameOriginReferrer = Boolean(
          document.referrer && new URL(document.referrer, window.location.href).origin === window.location.origin
        );
      } catch {
        hasSameOriginReferrer = false;
      }
      if (currentNavIdx > 0 || (window.history.length > 1 && hasSameOriginReferrer)) {
        e.preventDefault();
        window.history.back();
        return;
      }
    }

    navigateWithCurtain(e, url.href);
  });

  // 링크 호버/포커스 시 즉시 백그라운드 프리페치
  const onPrefetchIntent = (e) => {
    const link = e.target.closest?.("a[href]");
    if (!link || link.hasAttribute("data-disabled-link")) return;
    prefetchPage(link.getAttribute("href"));
  };
  document.addEventListener("pointerenter", onPrefetchIntent, true);
  document.addEventListener("focusin", onPrefetchIntent, true);

  // 초기 로드 유휴 시간에 GNB 주요 페이지 사전 로딩 (Slow 4G/3G/데이터 절약 모드에서는 대역폭 경합 방지)
  const warmMainRoutes = () => {
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    const slowNet =
      conn?.saveData ||
      /^(slow-2g|2g|3g)$/i.test(conn?.effectiveType || "") ||
      (typeof conn?.rtt === "number" && conn.rtt > 250) ||
      (typeof conn?.downlink === "number" && conn.downlink < 2.5);
    if (slowNet || isTransitioning) return;
    navLinks.forEach((link) => prefetchPage(link.getAttribute("href")));
  };
  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(warmMainRoutes, { timeout: 2000 });
  } else {
    window.setTimeout(warmMainRoutes, 1200);
  }

  navLinks.forEach((link) => {
    const href = link.getAttribute("href");
    if (href && window.location.pathname.endsWith(href)) {
      link.classList.add("is-active");
    }

    // GNB 메뉴 hover 시 한 글자씩 세로 플립되도록 문자별 트랙 구성
    if (!link.querySelector(".gnb-flip")) {
      const label = link.textContent.trim();
      link.setAttribute("aria-label", label);
      link.textContent = "";

      const flipWrap = document.createElement("span");
      flipWrap.className = "gnb-flip";
      flipWrap.setAttribute("aria-hidden", "true");

      [...label].forEach((ch, idx) => {
        const charEl = document.createElement("span");
        charEl.className = ch === " " ? "gnb-flip__char is-space" : "gnb-flip__char";
        charEl.style.setProperty("--char-idx", String(idx));

        if (ch === " ") {
          charEl.innerHTML = "&nbsp;";
        } else {
          charEl.innerHTML = `<span class="gnb-flip__track"><span>${ch}</span><span>${ch}</span></span>`;
        }
        flipWrap.appendChild(charEl);
      });

      link.appendChild(flipWrap);

      // 활성화·호버 시 플립되며 나타나는 노란색 라운드 사각형 + 우측 삼각형 배지
      const badge = document.createElement("span");
      badge.className = "gnb-link-badge";
      badge.setAttribute("aria-hidden", "true");
      badge.innerHTML =
        '<svg viewBox="0 0 10 12" fill="none"><path d="M2 1.5L8.5 6L2 10.5V1.5Z" fill="currentColor" /></svg>';
      link.appendChild(badge);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && document.body.classList.contains("is-nav-open")) {
      closeMenu();
    }
  });

  // 상단 로고 SVG 호버 3단계 애니메이션 (대각선 드로잉 -> W 드로잉 -> I·NH·U·B 순차 플립, 아웃 시 역방향 리버스)
  const initLogoHoverAnimation = () => {
    const trigger = header.querySelector(".site-header__logo");
    if (!trigger || trigger.dataset.logoAnimInit === "1") return;

    const slashLine = trigger.querySelector(".slash-draw-line");
    const wLeft = trigger.querySelector(".w-draw-left");
    const wRight = trigger.querySelector(".w-draw-right");
    const flipTargets = [".logo-part--i", ".logo-part--nh", ".logo-part--u", ".logo-part--b"]
      .map((sel) => trigger.querySelector(sel))
      .filter(Boolean);

    if (!slashLine || !wLeft || !wRight || !flipTargets.length) return;
    trigger.dataset.logoAnimInit = "1";

    const strokes = [slashLine, wLeft, wRight].map((el) => {
      const len = typeof el.getTotalLength === "function" ? el.getTotalLength() : 40;
      el.style.strokeDasharray = `${len}`;
      el.style.strokeDashoffset = `${len}`;
      return { el, len };
    });

    const TOTAL_MS = 805;
    const easeOut = (t) => 1 - (1 - t) * (1 - t);
    const easeIn = (t) => t * t;
    const clamp01 = (v) => Math.max(0, Math.min(1, v));

    let currentMs = 0;
    let direction = 0;
    let lastTs = 0;
    let rafId = 0;

    const renderAt = (ms) => {
      // Step 1: 0 ~ 220ms 대각선 드로잉
      const p1 = easeOut(clamp01(ms / 220));
      strokes[0].el.style.strokeDashoffset = `${strokes[0].len * (1 - p1)}`;

      // Step 2: 170 ~ 390ms W 나머지 드로잉
      const p2 = easeOut(clamp01((ms - 170) / 220));
      strokes[1].el.style.strokeDashoffset = `${strokes[1].len * (1 - p2)}`;
      strokes[2].el.style.strokeDashoffset = `${strokes[2].len * (1 - p2)}`;

      // Step 3: 350ms부터 65ms 간격으로 I -> NH -> U -> B 순차 플립
      flipTargets.forEach((el, idx) => {
        const local = ms - (350 + idx * 65);
        if (local <= 0 || local >= 260) {
          el.style.transform = "";
        } else if (local < 120) {
          const sy = 1 - 2 * easeIn(local / 120);
          el.style.transform = `scaleY(${sy.toFixed(4)})`;
        } else {
          const sy = -1 + 2 * easeOut((local - 120) / 140);
          el.style.transform = `scaleY(${sy.toFixed(4)})`;
        }
      });
    };

    const tick = (ts) => {
      if (!lastTs) lastTs = ts;
      const dt = ts - lastTs;
      lastTs = ts;

      currentMs = Math.max(0, Math.min(TOTAL_MS, currentMs + dt * direction));
      renderAt(currentMs);

      if ((direction > 0 && currentMs < TOTAL_MS) || (direction < 0 && currentMs > 0)) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
        lastTs = 0;
      }
    };

    const playTo = (dir) => {
      direction = dir;
      lastTs = 0;
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    trigger.addEventListener("mouseenter", () => playTo(1));
    trigger.addEventListener("mouseleave", () => playTo(-1));
    trigger.addEventListener("focus", () => playTo(1));
    trigger.addEventListener("blur", () => playTo(-1));
  };

  initLogoHoverAnimation();

  initBackToTop();
  initDisabledLinks();
  initBrochureModal();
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

    const footerBottom = document.querySelector(".wh-footer__bottom");
    if (footerBottom) {
      const baseBottom = window.innerWidth <= 768 ? 20 : 28;
      const rect = footerBottom.getBoundingClientRect();
      const limitBottom = window.innerHeight - rect.top + 16;
      topBtn.style.bottom = limitBottom > baseBottom ? `${limitBottom}px` : "";
    }
  };

  window.addEventListener("scroll", updateVisibility, { passive: true });
  window.addEventListener("resize", updateVisibility, { passive: true });
  updateVisibility();

  topBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

// 회사소개서 다운로드 리드 수집 모달 (전 페이지 공통)
function initBrochureModal() {
  if (document.getElementById("wh-brochure-modal")) return;

  // 세션 최초 유입 경로(네이버/구글 검색 등) 보존
  try {
    if (!sessionStorage.getItem("wh_entry_referrer")) {
      const urlParams = new URLSearchParams(window.location.search);
      const utm = urlParams.get("utm_source");
      const ref = document.referrer;
      const entry = utm ? `UTM: ${utm}` : (ref || "직접 방문 (URL 입력/북마크)");
      sessionStorage.setItem("wh_entry_referrer", entry);
    }
  } catch {
    /* storage 차단 환경 무시 */
  }

  const EMAILJS_PUBLIC_KEY = "KP61W9VFSlI9aXaqE";
  const EMAILJS_SERVICE_ID = "service_9s8v415";
  const EMAILJS_TEMPLATE_ID = "template_6sor7sm";

  const modal = document.createElement("div");
  modal.id = "wh-brochure-modal";
  modal.className = "wh-brochure-modal";
  modal.setAttribute("aria-hidden", "true");
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.setAttribute("aria-labelledby", "wh-brochure-title");

  modal.innerHTML = `
    <div class="wh-brochure-modal__backdrop" data-brochure-close></div>
    <div class="wh-brochure-modal__dialog">
      <button type="button" class="wh-brochure-modal__close" aria-label="닫기" data-brochure-close>
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d="M5 5L15 15M15 5L5 15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
        </svg>
      </button>

      <span class="wh-brochure-modal__eyebrow">Company Profile</span>
      <h2 class="wh-brochure-modal__title" id="wh-brochure-title">WINHUB 회사소개서 다운로드</h2>
      <p class="wh-brochure-modal__desc">
        정보를 입력하시면 즉시 회사소개서(PDF)를 다운로드하실 수 있습니다.
      </p>

      <form class="wh-brochure-modal__form" id="wh-brochure-form" novalidate>
        <div class="wh-brochure-modal__field">
          <label class="wh-brochure-modal__label" for="wh-brochure-company">
            회사명<span class="is-req">*</span>
          </label>
          <input
            type="text"
            id="wh-brochure-company"
            name="company"
            class="wh-brochure-modal__input"
            placeholder="예: (주)윈허브"
            required
          />
        </div>

        <div class="wh-brochure-modal__field">
          <label class="wh-brochure-modal__label" for="wh-brochure-email">
            이메일<span class="is-req">*</span>
          </label>
          <input
            type="email"
            id="wh-brochure-email"
            name="email"
            class="wh-brochure-modal__input"
            placeholder="name@company.co.kr"
            required
          />
        </div>

        <div class="wh-brochure-modal__field">
          <label class="wh-brochure-modal__label" for="wh-brochure-name">
            담당자명 (선택)
          </label>
          <input
            type="text"
            id="wh-brochure-name"
            name="name"
            class="wh-brochure-modal__input"
            placeholder="성함 또는 직책"
          />
        </div>

        <label class="wh-brochure-modal__agree">
          <input type="checkbox" id="wh-brochure-agree" required />
          <span>
            <a href="/pages/policy-privacy.html" target="_blank" rel="noopener noreferrer">개인정보 수집 및 이용</a>에 동의합니다.
          </span>
        </label>

        <p class="wh-brochure-modal__error" id="wh-brochure-error" role="alert"></p>

        <button type="submit" class="wh-brochure-modal__submit" id="wh-brochure-submit">
          <span>소개서 다운로드</span>
        </button>
      </form>

      <div class="wh-brochure-modal__done">
        <div class="wh-brochure-modal__done-icon" aria-hidden="true">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
            <path d="M5 13L9 17L19 7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        <h3 class="wh-brochure-modal__done-title">다운로드가 시작되었습니다</h3>
        <p class="wh-brochure-modal__done-desc">
          브라우저 다운로드가 자동으로 시작되지 않으면 아래 버튼을 눌러 다시 받아주세요.
        </p>
        <button type="button" class="wh-brochure-modal__submit" id="wh-brochure-retry">
          <span>PDF 다시 다운로드</span>
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  const form = document.getElementById("wh-brochure-form");
  const companyInput = document.getElementById("wh-brochure-company");
  const emailInput = document.getElementById("wh-brochure-email");
  const nameInput = document.getElementById("wh-brochure-name");
  const agreeInput = document.getElementById("wh-brochure-agree");
  const errorEl = document.getElementById("wh-brochure-error");
  const submitBtn = document.getElementById("wh-brochure-submit");
  const retryBtn = document.getElementById("wh-brochure-retry");

  let emailJsPromise = null;
  const ensureEmailJs = () => {
    if (window.emailjs && typeof window.emailjs.send === "function") {
      return Promise.resolve(window.emailjs);
    }
    if (emailJsPromise) return emailJsPromise;
    emailJsPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js";
      script.async = true;
      script.onload = () => {
        if (window.emailjs) {
          window.emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
          resolve(window.emailjs);
        } else {
          reject(new Error("EmailJS load failed"));
        }
      };
      script.onerror = () => reject(new Error("EmailJS script error"));
      document.head.appendChild(script);
    });
    return emailJsPromise;
  };

  // Cloudflare Pages Function(/api/brochure) 우선, 로컬/GitHub Pages 정적 폴백 지원
  const triggerBrochureDownload = async () => {
    const candidates = [
      "/api/brochure",
      "/assets/docs/winhub-company-profile.pdf",
      "/functions/api/winhub-company-profile.pdf",
    ];

    for (const url of candidates) {
      try {
        const res = await fetch(url, { cache: "no-store" });
        if (!res.ok) continue;
        const contentType = (res.headers.get("content-type") || "").toLowerCase();
        if (contentType.includes("text/html")) continue;

        const blob = await res.blob();
        if (!blob || blob.size < 1024) continue;

        const blobUrl = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = blobUrl;
        link.download = "WINHUB_Company_Profile.pdf";
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
        return true;
      } catch {
        /* 다음 후보 경로 시도 */
      }
    }
    return false;
  };

  const openModal = () => {
    modal.classList.remove("is-success");
    errorEl.textContent = "";
    form.reset();
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    window.setTimeout(() => companyInput?.focus(), 60);
  };

  const closeModal = () => {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };

  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-brochure-open]")) {
      e.preventDefault();
      openModal();
      return;
    }
    if (e.target.closest("[data-brochure-close]")) {
      closeModal();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("is-open")) {
      closeModal();
    }
  });

  retryBtn?.addEventListener("click", () => {
    triggerBrochureDownload();
  });

  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorEl.textContent = "";

    const company = companyInput?.value.trim() || "";
    const email = emailInput?.value.trim() || "";
    const name = nameInput?.value.trim() || "미입력";
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!company) {
      errorEl.textContent = "회사명을 입력해 주세요.";
      companyInput?.focus();
      return;
    }
    if (!email || !emailPattern.test(email)) {
      errorEl.textContent = "올바른 이메일 주소를 입력해 주세요.";
      emailInput?.focus();
      return;
    }
    if (!agreeInput?.checked) {
      errorEl.textContent = "개인정보 수집 및 이용에 동의해 주세요.";
      agreeInput?.focus();
      return;
    }

    submitBtn.disabled = true;
    const submitLabel = submitBtn.querySelector("span");
    const prevText = submitLabel ? submitLabel.textContent : "소개서 다운로드";
    if (submitLabel) submitLabel.textContent = "처리 중...";

    try {
      const emailjs = await ensureEmailJs();
      const nowStr = new Date().toLocaleString("ko-KR");
      let entryReferrer = "직접 방문";
      try {
        entryReferrer = sessionStorage.getItem("wh_entry_referrer") || document.referrer || "직접 방문";
      } catch {
        entryReferrer = document.referrer || "직접 방문";
      }
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        {
          title: `${company} (${email})`,
          company,
          email,
          name,
          page_url: window.location.href,
          referrer: entryReferrer,
          requested_at: nowStr,
        },
        { publicKey: EMAILJS_PUBLIC_KEY }
      );
    } catch (err) {
      console.warn("Brochure lead mail send skipped:", err);
    }

    const downloaded = await triggerBrochureDownload();
    submitBtn.disabled = false;
    if (submitLabel) submitLabel.textContent = prevText;

    if (downloaded) {
      modal.classList.add("is-success");
    } else {
      errorEl.textContent = "파일을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.";
    }
  });
}
