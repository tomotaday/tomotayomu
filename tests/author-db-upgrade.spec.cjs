const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const assert = require("node:assert/strict");

const DB = "tomotaYomuWorksDB";
const BASE = "http://127.0.0.1:4173";
const server = spawn("python3", ["-m", "http.server", "4173", "--bind", "127.0.0.1"], {
  stdio: "ignore"
});

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

async function openSeededV2(page) {
  await page.goto(BASE + "/");
  await page.evaluate(async dbName => {
    await new Promise((resolve, reject) => {
      const request = indexedDB.open(dbName, 2);
      request.onupgradeneeded = () => {
        const db = request.result;
        db.createObjectStore("works", { keyPath: "id" });
        db.createObjectStore("shelves", { keyPath: "shelf_id" });
      };
      request.onsuccess = () => {
        const db = request.result;
        const tx = db.transaction(["works", "shelves"], "readwrite");
        tx.objectStore("works").put({ id: "narou:N1234AB", title: "作品A", authorId: "author-1", bookmark: 12 });
        tx.objectStore("works").put({ id: "note:abc", title: "作品B", synopsis: "保持確認用" });
        tx.objectStore("shelves").put({ shelf_id: "shelf01", name: "📌", display_order: 1 });
        tx.oncomplete = () => { db.close(); resolve(); };
        tx.onerror = () => reject(tx.error);
      };
      request.onerror = () => reject(request.error);
    });
  }, DB);
}

async function readSnapshot(page) {
  return page.evaluate(dbName => new Promise((resolve, reject) => {
    const request = indexedDB.open(dbName);
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction(["works", "shelves"], "readonly");
      const works = [], shelves = [];
      const collect = (store, target) => new Promise((ok, no) => {
        const cursor = tx.objectStore(store).openCursor();
        cursor.onsuccess = () => {
          const item = cursor.result;
          if (item) { target.push(item.value); item.continue(); }
          else ok();
        };
        cursor.onerror = () => no(cursor.error);
      });
      Promise.all([collect("works", works), collect("shelves", shelves)])
        .then(() => { const result = { version: db.version, works, shelves,
          stores: Array.from(db.objectStoreNames) }; db.close(); resolve(result); })
        .catch(error => { db.close(); reject(error); });
    };
    request.onerror = () => reject(request.error);
  }), DB);
}

(async () => {
  let browser;
  try {
    await delay(800);
    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext();
    const page = await context.newPage();
    await openSeededV2(page);
    const before = await readSnapshot(page);
    assert.equal(before.version, 2);
    assert.equal(before.works.length, 2);
    assert.equal(before.shelves.length, 1);

    await page.goto(BASE + "/tools/author/author-db-upgrade-v3.html");
    page.on("dialog", dialog => dialog.accept());
    await page.getByRole("button", { name: "確認してDBをv3へ更新" }).click();
    await page.getByText(/更新完了：tomotaYomuWorksDB v3/).waitFor({ timeout: 10000 });

    const after = await readSnapshot(page);
    assert.equal(after.version, 3);
    assert.deepEqual(after.works, before.works, "works records changed during migration");
    assert.deepEqual(after.shelves, before.shelves, "shelves records changed during migration");
    assert.ok(after.stores.includes("authorGroups"));
    assert.ok(after.stores.includes("authorGroupMembers"));
    assert.deepEqual(after.stores.includes("works"), true);
    assert.deepEqual(after.stores.includes("shelves"), true);

    const indexCheck = await page.evaluate(dbName => new Promise((resolve, reject) => {
      const request = indexedDB.open(dbName);
      request.onsuccess = () => {
        const db = request.result;
        const tx = db.transaction("authorGroupMembers", "readonly");
        const indexNames = Array.from(tx.objectStore("authorGroupMembers").indexNames);
        db.close();
        resolve(indexNames);
      };
      request.onerror = () => reject(request.error);
    }), DB);
    assert.ok(indexCheck.includes("groupId"), "groupId index missing");

    page.removeAllListeners("dialog");
    await page.reload();
    page.once("dialog", dialog => dialog.accept());
    await page.getByRole("button", { name: "確認してDBをv3へ更新" }).click();
    await page.getByText("すでにv3です。追加ストアも確認できました。").waitFor({ timeout: 5000 });
    await context.close();

    const emptyContext = await browser.newContext();
    const emptyPage = await emptyContext.newPage();
    await emptyPage.goto(BASE + "/tools/author/author-db-upgrade-v3.html");
    emptyPage.on("dialog", dialog => dialog.accept());
    await emptyPage.getByRole("button", { name: "確認してDBをv3へ更新" }).click();
    await emptyPage.getByText(/正本DBが見つかりません。新規DBは作成しません。/).waitFor({ timeout: 5000 });
    const databases = await emptyPage.evaluate(() => indexedDB.databases());
    assert.ok(!databases.some(item => item.name === DB), "missing DB was unexpectedly created");
    await emptyContext.close();

    console.log("PASS: v2→v3 migration preserves works/shelves, creates required stores/index, is idempotent, and refuses to create a missing DB.");
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  } finally {
    if (browser) await browser.close();
    server.kill();
  }
})();
