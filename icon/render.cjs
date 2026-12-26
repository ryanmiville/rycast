// Renders icon.svg to icon-1024.png with Playwright's Chromium (it draws the SVG filters the
// art uses: blurs and drop shadows). Then `python3 build.py` packs icon.icns from the PNG.
//   node icon/render.cjs
const { chromium } = require("playwright");
const path = require("node:path");

(async () => {
    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1024, height: 1024 } });
    await page.goto("file://" + path.join(__dirname, "icon.svg"));
    await page.screenshot({ path: path.join(__dirname, "icon-1024.png"), omitBackground: true });
    // Icon Composer supplies the tile, mask and shadow. Expand the 824px tile to full bleed.
    await page.evaluate(() => {
        const svg = document.documentElement;
        const mascot = svg.querySelector("g[clip-path] > g");
        svg.replaceChildren(svg.querySelector("defs"), mascot);
        svg.setAttribute("viewBox", "100 100 824 824");
        mascot.querySelector("g[filter]").removeAttribute("filter");
    });
    const assets = path.join(__dirname, "icon.icon", "Assets");
    await page.screenshot({ path: path.join(assets, "Void.png"), omitBackground: true });

    // On the charcoal tile the mascot carries the Iris color.
    await page.evaluate(() => {
        const [top, bottom] = document.querySelectorAll("#body stop");
        top.setAttribute("stop-color", "#c5caff");
        bottom.setAttribute("stop-color", "#5967ec");
    });
    await page.screenshot({ path: path.join(assets, "VoidDark.png"), omitBackground: true });
    await browser.close();
    console.log("wrote " + path.join(__dirname, "icon-1024.png"));
})();
