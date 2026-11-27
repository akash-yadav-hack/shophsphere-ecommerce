import fs from "fs";
import path from "path";

const map = {
  "#F7F5F0": "#F5F1E9", "#f7f5f0": "#F5F1E9",
  "#E8E3D9": "#DED7CB", "#e8e3d9": "#DED7CB",
  "#202923": "#29251F",
  "#77766F": "#625F59", "#77766f": "#625F59",
  "#C2A477": "#C3A77D", "#c2a477": "#C3A77D",
  "#FAF9F6": "#F5F1E9", "#faf9f6": "#F5F1E9",
  "#F3F1EC": "#DED7CB", "#f3f1ec": "#DED7CB",
  "#191919": "#29251F", "#777777": "#625F59", "#B69B78": "#C3A77D",
};

function walk(dir) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    const s = fs.statSync(p);
    if (s.isDirectory()) walk(p);
    else if (/\.(tsx|ts|css)$/.test(f)) {
      let c = fs.readFileSync(p, "utf8");
      const o = c;
      for (const [k, v] of Object.entries(map)) c = c.split(k).join(v);
      if (c !== o) { fs.writeFileSync(p, c); console.log(p); }
    }
  }
}
walk("src");
