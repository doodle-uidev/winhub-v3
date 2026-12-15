/**
 * content/works/*.json 파일을 읽어 content/works-manifest.json을 자동 생성합니다.
 * Decap CMS(admin) 수정 후 목록(index, works)과 상세(works-detail) 데이터를 동기화하기 위한 스크립트입니다.
 */
const fs = require("fs");
const path = require("path");

const ROOT_DIR = path.resolve(__dirname, "..");
const WORKS_DIR = path.join(ROOT_DIR, "content", "works");
const MANIFEST_PATH = path.join(ROOT_DIR, "content", "works-manifest.json");

function parseDateScore(dateStr) {
  const nums = String(dateStr || "").match(/\d+/g);
  if (!nums || !nums.length) return 0;
  const year = Number(nums[0] || 0);
  const month = Number(nums[1] || 0);
  return year * 100 + month;
}

function buildManifest() {
  if (!fs.existsSync(WORKS_DIR)) {
    throw new Error(`Works directory not found: ${WORKS_DIR}`);
  }

  const files = fs
    .readdirSync(WORKS_DIR)
    .filter((name) => name.endsWith(".json"))
    .sort();

  const items = files.map((fileName) => {
    const fullPath = path.join(WORKS_DIR, fileName);
    const raw = fs.readFileSync(fullPath, "utf8").replace(/^\uFEFF/, "");
    const data = JSON.parse(raw);
    const fallbackId = fileName.replace(/\.json$/i, "");

    return {
      id: data.id || fallbackId,
      title: data.title || "",
      subtitle: data.subtitle || "",
      categories: Array.isArray(data.categories) ? data.categories : [],
      date: data.date || "",
      thumbnail: data.thumbnail || "",
      featuredOnHome: data.featuredOnHome === true || data.featuredOnHome === "true",
      homeOrder: typeof data.homeOrder === "number" ? data.homeOrder : null,
      homeDesc: data.homeDesc || "",
    };
  });

  // 최신 완료 년월 순으로 정렬
  items.sort((a, b) => {
    const diff = parseDateScore(b.date) - parseDateScore(a.date);
    if (diff !== 0) return diff;
    return a.id.localeCompare(b.id);
  });

  const nextJson = `${JSON.stringify(items, null, 2)}\n`;
  const prevJson = fs.existsSync(MANIFEST_PATH) ? fs.readFileSync(MANIFEST_PATH, "utf8") : "";

  if (prevJson !== nextJson) {
    fs.writeFileSync(MANIFEST_PATH, nextJson, "utf8");
    console.log(`[build-works-manifest] Updated ${items.length} items -> content/works-manifest.json`);
  } else {
    console.log(`[build-works-manifest] Up to date (${items.length} items)`);
  }
}

buildManifest();
