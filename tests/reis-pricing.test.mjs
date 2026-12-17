import { test } from "node:test";
import assert from "node:assert/strict";
import { calculate, cities, dateAfter, initial, offer, tariffs } from "../src/reis-pricing.js";

test("Рейс — цена, габариты, отдельная машина и доплаты", () => {
  const total = changes => calculate({ ...initial, ...changes }).best.total;
  assert.equal(total({}), 8323);
  assert.equal(total({ dimensions: true }), 8323);
  assert.equal(total({ vehicle: "van" }), 27060);
  assert.equal(total({ weight: 1, volume: 0.001 }), 950);
  assert.equal(total({ pickup: true, delivery: true, papers: true }), 11773);
});

test("Рейс — невалидные параметры и непроходные габариты", () => {
  for (const changes of [
    { weight: 0 }, { volume: 0.0001 }, { weight: 20001 }, { volume: 83 }, { to: 0 },
    { dimensions: true, width: 246, length: 246 }, { dimensions: true, count: 1.5 },
  ]) assert.equal(calculate({ ...initial, ...changes }), null);
});

test("Рейс — все направления и границы вместимости", () => {
  for (const from of cities.keys()) {
    for (const to of cities.keys()) {
      if (from === to) continue;
      for (const weight of [1,1500,1501,2000,2001,5000,5001,20000]) {
        for (const volume of [0.001,10,10.1,30,30.1,82]) {
          for (const vehicle of [...tariffs.map(t => t.id), "auto"]) {
            const values = { ...initial, from, to, weight, volume, vehicle };
            const { best, options } = calculate(values);
            assert.ok(best.kg >= weight && best.volume >= volume && best.total >= 950);
            assert.equal(best.total, calculate({ ...values, from: to, to: from }).best.total);
            assert.equal(best.id, (options.find(t => t.id === vehicle) || options[0]).id);
            assert.equal(options[0].total, Math.min(...options.map(t => t.total)));
          }
        }
      }
    }
  }
});

test("Рейс — предложение и перенос сроков на новый год", () => {
  assert.equal(dateAfter(1, "2026-12-31"), "2027-01-01");
  const rows = Object.fromEntries(offer(initial, calculate(initial), {
    date: "2026-12-30", slot: "13:00–17:00", payer: "Отправитель", product: "Мебель", note: "",
  }));
  assert.equal(rows["Ожидаемая доставка"], "02.01.2027 — 03.01.2027");
  assert.equal(rows["Итого"].replace(/\s/g,""), "8323₽");
});
