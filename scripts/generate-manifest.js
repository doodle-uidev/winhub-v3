import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const worksDir = path.resolve(__dirname, "../content/works");
const manifestPath = path.join(__dirname, "../content/works-manifest.json");

function generateManifest() {
  if (!fs.existsSync(worksDir)) return;

  const files = fs
    .readdirSync(worksDir)
    .filter((f) => f.endsWith(".json"));

  const list = [];
  for (const file of files) {
    try {
      const filePath = path.join(worksDir, file);
      const content = JSON.parse(fs.readFileSync(filePath, "utf-8"));
      const id = content.id || file.replace(/\.json$/, "");
      list.push({
        id,
        title: content.title || "",
        subtitle: content.subtitle || "",
        categories: content.categories || [],
        date: content.date || "",
        thumbnail: content.thumbnail || "",
        featuredOnHome: Boolean(content.featuredOnHome),
        homeOrder: content.homeOrder || null,
        homeDesc: content.homeDesc || "",
      });
    } catch (err) {
      console.warn(`Error reading ${file}:`, err.message);
    }
  }

  // 기본 정렬: date 역순 또는 id
  list.sort((a, b) => (b.date || "").localeCompare(a.date || ""));

  fs.writeFileSync(manifestPath, JSON.stringify(list, null, 2) + "\n", "utf-8");
  console.log(`[generate-manifest] Updated manifest.json with ${list.length} projects.`);
}

generateManifest();

