const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

async function main() {
  const profile = path.resolve(`.tmp-rope-browser-${Date.now()}`);
  if (!profile.startsWith(process.cwd() + path.sep)) throw new Error('Browser profile must be inside workspace');
  const browser = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
  let socket;
  try {
    const portFile = path.join(profile, 'DevToolsActivePort');
    for (let attempt = 0; !fs.existsSync(portFile) && attempt < 150; attempt++) await delay(100);
    const port = fs.readFileSync(portFile, 'utf8').split('\n')[0];
    await delay(500);
    const target = await (await fetch(`http://127.0.0.1:${port}/json/new?http://localhost:3000/product/rope-chain-14k`, { method: 'PUT' })).json();
    socket = new WebSocket(target.webSocketDebuggerUrl);
    await Promise.race([
      new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; socket.onclose = () => reject(new Error('Debugger connection closed')); }),
      delay(5000).then(() => { throw new Error('Debugger connection timed out'); }),
    ]);
    let counter = 0;
    const requests = new Map();
    socket.onmessage = event => {
      const message = JSON.parse(event.data);
      if (!message.id || !requests.has(message.id)) return;
      const { resolve, reject } = requests.get(message.id);
      requests.delete(message.id);
      message.error ? reject(new Error(JSON.stringify(message.error))) : resolve(message.result);
    };
    const send = (method, params = {}) => new Promise((resolve, reject) => {
      const id = ++counter;
      const timeout = setTimeout(() => { requests.delete(id); reject(new Error(`Debugger command timed out: ${method}`)); }, 10000);
      requests.set(id, { resolve: value => { clearTimeout(timeout); resolve(value); }, reject: error => { clearTimeout(timeout); reject(error); } });
      socket.send(JSON.stringify({ id, method, params }));
    });
    const evaluate = async expression => {
      const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
      return result.result.value;
    };
    const until = async (expression, label) => {
      for (let attempt = 0; attempt < 150; attempt++) {
        if (await evaluate(expression)) return;
        await delay(100);
      }
      throw new Error(`Timed out: ${label}`);
    };

    await send('Emulation.setDeviceMetricsOverride', {width: 1280, height: 1000, deviceScaleFactor: 1, mobile: false});
    const ts = require('typescript');
    const data = {exports: {}};
    const code = ts.transpileModule(fs.readFileSync('lib/products.ts', 'utf8'), {compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020}}).outputText;
    new Function('module', 'exports', code)(data, data.exports);
    const products = data.exports.products.filter(p => p.type === 'Chains' && p.chainDisplay);
    const click = text => evaluate(`(() => {const b = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === ${JSON.stringify(text)}); if (!b) throw new Error('Missing control: ' + ${JSON.stringify(text)}); b.click();})()`);
    const optionalClick = text => evaluate(`Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === ${JSON.stringify(text)})?.click()`);
    const imageExpression = (product, src) => `(() => {const image = Array.from(document.querySelectorAll('main img')).find(img => img.alt.startsWith(${JSON.stringify(product.name + ' —')})); return image?.getAttribute('src') === ${JSON.stringify(src)} && image.complete && image.naturalWidth > 0;})()`;
    const expectImage = (product, src) => until(imageExpression(product, src), src);
    const noSizes = async () => assert.deepEqual(await evaluate(`Array.from(document.querySelectorAll('button[aria-pressed="true"]')).map(b => b.textContent.trim()).filter(t => /^\\d+(\\.\\d+)? mm$/.test(t) || /^\\d+"$/.test(t))`), []);
    let total = 0;
    for (const product of products) {
      await send('Page.navigate', {url: 'http://localhost:3000/product/' + product.slug});
      await expectImage(product, product.image);
      await delay(600);
      await noSizes();
      for (const variant of product.variants) {
        await optionalClick(variant.construction);
        if (variant.cut) await optionalClick(variant.cut);
        if (variant.surface) await optionalClick(variant.surface);
        await evaluate(`document.querySelector('button[aria-label="' + ${JSON.stringify(variant.color + ' ' + variant.finish)} + '"]')?.click()`);
        await expectImage(product, variant.sizeGuide.overviewImage);
        await noSizes();
        const widths = [...new Set(variant.sizeGuide.views.map(v => v.widthMm))];
        const lengths = [...new Set(variant.sizeGuide.views.map(v => v.lengthInches))];
        if (product.slug === 'box-link-chain-14k') {
          assert.deepEqual(widths, [0.8, 1, 1.5, 2]);
          assert.deepEqual(lengths, [16, 18, 20, 22]);
          assert.equal(await evaluate(`Array.from(document.querySelectorAll('button')).some(b => ['3 mm', '24"', '26"'].includes(b.textContent.trim()))`), false);
        }
        await click('2 mm');
        await expectImage(product, variant.sizeGuide.views.find(v => v.widthMm === 2 && v.lengthInches === 16).image);
        assert.equal(await evaluate(`Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === '16"').getAttribute('aria-pressed')`), 'true');
        for (const width of widths) {
          await click(width + ' mm');
          for (const length of lengths) {
            await click(length + '"');
            const view = variant.sizeGuide.views.find(v => v.widthMm === width && v.lengthInches === length);
            await expectImage(product, view.image);
            const caption = await evaluate('document.querySelector(\'div[aria-live="polite"]\').textContent');
            assert.ok(caption.includes(width + ' mm') && caption.includes(length + '″') && caption.includes(variant.construction) && caption.includes(variant.color));
            total++;
          }
        }
        const alternate = product.variants.find(v => v.construction !== variant.construction && v.cut === variant.cut && v.surface === variant.surface && v.color === variant.color && v.finish === variant.finish);
        if (alternate) {
          await click(alternate.construction);
          await expectImage(product, alternate.sizeGuide.views.find(v => v.widthMm === widths.at(-1) && v.lengthInches === lengths.at(-1)).image);
          await click(variant.construction);
          await expectImage(product, variant.sizeGuide.views.at(-1).image);
        }
        await evaluate('document.querySelector(\'button[aria-label="View assortment comparison"]\').click()');
        await expectImage(product, variant.sizeGuide.overviewImage);
        await noSizes();
        console.log('PASS', product.name, variant.id, variant.sizeGuide.views.length, 'sizes, automatic 16-inch selection, overview reset');
      }
    }
    await send('Page.navigate', {url: 'http://localhost:3000/catalog?collection=Gold&type=Chains'});
    for (const product of products) {
      if (product.slug === 'paperclip-chain-14k') await click('2');
      await until(`document.querySelector('a[href="/product/${product.slug}"]') !== null`, product.slug + ' catalog card');
      await evaluate(`document.querySelector('a[href="/product/${product.slug}"]').scrollIntoView({block: 'center'})`);
      await until(`(() => {const card = document.querySelector('a[href="/product/${product.slug}"]'); const img = card?.querySelector('img'); return img?.getAttribute('src') === ${JSON.stringify(product.image)} && img.complete && img.naturalWidth > 0;})()`, product.slug + ' catalog assortment');
      const text = await evaluate(`document.querySelector('a[href="/product/${product.slug}"]').textContent`);
      for (const width of product.chainDisplay.widthsMm) assert.ok(text.includes(width + ' mm'));
      assert.ok(text.includes(product.chainDisplay.minLengthInches + '–' + product.chainDisplay.maxLengthInches));
    }
    console.log('PASS all', products.length, 'catalog assortment cards and', total, 'individual size photos');
    const zoomProduct = products.find(p => p.slug === 'paperclip-chain-14k');
    await send('Page.navigate', {url: 'http://localhost:3000/product/' + zoomProduct.slug});
    await expectImage(zoomProduct, zoomProduct.image);
    await delay(500);
    const zoomSelector = `Array.from(document.querySelectorAll('main img')).find(img => img.alt.startsWith(${JSON.stringify(zoomProduct.name + ' —')}))`;
    await evaluate(`${zoomSelector}.scrollIntoView({block: 'center'})`);
    const bounds = await evaluate(`(() => {const b = ${zoomSelector}.getBoundingClientRect(); return {x: b.x, y: b.y, width: b.width, height: b.height};})()`);
    await send('Input.dispatchMouseEvent', {type: 'mouseMoved', x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2});
    await until('document.querySelector("[data-product-zoom]") !== null', 'hover magnifier appears');
    const position = await evaluate('document.querySelector("[data-product-zoom]").style.backgroundPosition');
    await send('Input.dispatchMouseEvent', {type: 'mouseMoved', x: bounds.x + bounds.width / 2 + 30, y: bounds.y + bounds.height / 2 + 30});
    await until(`document.querySelector('[data-product-zoom]')?.style.backgroundPosition !== ${JSON.stringify(position)}`, 'magnifier follows pointer');
    await click('2 mm');
    await expectImage(zoomProduct, zoomProduct.variants[0].sizeGuide.views[0].image);
    assert.equal(await evaluate('document.querySelector("[data-product-zoom]") === null'), true);
    console.log('PASS magnifier follows pointer and resets when the selected photo changes');
    await send('Emulation.setDeviceMetricsOverride', {width: 390, height: 844, deviceScaleFactor: 1, mobile: true});
    await send('Page.navigate', {url: 'http://localhost:3000/product/paperclip-chain-14k'});
    await until(`Array.from(document.querySelectorAll('button')).some(b => b.textContent.trim() === '6 mm')`, 'mobile chain controls');
    assert.equal(await evaluate('document.documentElement.scrollWidth <= innerWidth'), true);
    console.log('PASS mobile gallery fits viewport');
  } finally {
    socket?.close();
    browser.kill();
    await delay(1000);
    try { fs.rmSync(profile, { recursive: true, force: true }); } catch { console.log('Temporary Chrome profile still closing:', profile); }
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
