import assert from "node:assert/strict";
import test from "node:test";
import { JSDOM } from "jsdom";
import { readFileSync } from "node:fs";
test("Built website: login, demo, daily log, scheduling, navigation, settings and Tamil", async (t) => {
  const html = readFileSync("dist/index.html", "utf8");
  const { window } = new JSDOM(html, { url: "http://localhost/" });
  const { document } = window;
  window.scrollTo = () => {};
  window.HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  window.HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  for (const k of [
    "window",
    "document",
    "localStorage",
    "navigator",
    "FormData",
    "HTMLElement",
    "HTMLInputElement",
    "Event",
    "MutationObserver",
    "Element",
    "Node",
  ])
    Object.defineProperty(globalThis, k, {
      value: window[k],
      configurable: true,
    });
  globalThis.fetch = async () =>
    new Response('{"error":"Please sign in"}', {
      status: 401,
      headers: { "content-type": "application/json" },
    });
  const timer = globalThis.setInterval;
  globalThis.setInterval = (...args) => timer(...args).unref();
  t.after(() => {
    window.close();
    globalThis.setInterval = timer;
  });
  const { fireEvent, waitFor } = await import("@testing-library/dom");
  await import("../dist" + html.match(/src="(\/assets\/index-[^"]+.js)"/)[1]);
  const $ = (q) => document.querySelector(q);
  const click = async (text) => {
    const button = await waitFor(() => {
      const b = Array.from(document.querySelectorAll("button")).find(
        (x) => x.textContent.trim() === text,
      );
      assert(b, text + " absent");
      return b;
    });
    fireEvent.click(button);
    await new Promise((r) => setTimeout(r, 40));
  };
  await click("Explore demo data");
  assert.equal($(".ring").textContent, "40%");
  await click("Mark taken");
  fireEvent.click($("dialog .primary"));
  await waitFor(() => assert.equal($(".ring").textContent, "60%"));
  await click("Add medication");
  for (const [k, v] of Object.entries({ name: "Example", dose: "Sample" }))
    fireEvent.input($("input[name=" + k + "]"), { target: { value: v } });
  await click("Save");
  await waitFor(() =>
    assert.equal(document.querySelectorAll(".dose").length, 6),
  );
  for (const page of [
    "Medications",
    "Calendar",
    "History",
    "Appointments",
    "Prescriptions",
    "Care circle",
    "Settings",
  ]) {
    await click(page);
    assert.equal($("h1").textContent, page);
  }
  await click("Large text");
  assert(document.documentElement.classList.contains("large"));
  await click("தமிழ்");
  assert.equal($("h1").textContent, "அமைப்புகள்");
});
