import { build } from "vite";
import fs from "node:fs";
await build({
  base: "./",
  build: {
    modulePreload: false,
    rollupOptions: { output: { format: "iife", inlineDynamicImports: true } },
  },
});
const html = fs.readFileSync("dist/index.html", "utf8");
const js = fs.readFileSync(
  "dist/assets/" + fs.readdirSync("dist/assets").find((f) => f.endsWith(".js")),
  "utf8",
);
const license = fs.readFileSync("node_modules/three/LICENSE", "utf8");
fs.writeFileSync(
  "Midnight-Snack-Thief.html",
  html
    .replace(/<script type="module".*?<\/script>/, "")
    .replace(
      "</body>",
      () =>
        "<script>/*" +
        license +
        "*/\n" +
        js.replaceAll("</script", "<\\/script") +
        "</script></body>",
    ),
);
