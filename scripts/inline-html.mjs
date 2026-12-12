import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const dir = "dist-single";
let html = readFileSync(join(dir, "index.html"), "utf8");

const files = [];
function collect(folder) {
  for (const name of readdirSync(folder)) {
    const path = join(folder, name);
    if (statSync(path).isDirectory()) collect(path);
    else files.push(path);
  }
}
collect(dir);

const css = files.find((path) => path.endsWith(".css"));
const js = files.find((path) => path.endsWith(".js"));
if (!css || !js) {
  console.error("Thiếu file css hoặc js sau khi build");
  process.exit(1);
}

const cssText = readFileSync(css, "utf8").replace(/<\/style/gi, "<\\/style");
const jsText = readFileSync(js, "utf8").replace(/<\/script/gi, "<\\/script");

html = html.replace(/<link\b[^>]*rel="stylesheet"[^>]*>/, () => `<style>${cssText}</style>`);
html = html.replace(/<script\b[^>]*\bsrc="[^"]+"[^>]*>\s*<\/script>/, () => `<script>\n${jsText}\n</script>`);

if (/<script\b[^>]*\bsrc=/.test(html) || /<link\b[^>]*rel="stylesheet"/.test(html)) {
  console.error("Chưa nhúng hết JS/CSS vào index.html");
  process.exit(1);
}

const scriptTag = html.match(/<script>[\s\S]*<\/script>/);
if (!scriptTag) {
  console.error("Không thấy script đã nhúng");
  process.exit(1);
}
html = html.split(scriptTag[0]).join("");
html = html.split("</body>").join(`${scriptTag[0]}\n</body>`);
if (!jsText.includes("Bắt đầu") && !html.includes("Bắt đầu")) {
  console.error("Bundle không chứa chữ của game");
  process.exit(1);
}

writeFileSync(join(dir, "index.html"), html);
console.log("dist-single/index.html", html.length, "bytes");
