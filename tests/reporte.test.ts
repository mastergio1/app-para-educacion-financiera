import assert from "node:assert/strict";
import test from "node:test";
import { appVersion, deviceName } from "../src/report.ts";

test("el reporte nombra el teléfono sin el identificador completo del navegador", () => {
  assert.equal(
    deviceName("Mozilla/5.0 (Linux; Android 13; SM-A145M) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36"),
    "Android 13 · Chrome 131",
  );
  assert.equal(
    deviceName("Mozilla/5.0 (Linux; Android 11; SAMSUNG SM-A125M) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/25.0 Chrome/121.0.0.0 Mobile Safari/537.36"),
    "Android 11 · Samsung Internet 25",
  );
  assert.equal(
    deviceName("Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1"),
    "iOS 17 · Safari 17",
  );
  assert.equal(deviceName("algo raro"), "Otro sistema · otro navegador");
  assert.equal(appVersion, "desarrollo");
});
