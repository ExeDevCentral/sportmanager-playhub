import test from "node:test";
import assert from "node:assert/strict";
import {
  formatKpiInterpolated,
  parseKpiText,
  resolveDropletEdges,
} from "./water-math.ts";

test("resolveDropletEdges calcula bordes líder y cola para efecto gota X e Y", () => {
  assert.deepEqual(
    resolveDropletEdges(
      { top: 0, bottom: 0, left: 10, right: 200 },
      { top: 0, bottom: 0, left: 120, right: 90 },
      "x",
    ),
    { lead: "right", trail: "left" },
  );

  assert.deepEqual(
    resolveDropletEdges(
      { top: 140, bottom: 80, left: 0, right: 0 },
      { top: 20, bottom: 200, left: 0, right: 0 },
      "y",
    ),
    { lead: "top", trail: "bottom" },
  );
});

test("parseKpiText e interpolación preservan moneda ARS, porcentajes, ratios e ignoran horarios", () => {
  const currency = parseKpiText("$ 184.500");
  assert.deepEqual(currency, {
    prefix: "$ ",
    target: 184500,
    thousandSep: ".",
    suffix: "",
  });
  assert.equal(formatKpiInterpolated(currency!, 92000), "$ 92.000");

  const pct = parseKpiText("78%");
  assert.equal(formatKpiInterpolated(pct!, 78), "78%");

  const ratio = parseKpiText("3/4");
  assert.equal(formatKpiInterpolated(ratio!, 3), "3/4");

  assert.equal(parseKpiText("19:30"), null);
});
