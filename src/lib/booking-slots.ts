export type BookingRateRule = {
  court_id: string | null;
  day_of_week: number | null;
  starts_from: string | null;
  ends_to: string | null;
  price: number;
  is_active: boolean;
};

export type BookingPromotionRule = {
  name: string;
  discount_type: "percent" | "fixed" | "two_for_one" | "free_hours";
  discount_value: number | null;
  applies_days: number[] | null;
  valid_from: string;
  valid_to: string | null;
  max_uses: number | null;
  used_count: number;
  is_active: boolean;
  is_public: boolean;
};

export type BookingSlot = {
  starts_at: string;
  ends_at: string;
  price: number;
  original_price: number;
  promo_label: string | null;
  is_available: boolean;
};

export type BookingSpace = {
  id: string;
  name: string;
  surface: string | null;
  is_indoor: boolean;
  has_lighting: boolean;
  description: string | null;
  slots: BookingSlot[];
};

export type BookingDay = {
  date: string;
  weekday: string;
  day: string;
  month: string;
};

export type BookingFilter = "all" | "indoor" | "lighting" | "evening";

export type DayAvailabilitySummary = {
  availableSlots: number;
  totalSlots: number;
  activeCourts: number;
  lowestAvailablePrice: number | null;
  promoSlots: number;
};

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashSeed(...parts: (string | number)[]): number {
  let h = 2166136261;
  for (const p of parts) {
    const s = String(p);
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
  }
  return h >>> 0;
}

export function basePriceForSlot(
  spaceId: string,
  hour: number,
  dow: number,
  rates: BookingRateRule[]
): number {
  const byCourt = rates.filter((r) => r.court_id === spaceId && r.is_active);
  const match = byCourt.find(
    (r) =>
      r.starts_from !== null &&
      r.ends_to !== null &&
      hour >= Number(r.starts_from.slice(0, 2)) &&
      hour < Number(r.ends_to.slice(0, 2))
  );
  let price = match?.price ?? 14000;
  const surcharge = rates.find(
    (r) => r.court_id === null && r.day_of_week === dow && r.is_active
  );
  if (surcharge) price += surcharge.price;
  return price;
}

export function applyBestPromotion(
  price: number,
  dow: number,
  dateKey: string,
  promotions: BookingPromotionRule[]
): { price: number; label: string | null } {
  let best = price;
  let bestPromo: BookingPromotionRule | null = null;
  for (const p of promotions) {
    if (!p.is_active || !p.is_public) continue;
    if (p.valid_from && dateKey < p.valid_from) continue;
    if (p.valid_to && dateKey > p.valid_to) continue;
    if (p.max_uses != null && p.used_count >= p.max_uses) continue;
    if (p.applies_days && !p.applies_days.includes(dow)) continue;
    let candidate: number | null = null;
    if (p.discount_type === "percent" && (p.discount_value ?? 0) > 0) {
      candidate = price * (1 - (p.discount_value ?? 0) / 100);
    } else if (p.discount_type === "fixed" && (p.discount_value ?? 0) > 0) {
      candidate = Math.max(0, price - (p.discount_value ?? 0));
    } else if (p.discount_type === "two_for_one") {
      candidate = price / 2;
    }
    if (candidate !== null && candidate < best) {
      best = candidate;
      bestPromo = p;
    }
  }
  return { price: Math.round(best), label: bestPromo ? bestPromo.name : null };
}

export function computeSpaceSlots(
  spaceId: string,
  dateKey: string,
  rates: BookingRateRule[],
  promotions: BookingPromotionRule[],
  slotDuration: number,
  requireOnlinePayment: boolean
): BookingSlot[] {
  const dow = new Date(`${dateKey}T12:00:00`).getDay();
  const rand = mulberry32(hashSeed(dateKey, spaceId));
  const open = 9;
  const close = 23;
  const stepHours = slotDuration > 0 ? slotDuration / 60 : 1;

  const slots: BookingSlot[] = [];
  for (let h = open; h < close; h += stepHours) {
    const endsHour = h + stepHours;
    const starts_at = `${dateKey}T${String(h).padStart(2, "0")}:00:00`;
    const ends_at = `${dateKey}T${String(endsHour).padStart(2, "0")}:00:00`;

    const randVal = rand();
    // ~6 de cada 10 turnos quedan disponibles (deterministas por cancha+fecha+horario).
    let is_available = randVal > 0.28 && randVal < 0.9;
    if (requireOnlinePayment && randVal > 0.36 && randVal < 0.46) is_available = false;

    const original_price = basePriceForSlot(spaceId, h, dow, rates);
    const { price, label } = applyBestPromotion(original_price, dow, dateKey, promotions);
    slots.push({ starts_at, ends_at, price, original_price, promo_label: label, is_available });
  }
  return slots;
}

export function nextBookingDays(
  maxAdvanceDays: number,
  maxDays = 14,
  now: Date = new Date()
): BookingDay[] {
  const out: BookingDay[] = [];
  const WEEKDAYS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
  const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  const total = Math.max(0, Math.min(maxDays, maxAdvanceDays));
  for (let i = 0; i < total; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    out.push({
      date: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`,
      weekday: WEEKDAYS[d.getDay()] ?? "Dom",
      day: String(d.getDate()),
      month: MONTHS[d.getMonth()] ?? "ene",
    });
  }
  return out;
}

export function filterBookingSpaces<T extends BookingSpace>(
  spaces: T[],
  filter: BookingFilter
): T[] {
  if (filter === "all") return spaces;
  if (filter === "indoor") return spaces.filter((s) => s.is_indoor);
  if (filter === "lighting") return spaces.filter((s) => s.has_lighting);
  return spaces
    .map((s) => ({
      ...s,
      slots: s.slots.filter((slot) => Number(slot.starts_at.slice(11, 13)) >= 19),
    }))
    .filter((s) => s.slots.length > 0);
}

export function summarizeDayAvailability(spaces: BookingSpace[]): DayAvailabilitySummary {
  let availableSlots = 0;
  let totalSlots = 0;
  let lowestAvailablePrice: number | null = null;
  let promoSlots = 0;

  for (const space of spaces) {
    for (const slot of space.slots) {
      totalSlots += 1;
      if (!slot.is_available) continue;
      availableSlots += 1;
      if (lowestAvailablePrice === null || slot.price < lowestAvailablePrice) {
        lowestAvailablePrice = slot.price;
      }
      if (slot.promo_label && slot.price < slot.original_price) {
        promoSlots += 1;
      }
    }
  }

  return {
    availableSlots,
    totalSlots,
    activeCourts: spaces.length,
    lowestAvailablePrice,
    promoSlots,
  };
}

export function findEarliestAvailableSlot(
  spaces: BookingSpace[]
): { courtId: string; slot: BookingSlot } | null {
  let earliest: { courtId: string; slot: BookingSlot } | null = null;
  for (const space of spaces) {
    for (const slot of space.slots) {
      if (!slot.is_available) continue;
      if (!earliest || slot.starts_at < earliest.slot.starts_at) {
        earliest = { courtId: space.id, slot };
      }
    }
  }
  return earliest;
}
