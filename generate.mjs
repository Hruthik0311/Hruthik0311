// Draws dist/github-jet.svg: a jet that flies over my contribution calendar and hits the busiest days.
// Run: GH_USERNAME=name GH_TOKEN=token node generate.mjs
import { mkdirSync, writeFileSync } from "node:fs";

const MAX_TARGETS = 8; // how many of the busiest days get hit
const LOOP_DUR = 14; // seconds for one flight, there and back
const COLS = 53; // weeks shown. 53 is a full year, like the calendar on the profile
const FLASH_COLOR = "#EAF2EF";
const BULLET_COLOR = "#F0A25B";
const BLAST_COLOR = "#F0A25B";
const LEVELS = {
  NONE: "#14252B",
  FIRST_QUARTILE: "#1F4B49",
  SECOND_QUARTILE: "#2F7A6C",
  THIRD_QUARTILE: "#43A18A",
  FOURTH_QUARTILE: "#58C7A8",
};

const WIDTH = 1200, HEIGHT = 290, STEP = 20.6, CELL = 16.6, LEFT = 55, TOP = 104;
const JET_Y = 48, MARGIN = 90; // the jet turns around outside the picture
const FALL = 0.45; // seconds a bullet needs to reach the grid's middle row

async function calendar(login, token) {
  const query = `query($login: String!) { user(login: $login) { contributionsCollection { contributionCalendar {
    weeks { contributionDays { date weekday contributionCount contributionLevel } } } } } }`;
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", "User-Agent": "github-jet" },
    body: JSON.stringify({ query, variables: { login } }),
  });
  const body = await response.json();
  if (!response.ok || body.errors || !body.data?.user) {
    throw new Error(`GitHub did not return a calendar for ${login}: ${JSON.stringify(body.errors ?? body)}`);
  }
  return body.data.user.contributionsCollection.contributionCalendar.weeks;
}

const n = (value) => +value.toFixed(2);

export function draw(weeks) {
  const days = weeks.slice(-COLS).flatMap((week, col) =>
    week.contributionDays.map((day) => ({
      ...day,
      x: n(LEFT + col * STEP),
      y: n(TOP + day.weekday * STEP),
    })));
  const cells = days.map((d) =>
    `<rect x="${d.x}" y="${d.y}" width="${CELL}" height="${CELL}" rx="3.5" fill="${LEVELS[d.contributionLevel]}"/>`).join("");

  const targets = days.filter((d) => d.contributionCount > 0)
    .sort((a, b) => b.contributionCount - a.contributionCount || b.date.localeCompare(a.date))
    .slice(0, MAX_TARGETS)
    .sort((a, b) => a.x - b.x || a.y - b.y);

  const from = -MARGIN, to = WIDTH + MARGIN;
  // Comes first, because the rules below fill in the animation names
  const css = [`.e{opacity:0;animation:${LOOP_DUR}s linear infinite}`], effects = [];
  const percent = (seconds) => `${n((seconds / LOOP_DUR) * 100)}%`;

  targets.forEach((day, i) => {
    const cx = n(day.x + CELL / 2), cy = n(day.y + CELL / 2);
    // Every other day is hit on the way back, so neighbours do not blow up together
    const there = ((cx - from) / (to - from)) * (LOOP_DUR / 2);
    const fire = i % 2 === 0 ? there : LOOP_DUR - there;
    const hit = fire + FALL * ((cy - JET_Y) / (TOP + 3 * STEP - JET_Y));
    css.push(
      `@keyframes b${i}{0%,${percent(fire - 0.01)}{opacity:0;transform:translateY(0)}${percent(fire)}{opacity:1;transform:translateY(0)}` +
      `${percent(hit)}{opacity:1;transform:translateY(${n(cy - JET_Y - 16)}px)}${percent(hit + 0.01)},100%{opacity:0;transform:translateY(${n(cy - JET_Y - 16)}px)}}`,
      `@keyframes f${i}{0%,${percent(hit - 0.01)}{opacity:0}${percent(hit)}{opacity:1}${percent(hit + 0.5)},100%{opacity:0}}`,
      `@keyframes r${i}{0%,${percent(hit - 0.01)}{opacity:0;transform:scale(.4)}${percent(hit)}{opacity:1;transform:scale(.4)}` +
      `${percent(hit + 0.9)},100%{opacity:0;transform:scale(2)}}`,
      `.b${i}{animation-name:b${i}}.f${i}{animation-name:f${i}}.r${i}{animation-name:r${i};transform-origin:${cx}px ${cy}px}`,
    );
    const sparks = Array.from({ length: 8 }, (_, k) => {
      const angle = (k * Math.PI) / 4 + 0.4;
      const point = (r) => `${n(cx + r * Math.cos(angle))} ${n(cy + r * Math.sin(angle))}`;
      return `M${point(17)}L${point(27)}`;
    }).join("");
    effects.push(
      `<rect class="e f${i}" x="${n(day.x - 2)}" y="${n(day.y - 2)}" width="${CELL + 4}" height="${CELL + 4}" rx="5" fill="${FLASH_COLOR}"/>`,
      `<g class="e r${i}" fill="none" stroke="${BLAST_COLOR}" stroke-width="3" stroke-linecap="round"><circle cx="${cx}" cy="${cy}" r="21"/><path d="${sparks}"/></g>`,
      `<rect class="e b${i}" x="${n(cx - 1.5)}" y="${JET_Y + 10}" width="3" height="12" rx="1.5" fill="${BULLET_COLOR}"/>`,
    );
  });

  css.push(
    `.jet{animation:fly ${LOOP_DUR}s linear infinite}`,
    `@keyframes fly{0%{transform:translate(${from}px,${JET_Y}px)}49.99%{transform:translate(${to}px,${JET_Y}px)}` +
    `50%{transform:translate(${to}px,${JET_Y}px) scaleX(-1)}100%{transform:translate(${from}px,${JET_Y}px) scaleX(-1)}}`,
    `.flame{animation:burn .18s linear infinite alternate}@keyframes burn{from{transform:scaleX(.6)}to{transform:scaleX(1.1)}}`,
    // For people who turn motion off: a still jet above the calendar
    `@media (prefers-reduced-motion:reduce){*{animation:none!important}.jet{transform:translate(${WIDTH / 2}px,${JET_Y}px)}}`,
  );

  // Side view, nose to the right, centred on 0,0
  const jet = `<g class="jet"><g class="flame"><path d="M-34 -3L-62 0L-34 4Z" fill="#F0A25B"/><path d="M-34 -1.5L-48 0L-34 2.5Z" fill="#EAF2EF"/></g>` +
    `<path d="M-30 -5L-42 -23L-32 -23L-12 -7Z" fill="#7F9A9C"/>` +
    `<path d="M-36 -6L14 -8Q34 -7 46 1Q30 7 6 7L-34 6Z" fill="#C9D8D6"/>` +
    `<path d="M4 -8Q14 -17 26 -7Z" fill="#58C7A8"/>` +
    `<path d="M10 1L-18 1L-32 13L-22 13Z" fill="#7F9A9C"/><path d="M-28 0L-38 0L-46 7L-39 7Z" fill="#7F9A9C"/></g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}" role="img" ` +
    `aria-label="A jet flies over my GitHub contribution calendar and hits the busiest days"><style>${css.join("")}</style>` +
    `<rect x="1" y="1" width="${WIDTH - 2}" height="${HEIGHT - 2}" rx="18" fill="#0E1A1F" stroke="#26414A"/>${cells}${effects.join("")}${jet}</svg>\n`;
}

const { GH_USERNAME, GH_TOKEN } = process.env;
if (!GH_USERNAME || !GH_TOKEN) throw new Error("Set GH_USERNAME and GH_TOKEN first.");
const svg = draw(await calendar(GH_USERNAME, GH_TOKEN));
mkdirSync("dist", { recursive: true });
writeFileSync("dist/github-jet.svg", svg);
console.log(`dist/github-jet.svg written, ${svg.length} characters`);
