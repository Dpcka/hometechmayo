// Local-only end-to-end harness: real SQLite/image decoding, mocked Access keys,
// Turnstile and Brevo. No requests or emails are sent to production.
import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { resolve, extname, relative } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import {
  fixture,
  submit,
  valid,
  moderation,
  png,
} from "../tests/reviews-fixture.mjs";
import { handleReviews } from "../server/reviews/worker.mjs";
import { authenticate } from "../server/reviews/auth.mjs";
const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);
const root = resolve(fileURLToPath(new URL("..", import.meta.url))),
  output = resolve(
    process.env.REVIEWS_SCREENSHOTS || "work/reviews-screenshots",
  );
await mkdir(output, { recursive: true });
const f = await fixture();
const sample = await submit(f, valid({ photoCount: 2, photoConsent: true })),
  photo = (await sample.upload(await png())).data.id;
const secondPhoto = (await sample.upload(await png())).data.id;
await sample.finish();
await f.mutate(
  sample.id,
  moderation({
    images: [
      {
        id: photo,
        status: "approved",
        caption: "Test-only completed work photograph",
      },
      {
        id: secondPhoto,
        status: "approved",
        caption: "Second test-only work photograph",
      },
    ],
    project: "furniture-assembly",
  }),
);
const types = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
};
const server = createServer(async (req, res) => {
  try {
    const origin = "http://127.0.0.1:" + server.address().port,
      url = new URL(req.url, origin),
      headers = new Headers();
    for (const [key, value] of Object.entries(req.headers))
      if (value)
        headers.set(key, Array.isArray(value) ? value.join(",") : value);
    let response;
    if (url.pathname.startsWith("/api/reviews")) {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      response = await handleReviews(
        new Request(url, {
          method: req.method,
          headers,
          body: ["GET", "HEAD"].includes(req.method)
            ? undefined
            : Buffer.concat(chunks),
        }),
        f.env,
        f.fetcher,
      );
    } else if (url.pathname.startsWith("/api/"))
      response = Response.json({ enabled: false }, { status: 503 });
    else {
      if (url.pathname.startsWith("/admin/")) {
        try {
          await authenticate(new Request(url, { headers }), f.env, f.fetcher);
        } catch {
          res.writeHead(403);
          res.end("Owner sign-in required");
          return;
        }
      }
      const pathname = decodeURIComponent(url.pathname),
        file = resolve(
          root,
          "." +
            (pathname === "/"
              ? "/index.html"
              : pathname.includes(".")
                ? pathname
                : pathname + ".html"),
        );
      if (relative(root, file).startsWith("..")) throw Error();
      response = new Response(await readFile(file), {
        headers: {
          "Content-Type": types[extname(file)] || "application/octet-stream",
        },
      });
    }
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  } catch {
    res.writeHead(404);
    res.end("Not found");
  }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const base = "http://127.0.0.1:" + server.address().port;
f.env.SITE_ORIGIN = base;
f.setTurnstile({ success: true, action: "review", hostname: "127.0.0.1" });
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "msedge",
  headless: true,
});
const errors = [];
const turnstile = `window.turnstile={render:(target,options)=>{document.querySelector(target).textContent='Spam protection (local test)';queueMicrotask(()=>options.callback('mock-only'));return 'mock-widget';},remove:()=>document.querySelector('#review-turnstile').replaceChildren(),reset:()=>{}};`;
async function context(options = {}) {
  const ctx = await browser.newContext(options);
  await ctx.route("**/*", async (route) => {
    const url = route.request().url();
    if (url.startsWith(base)) return route.continue();
    if (url.startsWith("https://challenges.cloudflare.com/turnstile/"))
      return route.fulfill({
        contentType: "application/javascript",
        body: turnstile,
      });
    return route.abort();
  });
  ctx.on("page", (page) =>
    page.on("pageerror", (error) => errors.push(error.message)),
  );
  return ctx;
}
async function settledCarousel(page) {
  await page.waitForFunction(() => {
    const track = document.querySelector('#home-reviews-track');
    const previous = window.carouselTestPosition;
    if (!previous || Math.abs(previous.left-track.scrollLeft)>.1 || previous.width!==track.clientWidth) {
      window.carouselTestPosition={left:track.scrollLeft,width:track.clientWidth,since:performance.now()};
      return false;
    }
    return performance.now()-previous.since>180;
  });
  await page.waitForFunction(() => {
    const track=document.querySelector('#home-reviews-track'),bounds=track.getBoundingClientRect();
    const step=track.children[0].getBoundingClientRect().width+20;
    const card=track.children[Math.round(track.scrollLeft/step)].getBoundingClientRect();
    return Math.abs(track.scrollLeft/step-Math.round(track.scrollLeft/step))<.01 &&
      card.left>=bounds.left-1 && card.right<=bounds.right+1 && card.top>=bounds.top-1 && card.bottom<=bounds.bottom+1;
  });
}
try {
  for (const width of [360, 390, 768, 1280]) {
    const ctx = await context({
      viewport: { width, height: 900 },
      isMobile: width < 600,
      hasTouch: width < 600,
    });
    const page = await ctx.newPage();
    await page.goto(base + "/reviews");
    await page.locator('[data-review-source="Website"]').first().waitFor();
    assert.equal(await page.locator("#review-form").count(), 0);
    const columns = await page.locator('#website-reviews').evaluate(list => new Set([...list.children].filter(card=>!card.hidden).map(card=>Math.round(card.getBoundingClientRect().left))).size);
    assert.equal(columns, width >= 1024 ? 3 : width > 600 ? 2 : 1);
    await page.waitForFunction(() => document.querySelector('#website-reviews').hasAttribute('data-masonry'));
    const placement = await page.locator('#website-reviews').evaluate(list => [...list.children].filter(c=>!c.hidden).map(c=>({id:c.id,top:parseFloat(c.style.top),left:parseFloat(c.style.left),height:c.getBoundingClientRect().height})));
    assert.ok(placement.every((card,i)=>i===0 || card.top>=placement[i-1].top));
    for (let i=0;i<placement.length;i++) for(let j=i+1;j<placement.length;j++)
      if (placement[i].left===placement[j].left) assert.ok(placement[j].top>=placement[i].top+placement[i].height+19);
    assert.equal(placement[0].id,'review-'+sample.id);
    const reject = page.getByRole("button", {
      name: "Reject analytics",
      exact: true,
    });
    if (await reject.isVisible()) await reject.click();
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "reviews overflow " + width,
    );
    assert.equal(
      await page.locator('script[src*="googletagmanager.com"]').count(),
      0,
    );
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.screenshot({
      path: resolve(output, `reviews-${width}.png`),
      fullPage: true,
    });
    await page.locator(".review-thumbnails button").first().focus();
    await page.keyboard.press("Enter");
    assert.equal(await page.locator("dialog[open]").count(), 1);
    await page.keyboard.press("ArrowRight");
    assert.match(
      await page
        .locator(".review-viewer .project-viewer-caption")
        .textContent(),
      /2 of 2/,
    );
    await page.keyboard.press("Tab");
    assert.equal(
      await page.evaluate(() =>
        Boolean(document.activeElement.closest("dialog[open]")),
      ),
      true,
    );
    if (width === 390) {
      await page.evaluate(() => {
        const stage = document.querySelector(
          ".review-viewer .project-viewer-stage",
        );
        stage.dispatchEvent(
          new TouchEvent("touchstart", {
            touches: [
              new Touch({
                identifier: 1,
                target: stage,
                clientX: 80,
                clientY: 100,
              }),
            ],
          }),
        );
        stage.dispatchEvent(
          new TouchEvent("touchend", {
            changedTouches: [
              new Touch({
                identifier: 1,
                target: stage,
                clientX: 200,
                clientY: 105,
              }),
            ],
          }),
        );
      });
      assert.match(
        await page
          .locator(".review-viewer .project-viewer-caption")
          .textContent(),
        /1 of 2/,
      );
    }

    await page.keyboard.press("Escape");
    assert.equal(await page.locator("dialog[open]").count(), 0);
    assert.equal(
      await page
        .locator(".review-thumbnails button")
        .first()
        .evaluate((el) => el === document.activeElement),
      true,
    );
    await page.route("**/api/reviews/images/**/480", route => route.fulfill({status:404,body:"Not found"}));
    await page.reload();
    await page.waitForFunction(() => document.querySelectorAll('[data-review-source="Website"]').length && !document.querySelector('.review-thumbnails'));
    await page.unroute("**/api/reviews/images/**/480");
    await page.goto(base + "/leave-review");
    await page.locator("#review-submit:not([disabled])").waitFor();
    assert.equal(await page.locator(".website-review-card").count(), 0);
    assert.equal(await page.locator('input[name=rating]:checked').count(), 0);
    assert.equal(await page.locator("#review-photo-consent-field").isVisible(), false);
    await page.screenshot({path: resolve(output, `leave-review-${width}.png`), fullPage:true});
    assert.equal(await page.locator("#review-form").evaluate(form => form.checkValidity()), false);
    const firstRating = page.locator('input[name=rating][value="1"]');
    await firstRating.focus();
    await page.keyboard.press("ArrowRight");
    assert.equal(await page.locator('input[name=rating][value="2"]').isChecked(), true);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    if (width === 390) {
      await page.locator("#review-name").fill("Browser Test Only");
      await page.locator('input[name=rating][value="4"]').check();
      await page
        .locator("#review-text")
        .fill(
          "A local browser test review that must never be published to production.",
        );
      const chooserPromise = page.waitForEvent("filechooser");
      await page.locator(".add-review-photos").click();
      const chooser = await chooserPromise;
      await chooser.setFiles([{name:"test.png",mimeType:"image/png",buffer:await png()}]);
      assert.equal(await page.locator("#review-photo-previews li").count(), 1);
      assert.equal(await page.locator("#review-photo-consent-field").isVisible(), true);
      assert.equal(await page.locator("#review-photo-consent").getAttribute("required"), "");
      await page.locator("#review-photo-previews button").click();
      assert.equal(await page.locator("#review-photo-previews li").count(), 0);
      assert.equal(await page.locator("#review-photo-consent-field").isVisible(), false);
      await page
        .locator("#review-photos")
        .setInputFiles([
          { name: "test.png", mimeType: "image/png", buffer: await png() },
        ]);
      await page.locator("#review-photo-consent").check();
      await page.locator("input[name=consent]").check();
      await page.locator("#review-submit").click();
      await page.locator("#review-success:not([hidden])").waitFor();
      assert.equal(await page.locator('#review-success a').getAttribute('href'), '/reviews');
      assert.equal(await page.locator("#review-turnstile").textContent(), "");
      assert.equal(await page.locator("#review-form").isVisible(), false);
      await page.evaluate(() =>
        window.scrollTo({ top: 0, behavior: "instant" }),
      );
      await page.screenshot({
        path: resolve(output, "reviews-success-390.png"),
        fullPage: true,
      });
    }
    await page.goto(base + "/");
    await page.locator("#home-reviews-track").waitFor();
    assert.equal(
      await page
        .locator('#home-reviews-track [data-review-source="Website"]')
        .count(),
      1,
    );
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "homepage overflow " + width,
    );
    const homeReject = page.getByRole("button", {name:"Reject analytics", exact:true});
    if (await homeReject.isVisible()) await homeReject.click();
    await page.locator("#reviews").scrollIntoViewIfNeeded();
    const carouselLayout = await page.locator('#home-reviews-track').evaluate(track => {
      const cards = [...track.children];
      return {visible:Math.round((track.clientWidth + 20)/(cards[0].getBoundingClientRect().width + 20)),
        heights:cards.slice(0,Math.round((track.clientWidth + 20)/(cards[0].getBoundingClientRect().width + 20))).map(card=>card.getBoundingClientRect().height)};
    });
    assert.equal(carouselLayout.visible, width >= 1024 ? 3 : width > 600 ? 2 : 1);
    assert.ok(Math.max(...carouselLayout.heights)-Math.min(...carouselLayout.heights)<2);
    await page.locator('[data-unified-next]').click();
    await page.waitForFunction(() => document.querySelector('#home-reviews-track').scrollLeft > 20);
    if(width===390) await settledCarousel(page);
    await page.locator('[data-unified-prev]').click();
    await page.waitForFunction(() => document.querySelector('#home-reviews-track').scrollLeft < 2);
    await page.locator('[data-unified-indicators] button').last().click();
    await page.waitForFunction(() => {const t=document.querySelector('#home-reviews-track');return Math.abs(t.scrollWidth-t.clientWidth-t.scrollLeft)<2;});
    await page.locator('[data-unified-indicators] button').first().click();
    await page.waitForFunction(() => document.querySelector('#home-reviews-track').scrollLeft < 2);
    await page.locator('[data-unified-pause]').click();
    assert.equal(await page.locator('[data-unified-pause]').getAttribute('aria-label'),'Play review slideshow');
    await page.locator('[data-unified-pause]').click();
    await page.locator('#home-reviews-track a').first().focus();
    await page.keyboard.press('ArrowRight');
    await page.waitForFunction(() => document.querySelector('#home-reviews-track').scrollLeft > 20);
    await page.keyboard.press('ArrowLeft');
    await page.waitForFunction(() => document.querySelector('#home-reviews-track').scrollLeft < 2);
    const controlRow = await page.locator('.reviews-controls').evaluate(row => {
      const controls = [...row.querySelectorAll('[data-unified-prev], [data-unified-indicators] button:first-child, [data-unified-next], [data-unified-pause]')].map(node=>node.getBoundingClientRect());
      return {centres:controls.map(r=>r.y+r.height/2),x:controls.map(r=>r.x),overflow:row.scrollWidth>row.clientWidth};
    });
    assert.ok(Math.max(...controlRow.centres)-Math.min(...controlRow.centres)<2);
    assert.equal(controlRow.overflow,false);
    assert.ok(controlRow.x.every((x,i,values)=>i===0 || x>values[i-1]));
    assert.equal(await page.locator('#home-reviews-track a').first().evaluate(link=>link.matches(':focus-visible')),true);
    assert.equal(await page.locator('.unified-review-carousel').evaluate(node=>getComputedStyle(node).outlineStyle),'none');
    await page.locator('[data-unified-next]').click();
    assert.equal(await page.locator('[data-unified-next]').evaluate(node=>node.matches(':focus-visible')),false);
    await page.locator('[data-unified-prev]').click();
    await page.waitForFunction(() => document.querySelector('#home-reviews-track').scrollLeft < 2);
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.locator('[data-unified-pause]').waitFor({state:"hidden"});
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.evaluate(() => {const section = document.querySelector("#reviews"); window.scrollTo({top:section.offsetTop - 100,behavior:"instant"});});
    if (width < 600) {
      const touch = await ctx.newCDPSession(page);
      const box = await page.locator('#home-reviews-track').boundingBox();
      const x = Math.round(box.x + box.width * .8), y = Math.round(Math.max(120,box.y + box.height * .5));
      await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
      for(let step=1;step<=8;step++) {
        await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-step*24,y}]});
        await page.waitForTimeout(20);
      }
      await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      await page.waitForFunction(() => document.querySelector('#home-reviews-track').scrollLeft>20);
      await touch.detach();
      await settledCarousel(page);
      await page.locator('[data-unified-indicators] button').first().click();
      await page.waitForFunction(() => document.querySelector('#home-reviews-track').scrollLeft<2);
    }
    if(width<600) {
      await settledCarousel(page);
      await page.waitForFunction(() => document.querySelector('#backToTop').hidden);
      const actions=await page.locator('.unified-reviews .reviews-actions').evaluate(node=>[...node.querySelectorAll('a')].map(a=>({width:a.getBoundingClientRect().width,height:a.getBoundingClientRect().height})));
      assert.ok(actions.every(a=>a.width>=44 && a.height>=44));
    }
    await page.mouse.move(0,0);
    await page.screenshot({path: resolve(output, `home-reviews-${width}.png`), fullPage:false});
    await page.goto(base + "/reviews#leave-review");
    assert.equal(new URL(page.url()).pathname, "/reviews");
    assert.equal(await page.locator("#review-form").count(), 0);
    await page.locator('[data-source="Google"]').click();
    assert.equal(await page.locator('[data-review-source="Google"]:visible').count(), 3);
    assert.equal(await page.locator('[data-review-source="Website"]:visible').count(), 0);
    await page.goto(base + "/reviews#review-" + sample.id);
    await page.locator("#review-" + sample.id).waitFor();
    assert.equal(await page.locator("#review-" + sample.id).isVisible(), true);
    await page.route("**/api/reviews?*", route => route.fulfill({status:503,json:{error:"Unavailable"}}));
    await page.goto(base + "/reviews");
    await page.locator("#reviews-status").filter({hasText:"not available"}).waitFor();
    assert.equal(await page.locator('[data-review-source="Google"]').count(), 3);
    assert.equal(await page.locator('[data-review-source="Bark"]').count(), 1);
    await ctx.close();
  }
  // The actual contact timer must not open over reviews; an already-open
  // automatic popup closes when reviews enter the viewport. Manual links stay intact.
  for(const startOnReviews of [true,false]) {
    const ctx = await context({viewport:{width:390,height:900},reducedMotion:'reduce'});
    const page = await ctx.newPage();
    await page.clock.install();
    await page.goto(base + (startOnReviews ? '/#reviews' : '/'));
    await page.evaluate(onReviews => window.scrollTo({top:onReviews ? document.querySelector('#reviews').offsetTop-100 : 0,behavior:'instant'}),startOnReviews);
    await page.clock.fastForward(5500);
    assert.equal(await page.locator('#whatsappWidget').isVisible(),!startOnReviews);
    if(!startOnReviews) {
      await page.evaluate(() => window.scrollTo({top:document.querySelector('#reviews').offsetTop-100,behavior:'instant'}));
      await page.clock.runFor(100);
      assert.equal(await page.locator('#whatsappWidget').isVisible(),false);
    }
    assert.match(await page.locator('.whatsapp-float').getAttribute('href'),/^https:\/\/wa.me\/353833498496/);
    await ctx.close();
  }
  {
    const ctx = await context({viewport:{width:390,height:900},reducedMotion:'reduce'});
    const page = await ctx.newPage();
    await page.clock.install();
    await page.goto(base + '/leave-review');
    await page.locator('#review-submit:not([disabled])').waitFor();
    await page.clock.fastForward(5500);
    assert.equal(await page.locator('#whatsappWidget').isVisible(),false);
    assert.equal(await page.locator('#review-form').isVisible(),true);
    await ctx.close();
  }
  // Test absence of Access independently from the authenticated owner context.
  const denied = await fetch(base + "/admin/reviews");
  assert.equal(denied.status, 403);
  for (const width of [390, 1280]) {
    const ctx = await context({
        viewport: { width, height: 900 },
        extraHTTPHeaders: { "Cf-Access-Jwt-Assertion": f.token },
      }),
      page = await ctx.newPage();
    await page.goto(base + "/admin/reviews");
    await page
      .locator("#admin-status")
      .filter({ hasText: "Owner access verified" })
      .waitFor();
    await page.locator("#admin-filter").selectOption("approved");
    await page.locator(".admin-review-item").first().click();
    await page.locator("#admin-editor").waitFor();
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "admin overflow " + width,
    );
    await page
      .getByRole("button", { name: "Preview public appearance" })
      .click();
    await page.locator(".review-preview-dialog[open]").waitFor();
    await page.keyboard.press("Escape");
    if (width === 390) {
      await page
        .getByLabel("Internal moderation notes")
        .fill("Checked on a local mobile test.");
      await page.getByRole("button", { name: "Save moderation" }).click();
      await page
        .locator("#admin-status")
        .filter({ hasText: "Moderation saved" })
        .waitFor();
      await page.locator("#business-photo-permission").check();
      await page
        .getByLabel("Add business photographs")
        .setInputFiles([
          { name: "owner.png", mimeType: "image/png", buffer: await png() },
        ]);
      await page
        .locator("#admin-status")
        .filter({ hasText: "Photographs added privately" })
        .waitFor();
      assert.equal(await page.locator(".admin-image").count(), 3);
      await page.getByRole("button", { name: "Move up" }).last().click();
      await page
        .locator("select[name^=photo-]")
        .first()
        .selectOption("approved");
      await page.getByRole("button", { name: "Save moderation" }).click();
      await page
        .locator("#admin-status")
        .filter({ hasText: "Moderation saved" })
        .waitFor();
    }
    // Exercise real local owner removal on phone and desktop with Cron/retention off.
    f.env.REVIEWS_RETENTION_ENABLED = "false";
    const photoControl = page.locator("select[name^=photo-]").first();
    const removedId = (await photoControl.getAttribute("name")).slice("photo-".length);
    await photoControl.selectOption("removed");
    await page.getByRole("button", { name: "Save moderation" }).click();
    await page.locator("#admin-status").filter({ hasText: "Moderation saved" }).waitFor();
    assert.ok(![...f.objects.keys()].some(key => key.includes(removedId)));
    assert.equal((await fetch(base + `/api/reviews/images/${removedId}/480`)).status, 404);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.screenshot({
      path: resolve(output, `reviews-admin-${width}.png`),
      fullPage: true,
    });
    await ctx.close();
  }
  assert.deepEqual(errors, []);
  console.log(
    JSON.stringify(
      {
        passed: true,
        widths: [360, 390, 768, 1280],
        adminWidths: [390, 1280],
        pageErrors: errors,
        localOnly: true,
        screenshots: output,
        brevoRequestsMocked: f.calls.mail.length,
      },
      null,
      2,
    ),
  );
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}
