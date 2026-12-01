import test from "node:test";
import assert from "node:assert/strict";
import { attachWebGLContextLifecycle } from "../src/webglContextLifecycle.js";

test("prevents default on context loss, reports restoration, and detaches listeners", () => {
  const canvas = new EventTarget();
  const calls = [];
  const detach = attachWebGLContextLifecycle(canvas, {
    onLost: (event) => calls.push(["lost", event]),
    onRestored: () => calls.push(["restored"]),
  });

  const lost = new Event("webglcontextlost", { cancelable: true });
  canvas.dispatchEvent(lost);
  canvas.dispatchEvent(new Event("webglcontextrestored"));

  assert.equal(lost.defaultPrevented, true);
  assert.equal(calls.length, 2);
  assert.equal(calls[0][0], "lost");
  assert.equal(calls[0][1], lost);
  assert.deepEqual(calls[1], ["restored"]);

  detach();
  canvas.dispatchEvent(new Event("webglcontextlost", { cancelable: true }));
  canvas.dispatchEvent(new Event("webglcontextrestored"));
  assert.equal(calls.length, 2);
});
