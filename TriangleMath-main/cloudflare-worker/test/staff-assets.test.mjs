import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

const source = await readFile(new URL("../index.js", import.meta.url), "utf8");
const { default: worker } = await import(
  `data:text/javascript;base64,${Buffer.from(source).toString("base64")}`
);
const page = await readFile(new URL("../public/staff-north-west.html", import.meta.url), "utf8");

test("every file the staff page links to exists and is a protected worker route", async () => {
  const paths = [...page.matchAll(/(?:href|src)="(\/staff\/assets\/[^"]+)"/g)].map(match => match[1]);
  assert.equal(paths.length, 6);
  const modules = ["api", "table", "records", "corrections", "utils"].map(n => `/staff/assets/js/${n}.js`);
  for (const path of [...paths, ...modules]) {
    await readFile(new URL(`../public${path}`, import.meta.url));
    assert.ok(source.includes(`"${path}"`), path);
    const response = await worker.fetch(new Request(`https://example.test${path}`), {});
    assert.notEqual(response.status, 200);
    assert.notEqual(response.status, 403);
  }
});
