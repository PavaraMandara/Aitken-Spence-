// One-off calibration helper: fits lon/lat -> SVG user units for assets/world.svg
import { readFileSync } from "node:fs";

const svg = readFileSync(new URL("../assets/world.svg", import.meta.url), "utf8");

function pathData(id) {
  const re = new RegExp(`<path[^>]*id="${id}"[^>]*>`, "i");
  const tag = svg.match(re);
  if (!tag) return null;
  const d = tag[0].match(/\sd="([^"]+)"/);
  return d ? d[1] : null;
}

function bbox(d) {
  const tokens = d.match(/[MmLlHhVvCcSsQqTtAaZz]|-?\d*\.?\d+(?:e[-+]?\d+)?/gi) || [];
  let cmd = "M";
  let x = 0;
  let y = 0;
  let sx = 0;
  let sy = 0;
  const box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  const track = () => {
    box.x0 = Math.min(box.x0, x);
    box.y0 = Math.min(box.y0, y);
    box.x1 = Math.max(box.x1, x);
    box.y1 = Math.max(box.y1, y);
  };
  let i = 0;
  const num = () => parseFloat(tokens[i++]);
  while (i < tokens.length) {
    if (/[a-z]/i.test(tokens[i])) {
      cmd = tokens[i++];
      if (cmd === "Z" || cmd === "z") {
        x = sx;
        y = sy;
        continue;
      }
    }
    const rel = cmd === cmd.toLowerCase();
    switch (cmd.toUpperCase()) {
      case "M":
      case "L":
      case "T": {
        const a = num();
        const b = num();
        x = rel ? x + a : a;
        y = rel ? y + b : b;
        if (cmd.toUpperCase() === "M") {
          sx = x;
          sy = y;
          cmd = rel ? "l" : "L";
        }
        break;
      }
      case "H": {
        const a = num();
        x = rel ? x + a : a;
        break;
      }
      case "V": {
        const a = num();
        y = rel ? y + a : a;
        break;
      }
      case "C": {
        num(); num(); num(); num();
        const a = num();
        const b = num();
        x = rel ? x + a : a;
        y = rel ? y + b : b;
        break;
      }
      case "S":
      case "Q": {
        num(); num();
        const a = num();
        const b = num();
        x = rel ? x + a : a;
        y = rel ? y + b : b;
        break;
      }
      case "A": {
        num(); num(); num(); num(); num();
        const a = num();
        const b = num();
        x = rel ? x + a : a;
        y = rel ? y + b : b;
        break;
      }
      default:
        i++;
    }
    track();
  }
  return box;
}

// lon/lat bounding boxes of reference countries (mainland only)
const refs = {
  "sri lanka": { lon: [79.65, 81.88], lat: [5.92, 9.84] },
  cambodia: { lon: [102.33, 107.63], lat: [10.41, 14.69] },
  bangladesh: { lon: [88.01, 92.67], lat: [20.74, 26.63] },
  oman: { lon: [51.99, 59.84], lat: [16.65, 26.39] },
  emirates: { lon: [51.5, 56.4], lat: [22.6, 26.08] },
  mozambique: { lon: [30.21, 40.84], lat: [-26.87, -10.47] },
  india: { lon: [68.11, 97.4], lat: [8.07, 35.51] },
  australia: { lon: [113.34, 153.61], lat: [-39.14, -10.69] },
  tanzania: { lon: [29.34, 40.44], lat: [-11.75, -0.99] },
  burma: { lon: [92.19, 101.17], lat: [9.78, 28.55] },
  madagascar: { lon: [43.22, 50.48], lat: [-25.6, -11.95] },
};

const xs = [];
const ys = [];
for (const [id, geo] of Object.entries(refs)) {
  const b = bbox(pathData(id));
  console.log(id, JSON.stringify(b));
  xs.push([geo.lon[0], b.x0], [geo.lon[1], b.x1]);
  // y is only linear within the tropics on this projection, so skip Australia
  if (id !== "australia") ys.push([geo.lat[1], b.y0], [geo.lat[0], b.y1]);
}

function fit(pairs) {
  const n = pairs.length;
  const sx = pairs.reduce((s, p) => s + p[0], 0);
  const sy = pairs.reduce((s, p) => s + p[1], 0);
  const sxy = pairs.reduce((s, p) => s + p[0] * p[1], 0);
  const sxx = pairs.reduce((s, p) => s + p[0] * p[0], 0);
  const a = (n * sxy - sx * sy) / (n * sxx - sx * sx);
  const b = (sy - a * sx) / n;
  const res = pairs.map(([u, v]) => v - (a * u + b));
  console.log("  residuals:", res.map((r) => r.toFixed(1)).join(", "));
  return { a, b, maxAbsResidual: Math.max(...res.map(Math.abs)) };
}

const fx = fit(xs);
const fy = fit(ys);
console.log("x = lon *", fx.a.toFixed(4), "+", fx.b.toFixed(4), "| max residual", fx.maxAbsResidual.toFixed(2));
console.log("y = lat *", fy.a.toFixed(4), "+", fy.b.toFixed(4), "| max residual", fy.maxAbsResidual.toFixed(2));

const pins = {
  "Sri Lanka": [80.7, 7.6],
  Maldives: [73.4, 3.6],
  India: [78.9, 20.6],
  Oman: [56.4, 21.2],
  "United Arab Emirates": [54.3, 24.3],
  Bangladesh: [90.3, 23.9],
  Myanmar: [96.2, 20.5],
  Cambodia: [104.9, 12.6],
  Singapore: [103.82, 1.35],
  Mozambique: [35.5, -18.2],
  "Fiji Islands": [178.0, -17.8],
};
for (const [name, [lon, lat]] of Object.entries(pins)) {
  console.log(name, (lon * fx.a + fx.b).toFixed(1), (lat * fy.a + fy.b).toFixed(1));
}

console.log("--- validation bboxes ---");
for (const id of ["fiji", "japan", "madagascar", "singapore", "maldives", "philippines", "australia", "sumatra", "burma", "tanzania", "vietnam", "thailand", "kenya"]) {
  const d = pathData(id);
  console.log(id, d ? JSON.stringify(bbox(d)) : "MISSING");
}
