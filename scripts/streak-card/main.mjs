import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { renderCard } from "./card.mjs";
import { fetchContributionDays } from "./github.mjs";
import { calculateStreaks } from "./streak.mjs";

const [login, path] = process.argv.slice(2);
const token = process.env.GITHUB_TOKEN;
if (!login || !path || !token) {
  console.error("Usage: GITHUB_TOKEN=... node main.mjs <login> <output.svg>");
  process.exit(1);
}

const today = new Date().toISOString().slice(0, 10);
const stats = calculateStreaks(await fetchContributionDays(token, login), today);
if (!stats.first) throw new Error(`No contributions found for ${login}, keeping the old card`);

await mkdir(dirname(path), { recursive: true });
await writeFile(path, renderCard(stats, today));
console.log(`Wrote ${path}:`, JSON.stringify(stats));
