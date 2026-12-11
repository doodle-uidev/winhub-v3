/**
 * Works Detail 페이지 인터랙션 스크립트 (Decap CMS JSON 하이드레이션 / 기술 스택 아이콘 매핑 / 이전·다음 이동)
 */
import { initHeaderGnb } from "../common/gnb.js";

const DEFAULT_PROJECT_ORDER = ["ak-pos", "abc-mart-pos", "shinsegae-inc", "lx-hausys"];

/* Technical Stack 키워드 기반 SVG 아이콘 매핑 (v2 /assets/icons/tech/*.svg 이식) */
const TECH_ICON_CATALOG = [
  { slug: "xaml", label: "XAML", pattern: /\bxaml\b/i },
  { slug: "wpf", label: "WPF", pattern: /\bwpf\b/i },
  { slug: "dotnet-maui", label: ".NET MAUI", pattern: /\.net\s*maui|\bmaui\b/i },
  { slug: "csharp", label: "C#", pattern: /c#|\bcsharp\b/i },
  { slug: "dotnet", label: ".NET", pattern: /\.net\b/i },
  { slug: "devexpress", label: "DevExpress", pattern: /\bdevexpress\b/i },
  { slug: "kotlin", label: "Kotlin", pattern: /\bkotlin\b/i },
  { slug: "android-jetpack", label: "Android Jetpack", pattern: /\bjetpack\b/i },
  { slug: "android", label: "Android", pattern: /\bandroid\b/i },
  { slug: "java", label: "Java", pattern: /\bjava\b/i },
  { slug: "spring-boot", label: "Spring Boot", pattern: /\bspring\s*boot|\bspring\b/i },
  { slug: "react", label: "React", pattern: /\breact\b/i },
  { slug: "nextjs", label: "Next.js", pattern: /\bnext\.?js\b/i },
  { slug: "vue", label: "Vue.js", pattern: /\bvue(\.js)?\b/i },
  { slug: "typescript", label: "TypeScript", pattern: /\btypescript\b/i },
  { slug: "javascript", label: "JavaScript", pattern: /\bjavascript\b/i },
  { slug: "tailwindcss", label: "Tailwind CSS", pattern: /\btailwind/i },
  { slug: "ant-design", label: "Ant Design", pattern: /\bant\s*design\b/i },
  { slug: "nodejs", label: "Node.js", pattern: /\bnode\.?js\b/i },
  { slug: "express", label: "Express", pattern: /\bexpress\b/i },
  { slug: "python", label: "Python", pattern: /\bpython\b/i },
  { slug: "fastapi", label: "FastAPI", pattern: /\bfastapi\b/i },
  { slug: "flutter", label: "Flutter", pattern: /\bflutter\b/i },
  { slug: "electron", label: "Electron", pattern: /\belectron\b/i },
  { slug: "api-gateway", label: "API Gateway", pattern: /\bapi\s*gateway|\brest\s*api\b/i },
  { slug: "websocket", label: "WebSocket", pattern: /\bwebsocket|\bsocket\b/i },
  { slug: "socketio", label: "Socket.IO", pattern: /\bsocket\.?io\b/i },
  { slug: "webrtc", label: "WebRTC", pattern: /\bwebrtc\b/i },
  { slug: "mqtt", label: "MQTT", pattern: /\bmqtt\b/i },
  { slug: "bluetooth", label: "Bluetooth", pattern: /\bbluetooth\b/i },
  { slug: "json", label: "JSON", pattern: /\bjson\b/i },
  { slug: "kafka", label: "Kafka", pattern: /\bkafka\b/i },
  { slug: "debezium", label: "Debezium", pattern: /\bdebezium|\bcdc\b/i },
  { slug: "ms-sql", label: "MS-SQL", pattern: /\bms-?sql\b/i },
  { slug: "sqlite", label: "SQLite", pattern: /\bsqlite\b/i },
  { slug: "mysql", label: "MySQL", pattern: /\bmysql\b/i },
  { slug: "postgresql", label: "PostgreSQL", pattern: /\bpostgres(ql)?\b/i },
  { slug: "oracle-goldengate", label: "Oracle GoldenGate", pattern: /\bgoldengate\b/i },
  { slug: "oracle", label: "Oracle", pattern: /\boracle\b/i },
  { slug: "mongodb", label: "MongoDB", pattern: /\bmongodb\b/i },
  { slug: "redis", label: "Redis", pattern: /\bredis\b/i },
  { slug: "sap", label: "SAP", pattern: /\bsap\b/i },
  { slug: "linux", label: "Linux", pattern: /\blinux\b/i },
  { slug: "aws", label: "AWS", pattern: /\baws\b/i },
  { slug: "kubernetes", label: "Kubernetes / EKS", pattern: /\bkubernetes|\beks\b|\bk8s\b/i },
  { slug: "docker", label: "Docker", pattern: /\bdocker\b/i },
  { slug: "msa", label: "MSA", pattern: /\bmsa\b/i },
  { slug: "prometheus", label: "Prometheus", pattern: /\bprometheus\b/i },
  { slug: "grafana", label: "Grafana", pattern: /\bgrafana\b/i },
  { slug: "fluentd", label: "Fluentd", pattern: /\bfluentd\b/i },
  { slug: "langchain", label: "LangChain", pattern: /\blangchain\b/i },
  { slug: "claude", label: "Claude", pattern: /\bclaude\b/i },
  { slug: "gemini", label: "Gemini", pattern: /\bgemini\b/i },
  { slug: "ollama", label: "Ollama", pattern: /\bollama\b/i },
  { slug: "qdrant", label: "Qdrant", pattern: /\bqdrant\b/i },
];

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderTechBadges(techStack) {
  const badgesEl = document.getElementById("wd-tech-badges");
  if (!badgesEl || !Array.isArray(techStack)) return;

  const combined = techStack.map((t) => `${t.key || ""} ${t.value || ""}`).join(" ");
  const matched = TECH_ICON_CATALOG.filter((item) => item.pattern.test(combined));
  const items = matched.length ? matched : TECH_ICON_CATALOG.slice(0, 6);

  badgesEl.innerHTML = items
    .map(
      (item) => `
      <span class="works-detail-badge" aria-label="${escapeHtml(item.label)}">
        <img class="works-detail-badge__icon" src="../assets/icons/tech/${item.slug}.svg" alt="${escapeHtml(item.label)}" loading="lazy" />
        <span class="works-detail-badge__tooltip">${escapeHtml(item.label)}</span>
      </span>`
    )
    .join("");
}

function hydrateWorkDetail(data) {
  if (!data) return;

  const titleEl = document.getElementById("wd-title");
  const subtitleEl = document.getElementById("wd-subtitle");
  const dateEl = document.getElementById("wd-date");
  const typeTagEl = document.getElementById("wd-type-tag");
  const overviewEl = document.getElementById("wd-overview");
  const stackEl = document.getElementById("wd-stack");
  const clientEl = document.getElementById("wd-client");
  const platformEl = document.getElementById("wd-platform");
  const roleEl = document.getElementById("wd-role");
  const periodEl = document.getElementById("wd-period");
  const showcaseEl = document.getElementById("wd-showcase-img");

  if (titleEl && data.title) {
    titleEl.textContent = data.title;
    document.title = `${data.title} · Works · WINHUB`;
  }
  if (subtitleEl && data.subtitle) subtitleEl.textContent = data.subtitle;
  if (dateEl && data.date) dateEl.textContent = data.date;
  if (typeTagEl && data.typeTag) typeTagEl.textContent = data.typeTag;

  if (overviewEl && data.overview) {
    overviewEl.innerHTML = data.overview
      .split(/\n\s*\n/)
      .map((para) => `<p>${escapeHtml(para.trim()).replace(/\n/g, "<br />")}</p>`)
      .join("");
  }

  if (stackEl && Array.isArray(data.techStack)) {
    stackEl.innerHTML = data.techStack
      .map(
        (item) =>
          `<p class="works-detail-stack__row"><span class="works-detail-stack__key">${escapeHtml(item.key)}</span> : ${escapeHtml(item.value)}</p>`
      )
      .join("");
    renderTechBadges(data.techStack);
  }

  if (data.metadata) {
    if (clientEl && data.metadata.client) clientEl.textContent = data.metadata.client;
    if (platformEl && data.metadata.platform) {
      platformEl.innerHTML = escapeHtml(data.metadata.platform).replace(/\n/g, "<br />");
    }
    if (roleEl && data.metadata.role) {
      roleEl.innerHTML = escapeHtml(data.metadata.role).replace(/\n/g, "<br />");
    }
    if (periodEl && data.metadata.period) periodEl.textContent = data.metadata.period;
  }

  if (showcaseEl && data.screenshotImg) {
    showcaseEl.src = data.screenshotImg.replace(/^\/?(?:\.\.\/)?/, "../");
    showcaseEl.alt = `${data.title || "WINHUB 프로젝트"} 쇼케이스 이미지`;
  }
}

function updatePrevNextLinks(currentId, orderList) {
  const list = Array.isArray(orderList) && orderList.length ? orderList : DEFAULT_PROJECT_ORDER;
  const prevBtn = document.getElementById("wd-prev");
  const nextBtn = document.getElementById("wd-next");
  const idx = list.indexOf(currentId);
  const safeIdx = idx === -1 ? 0 : idx;
  const prevId = list[(safeIdx - 1 + list.length) % list.length];
  const nextId = list[(safeIdx + 1) % list.length];

  if (prevBtn) prevBtn.href = `./works-detail.html?id=${encodeURIComponent(prevId)}`;
  if (nextBtn) nextBtn.href = `./works-detail.html?id=${encodeURIComponent(nextId)}`;
}

function initScrollReveal() {
  const targets = document.querySelectorAll(".works-detail-reveal");
  if (!targets.length) return;

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -20px 0px" }
    );

    targets.forEach((el) => {
      observer.observe(el);
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight - 20 && rect.bottom > 0) {
        el.classList.add("is-visible");
        observer.unobserve(el);
      }
    });
  } else {
    targets.forEach((el) => el.classList.add("is-visible"));
  }
}

export async function initWorksDetailPage() {
  const hero = document.querySelector(".works-detail-hero");
  if (hero) {
    if (hero.dataset.detailInit === "1") return;
    hero.dataset.detailInit = "1";
  }

  initScrollReveal();

  const params = new URLSearchParams(window.location.search);
  let orderList = DEFAULT_PROJECT_ORDER;

  try {
    const manifestRes = await fetch(`../content/works-manifest.json?t=${Date.now()}`, { cache: "no-cache" });
    if (manifestRes.ok) {
      const manifest = await manifestRes.json();
      if (Array.isArray(manifest) && manifest.length) {
        orderList = manifest.map((item) => item.id).filter(Boolean);
      }
    }
  } catch {
    /* 폴백 순서 유지 */
  }

  const currentId = params.get("id") || orderList[0] || "abc-mart-pos";
  updatePrevNextLinks(currentId, orderList);

  try {
    const res = await fetch(`../content/works/${encodeURIComponent(currentId)}.json?t=${Date.now()}`, {
      cache: "no-cache",
    });
    if (res.ok) {
      const data = await res.json();
      hydrateWorkDetail(data);
    }
  } catch {
    /* 정적 폴백 유지 */
  }
}

const bootWorksDetail = () => {
  initHeaderGnb();
  initWorksDetailPage();
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootWorksDetail);
} else {
  bootWorksDetail();
}
