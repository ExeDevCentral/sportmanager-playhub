import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  applyBestPromotion,
  basePriceForSlot,
  computeSpaceSlots,
  filterBookingSpaces,
  findEarliestAvailableSlot,
  nextBookingDays,
  summarizeDayAvailability,
  type BookingPromotionRule,
  type BookingRateRule,
  type BookingSpace,
} from "./booking-slots.ts";

describe("booking-slots pricing & promotions", () => {
  const rates: BookingRateRule[] = [
    {
      court_id: "c1",
      day_of_week: null,
      starts_from: "09:00",
      ends_to: "18:00",
      price: 12000,
      is_active: true,
    },
    {
      court_id: "c1",
      day_of_week: null,
      starts_from: "18:00",
      ends_to: "23:00",
      price: 18000,
      is_active: true,
    },
    {
      court_id: null,
      day_of_week: 6, // Saturday surcharge
      starts_from: null,
      ends_to: null,
      price: 3000,
      is_active: true,
    },
  ];

  it("calculates court-specific time-band rate plus weekend surcharge", () => {
    assert.equal(basePriceForSlot("c1", 10, 3, rates), 12000);
    assert.equal(basePriceForSlot("c1", 20, 3, rates), 18000);
    assert.equal(basePriceForSlot("c1", 20, 6, rates), 21000);
    assert.equal(basePriceForSlot("unknown", 15, 2, rates), 14000);
  });

  it("selects the lowest valid public promotion and ignores expired or exhausted ones", () => {
    const promos: BookingPromotionRule[] = [
      {
        name: "10% OFF",
        discount_type: "percent",
        discount_value: 10,
        applies_days: null,
        valid_from: "2026-01-01",
        valid_to: "2026-12-31",
        max_uses: 100,
        used_count: 10,
        is_active: true,
        is_public: true,
      },
      {
        name: "Promo agotada",
        discount_type: "two_for_one",
        discount_value: null,
        applies_days: null,
        valid_from: "2026-01-01",
        valid_to: "2026-12-31",
        max_uses: 5,
        used_count: 5,
        is_active: true,
        is_public: true,
      },
      {
        name: "$5000 OFF Martes",
        discount_type: "fixed",
        discount_value: 5000,
        applies_days: [2],
        valid_from: "2026-01-01",
        valid_to: "2026-12-31",
        max_uses: null,
        used_count: 0,
        is_active: true,
        is_public: true,
      },
    ];

    const tuesday = applyBestPromotion(20000, 2, "2026-11-24", promos);
    assert.equal(tuesday.price, 15000);
    assert.equal(tuesday.label, "$5000 OFF Martes");

    const wednesday = applyBestPromotion(20000, 3, "2026-11-25", promos);
    assert.equal(wednesday.price, 18000);
    assert.equal(wednesday.label, "10% OFF");
  });

  it("computes deterministic slots for a court and date", () => {
    const first = computeSpaceSlots("c1", "2026-11-29", rates, [], 60, false);
    const second = computeSpaceSlots("c1", "2026-11-29", rates, [], 60, false);
    assert.equal(first.length, 14);
    assert.deepEqual(first, second);
    assert.equal(first[0]?.starts_at, "2026-11-29T09:00:00");
    assert.equal(first[first.length - 1]?.ends_at, "2026-11-29T23:00:00");
  });
});

describe("booking-slots calendar, filters & telemetry", () => {
  const sampleSpaces: BookingSpace[] = [
    {
      id: "c1",
      name: "Cancha 1",
      surface: "Blindex",
      is_indoor: true,
      has_lighting: true,
      description: null,
      slots: [
        {
          starts_at: "2026-11-29T18:00:00",
          ends_at: "2026-11-29T19:00:00",
          price: 16000,
          original_price: 16000,
          promo_label: null,
          is_available: false,
        },
        {
          starts_at: "2026-11-29T20:00:00",
          ends_at: "2026-11-29T21:00:00",
          price: 14000,
          original_price: 18000,
          promo_label: "Night Match",
          is_available: true,
        },
      ],
    },
    {
      id: "c2",
      name: "Cancha 2",
      surface: "Cemento",
      is_indoor: false,
      has_lighting: false,
      description: null,
      slots: [
        {
          starts_at: "2026-11-29T10:00:00",
          ends_at: "2026-11-29T11:00:00",
          price: 11000,
          original_price: 11000,
          promo_label: null,
          is_available: true,
        },
      ],
    },
  ];

  it("generates bounded upcoming booking days", () => {
    const days = nextBookingDays(30, 5, new Date(2026, 10, 29, 12, 0));
    assert.equal(days.length, 5);
    assert.equal(days[0]?.date, "2026-11-29");
    assert.equal(days[1]?.date, "2026-11-30");
    assert.equal(days[2]?.date, "2026-12-01");
  });

  it("filters spaces by indoor, lighting, and evening (19:00+)", () => {
    assert.equal(filterBookingSpaces(sampleSpaces, "all").length, 2);
    assert.deepEqual(
      filterBookingSpaces(sampleSpaces, "indoor").map((s) => s.id),
      ["c1"]
    );
    assert.deepEqual(
      filterBookingSpaces(sampleSpaces, "lighting").map((s) => s.id),
      ["c1"]
    );
    const evening = filterBookingSpaces(sampleSpaces, "evening");
    assert.equal(evening.length, 1);
    assert.equal(evening[0]?.slots.length, 1);
    assert.equal(evening[0]?.slots[0]?.starts_at, "2026-11-29T20:00:00");
  });

  it("summarizes daily availability and locates the earliest free slot", () => {
    const summary = summarizeDayAvailability(sampleSpaces);
    assert.deepEqual(summary, {
      availableSlots: 2,
      totalSlots: 3,
      activeCourts: 2,
      lowestAvailablePrice: 11000,
      promoSlots: 1,
    });

    const earliest = findEarliestAvailableSlot(sampleSpaces);
    assert.equal(earliest?.courtId, "c2");
    assert.equal(earliest?.slot.starts_at, "2026-11-29T10:00:00");
  });
});
