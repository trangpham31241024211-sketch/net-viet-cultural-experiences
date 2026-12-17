let defaultPool;

function getPool() {
  if (!defaultPool) defaultPool = require('../config/database');
  return defaultPool;
}

const STYLE_SLOTS = {
  nghi_ngoi: ['09:30', '15:00'],
  thu_gian: ['09:30', '15:00'],
  trai_nghiem: ['08:30', '13:30', '17:00'],
  kham_pha: ['08:30', '13:30', '18:00']
};

const DEFAULT_INTEREST_MAP = {
  'lang nghe': 'lang_nghe',
  'lang nghe truyen thong': 'lang_nghe',
  'am thuc': 'am_thuc',
  'am thuc dia phuong': 'am_thuc',
  'di san': 'di_san',
  'di san va lich su': 'di_san',
  'thien nhien': 'thien_nhien',
  'le hoi': 'le_hoi',
  'le hoi va van hoa': 'le_hoi'
};

const DEFAULT_STYLE_MAP = {
  'kham pha': 'kham_pha',
  'nghi ngoi': 'nghi_ngoi',
  'trai nghiem': 'trai_nghiem',
  'thu gian': 'thu_gian'
};

const DEFAULT_STYLE_LABELS = {
  kham_pha: 'Khám phá',
  nghi_ngoi: 'Nghỉ ngơi',
  trai_nghiem: 'Trải nghiệm',
  thu_gian: 'Thư giãn'
};

const CATEGORY_BY_INTEREST = {
  lang_nghe: 'Làng nghề',
  am_thuc: 'Ẩm thực',
  thien_nhien: 'Thiên nhiên',
  di_san: 'Văn hóa',
  le_hoi: 'Văn hóa'
};

const BUDGET_TIERS_FALLBACK = [
  { uiValue: '850000', min: 0, max: 1000000 },
  { uiValue: '1800000', min: 1000000, max: 3000000 },
  { uiValue: '3500000', min: 3000000, max: 5000000 },
  { uiValue: '5500000', min: 5000000, max: null }
];

function normalizeText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

function getDayCount(startDate, endDate) {
  if (!startDate || !endDate) return 1;
  const s = new Date(`${startDate}T00:00:00Z`);
  const e = new Date(`${endDate}T00:00:00Z`);
  const diff = Math.round((e - s) / 86400000) + 1;
  return Number.isFinite(diff) && diff >= 1 ? Math.min(diff, 7) : 1;
}

function addDaysIso(startIso, offsetDays) {
  const base = /^\d{4}-\d{2}-\d{2}$/.test(String(startIso || ''))
    ? new Date(`${startIso}T00:00:00Z`)
    : new Date();
  if (Number.isNaN(base.getTime())) {
    return new Date().toISOString().slice(0, 10);
  }
  base.setUTCDate(base.getUTCDate() + offsetDays);
  return base.toISOString().slice(0, 10);
}

function parseMetaJson(raw) {
  if (!raw) return null;
  if (typeof raw === 'object') return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function buildCriteriaLookup(criteriaRows = []) {
  const interestLookup = { ...DEFAULT_INTEREST_MAP };
  const styleLookup = { ...DEFAULT_STYLE_MAP };
  const styleLabelLookup = { ...DEFAULT_STYLE_LABELS };
  const budgetTiers = [];

  for (const row of criteriaRows) {
    if (Number(row.is_active) === 0) continue;
    const code = String(row.option_code || '').trim();
    const normLabel = normalizeText(row.label);
    const normValue = normalizeText(row.ui_value);
    const normCode = normalizeText(code);

    if (row.criteria_group === 'interest' && code) {
      if (normLabel) interestLookup[normLabel] = code;
      if (normValue) interestLookup[normValue] = code;
      if (normCode) interestLookup[normCode] = code;
    } else if (row.criteria_group === 'style' && code) {
      if (normLabel) styleLookup[normLabel] = code;
      if (normValue) styleLookup[normValue] = code;
      if (normCode) styleLookup[normCode] = code;
      styleLabelLookup[code] = row.ui_value || row.label || styleLabelLookup[code];
    } else if (row.criteria_group === 'budget_tier') {
      const meta = parseMetaJson(row.meta_json);
      if (meta) {
        budgetTiers.push({
          uiValue: String(row.ui_value || ''),
          min: meta.min !== null && meta.min !== undefined ? Number(meta.min) : 0,
          max: meta.max !== null && meta.max !== undefined ? Number(meta.max) : null
        });
      }
    }
  }

  return {
    interestLookup,
    styleLookup,
    styleLabelLookup,
    budgetTiers: budgetTiers.length ? budgetTiers : BUDGET_TIERS_FALLBACK
  };
}

function resolveInterestCodes(rawInterests, interestLookup) {
  const list = Array.isArray(rawInterests)
    ? rawInterests
    : typeof rawInterests === 'string' && rawInterests.trim()
      ? rawInterests.split(',')
      : [];

  const codes = [];
  for (const raw of list) {
    const norm = normalizeText(raw);
    if (!norm) continue;
    if (interestLookup[norm]) {
      codes.push(interestLookup[norm]);
      continue;
    }
    const partial = Object.entries(interestLookup).find(([k]) => norm.includes(k) || k.includes(norm));
    if (partial) codes.push(partial[1]);
  }
  return [...new Set(codes)];
}

function resolveStyleCode(rawStyle, styleLookup) {
  const norm = normalizeText(rawStyle);
  if (!norm) return 'kham_pha';
  if (styleLookup[norm]) return styleLookup[norm];
  const partial = Object.entries(styleLookup).find(([k]) => norm.includes(k) || k.includes(norm));
  return partial ? partial[1] : 'kham_pha';
}

function resolveBudgetBounds(budgetMax, guests, budgetTiers) {
  if (!budgetMax || Number(budgetMax) <= 0) {
    return { totalMax: null, perPersonMin: 0, perPersonMax: null };
  }
  const totalMax = Number(budgetMax);
  const perPersonRaw = totalMax / Math.max(1, guests);
  const matchedTier = budgetTiers.find(
    (tier) => Math.abs(Number(tier.uiValue) - perPersonRaw) <= 1
  );

  if (matchedTier) {
    return {
      totalMax: matchedTier.max !== null ? matchedTier.max * guests : null,
      perPersonMin: matchedTier.min ?? 0,
      perPersonMax: matchedTier.max
    };
  }

  return {
    totalMax,
    perPersonMin: 0,
    perPersonMax: perPersonRaw
  };
}

function regionMatches(regionName, requestedRegion) {
  const reqNorm = normalizeText(requestedRegion);
  if (!reqNorm || reqNorm === 'tat ca' || reqNorm === 'all') return true;
  const dbNorm = normalizeText(regionName);
  return Boolean(dbNorm && (dbNorm.includes(reqNorm) || reqNorm.includes(dbNorm)));
}

function textMatchesKeyword(searchableText, keyword) {
  const normKw = normalizeText(keyword);
  if (!normKw) return false;
  const normSearch = normalizeText(searchableText);
  const terms = normKw.split(/[,;]+/).map((t) => t.trim()).filter(Boolean);
  return terms.some((term) => normSearch.includes(term));
}

function scoreAndSelectRule(rules, ctx) {
  const reqRegionNorm = normalizeText(ctx.region);
  const isAllRegions = !reqRegionNorm || reqRegionNorm === 'tat ca' || reqRegionNorm === 'all';
  const searchTarget = ctx.keyword || ctx.destination;

  const scored = [];

  for (const rule of rules) {
    if (rule.status !== 'active') continue;
    if (ctx.dayCount < Number(rule.min_days) || ctx.dayCount > Number(rule.max_days)) continue;

    // Region filter: specific region rejects rules pinned to a different region
    if (!isAllRegions && rule.region_id !== null && !regionMatches(rule.region_name, ctx.region)) {
      continue;
    }

    // Specific interest/style filters on non-null rule attributes
    if (rule.interest_code && ctx.interestCodes.length > 0 && !ctx.interestCodes.includes(rule.interest_code)) {
      continue;
    }
    if (rule.style_code && ctx.styleCode && rule.style_code !== ctx.styleCode) {
      continue;
    }

    // Location keyword filter: if user explicitly typed a different destination/keyword, skip mismatched location rule
    const ruleLocNorm = normalizeText(rule.location_keyword);
    const hasLocationMatch = Boolean(ruleLocNorm && searchTarget && textMatchesKeyword(searchTarget, ruleLocNorm));
    if (ruleLocNorm && searchTarget && !hasLocationMatch) {
      continue;
    }

    let score = Number(rule.is_fallback) === 1 ? 0 : 10;

    if (!isAllRegions && rule.region_id !== null && regionMatches(rule.region_name, ctx.region)) {
      score += 25;
    } else if (isAllRegions && rule.region_id === null) {
      score += 15;
    }

    if (rule.interest_code && ctx.interestCodes.includes(rule.interest_code)) {
      score += 30;
    } else if (!rule.interest_code) {
      score += 3;
    }

    if (rule.style_code && rule.style_code === ctx.styleCode) {
      score += 20;
    } else if (!rule.style_code) {
      score += 3;
    }

    if (hasLocationMatch) {
      score += 40;
    }

    if (ctx.perPersonBudgetMax !== null) {
      const rMin = rule.budget_min !== null ? Number(rule.budget_min) : 0;
      const rMax = rule.budget_max !== null ? Number(rule.budget_max) : Infinity;
      const uMin = ctx.perPersonBudgetMin ?? 0;
      const uMax = ctx.perPersonBudgetMax;
      const overlaps = rMin <= uMax && rMax >= uMin;
      if (overlaps && (rule.budget_min !== null || rule.budget_max !== null)) {
        score += 15;
      } else if (!overlaps && Number(rule.is_fallback) === 0) {
        score -= 15;
      }
    }

    scored.push({ rule, score });
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const prioDiff = (Number(b.rule.priority) || 0) - (Number(a.rule.priority) || 0);
    if (prioDiff !== 0) return prioDiff;
    const fbDiff = Number(a.rule.is_fallback) - Number(b.rule.is_fallback);
    if (fbDiff !== 0) return fbDiff;
    return Number(a.rule.rule_id) - Number(b.rule.rule_id);
  });

  return scored[0]?.rule || null;
}

function isExperienceAvailableOnDate(availabilityMap, experienceId, dateStr, guests) {
  const key = `${experienceId}:${dateStr}`;
  const shifts = availabilityMap.get(key);
  // If no shifts have been generated for that future date, do not block the suggestion
  if (!shifts || shifts.length === 0) return true;
  return shifts.some(
    (s) => Number(s.is_closed) !== 1 && (Number(s.max_capacity) - Number(s.booked_count)) >= guests
  );
}

function scoreCandidateExperience(exp, prefs, tagMap) {
  let score = 0;

  if (prefs.region && !regionMatches(exp.region_name, prefs.region)) {
    return -1000;
  }

  if (prefs.region && regionMatches(exp.region_name, prefs.region)) {
    score += 30;
  }

  if (prefs.categoryId && Number(exp.category_id) === Number(prefs.categoryId)) {
    score += 25;
  }

  const expTags = tagMap.get(Number(exp.experience_id)) || [];
  for (const code of prefs.interestCodes || []) {
    const tag = expTags.find((t) => t.tag_group === 'interest' && t.tag_code === code);
    if (tag) {
      score += 20 + Number(tag.weight || 1) * 2;
    } else if (CATEGORY_BY_INTEREST[code] && exp.category_name === CATEGORY_BY_INTEREST[code]) {
      score += 15;
    }
  }

  if (prefs.styleCode) {
    const tag = expTags.find((t) => t.tag_group === 'style' && t.tag_code === prefs.styleCode);
    if (tag) {
      score += 15 + Number(tag.weight || 1) * 2;
    }
  }

  if (prefs.searchTarget) {
    const text = [
      exp.experience_name,
      exp.description,
      exp.location_name,
      exp.province,
      exp.address
    ].join(' ');
    if (textMatchesKeyword(text, prefs.searchTarget)) {
      score += 35;
    }
  }

  score += Number(exp.rating_avg || 0);
  return score;
}

function pickBestCandidate(experiences, usedIds, prefs, tagMap, availabilityMap, dateStr, guests, remainingBudget) {
  const scored = [];
  for (const exp of experiences) {
    const id = Number(exp.experience_id);
    if (usedIds.has(id)) continue;
    if (!isExperienceAvailableOnDate(availabilityMap, id, dateStr, guests)) continue;

    const unitPrice = Number(exp.unit_price) || 0;
    if (remainingBudget !== null && unitPrice > remainingBudget) continue;

    const score = scoreCandidateExperience(exp, prefs, tagMap);
    if (score < 0) continue;

    scored.push({ exp, score, unitPrice });
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.unitPrice - b.unitPrice;
  });

  return scored[0]?.exp || null;
}

function buildItineraryStop(exp, meta) {
  return {
    stop_order: meta.stopOrder,
    day_number: meta.dayNumber,
    date: meta.date,
    scheduled_time: meta.scheduledTime,
    experience_id: Number(exp.experience_id),
    experience_name: exp.experience_name,
    category_name: exp.category_name,
    region_name: exp.region_name,
    location_name: exp.location_name,
    province: exp.province,
    address: exp.address,
    duration_text: exp.duration_text,
    description: meta.customDescription || exp.description,
    main_image: exp.main_image,
    unit_price: Number(exp.unit_price) || 0,
    subtotal_for_guests: (Number(exp.unit_price) || 0) * meta.guests,
    latitude: exp.latitude !== null ? Number(exp.latitude) : null,
    longitude: exp.longitude !== null ? Number(exp.longitude) : null
  };
}

function buildDynamicFallbackStops(ctx, experiences, usedIds, tagMap, availabilityMap, startDayNumber = 1) {
  const slots = STYLE_SLOTS[ctx.styleCode] || STYLE_SLOTS.kham_pha;
  const searchTarget = ctx.keyword || ctx.destination;
  const result = [];
  let runningPerPerson = ctx.runningPerPerson || 0;

  for (let day = startDayNumber; day <= ctx.dayCount; day += 1) {
    const dateStr = addDaysIso(ctx.startDate, day - 1);
    for (let slotIdx = 0; slotIdx < slots.length; slotIdx += 1) {
      const remainingBudget = ctx.perPersonBudgetMax !== null
        ? Math.max(0, ctx.perPersonBudgetMax - runningPerPerson)
        : null;

      // Try strict match (with searchTarget & budget) first
      let picked = pickBestCandidate(
        experiences,
        usedIds,
        {
          region: ctx.region,
          interestCodes: ctx.interestCodes,
          styleCode: ctx.styleCode,
          searchTarget
        },
        tagMap,
        availabilityMap,
        dateStr,
        ctx.guests,
        result.length === 0 && usedIds.size === 0 ? null : remainingBudget
      );

      // Relax searchTarget if nothing matched in that region
      if (!picked && searchTarget) {
        picked = pickBestCandidate(
          experiences,
          usedIds,
          {
            region: ctx.region,
            interestCodes: ctx.interestCodes,
            styleCode: ctx.styleCode,
            searchTarget: ''
          },
          tagMap,
          availabilityMap,
          dateStr,
          ctx.guests,
          result.length === 0 && usedIds.size === 0 ? null : remainingBudget
        );
      }

      if (!picked) continue;

      const unitPrice = Number(picked.unit_price) || 0;
      if (
        ctx.perPersonBudgetMax !== null &&
        (result.length > 0 || usedIds.size > 0) &&
        runningPerPerson + unitPrice > ctx.perPersonBudgetMax
      ) {
        continue;
      }

      usedIds.add(Number(picked.experience_id));
      runningPerPerson += unitPrice;
      result.push(
        buildItineraryStop(picked, {
          stopOrder: result.length + 1,
          dayNumber: day,
          date: dateStr,
          scheduledTime: slots[slotIdx],
          guests: ctx.guests
        })
      );
    }
  }

  return result;
}

async function suggestSmartJourney(rawBody = {}, dbPool) {
  const activePool = dbPool || getPool();
  const region = typeof rawBody.region === 'string' ? rawBody.region.trim() : '';
  const departure = typeof rawBody.departure === 'string' ? rawBody.departure.trim() : 'Trung tâm';
  const destination = typeof rawBody.destination === 'string' ? rawBody.destination.trim() : '';
  const startDateRaw = rawBody.start_date || new Date().toISOString().split('T')[0];
  const startDate = addDaysIso(startDateRaw, 0);
  const endDate = rawBody.end_date || startDate;
  const keyword = typeof rawBody.keyword === 'string' ? rawBody.keyword.trim() : '';
  const guests = Math.max(1, parseInt(rawBody.guests, 10) || 1);
  const dayCount = getDayCount(startDate, endDate);
  const budgetMaxInput = rawBody.budget_max ? Number(rawBody.budget_max) : null;

  const [
    [criteriaRows],
    [ruleRows],
    [experienceRows],
    [tagRows]
  ] = await Promise.all([
    activePool.query(
      `SELECT criteria_group, option_code, label, ui_value, meta_json, is_active
       FROM smart_criteria_options
       WHERE is_active = 1
       ORDER BY sort_order ASC, option_id ASC`
    ),
    activePool.query(
      `SELECT sjr.*, r.region_name
       FROM smart_journey_rules sjr
       LEFT JOIN regions r ON sjr.region_id = r.region_id
       WHERE sjr.status = 'active'`
    ),
    activePool.query(
      `SELECT
         e.experience_id,
         e.experience_code,
         e.experience_name,
         e.category_id,
         e.description,
         e.duration_text,
         e.rating_avg,
         e.review_count,
         e.status,
         c.category_name,
         r.region_name,
         l.location_id,
         l.location_name,
         l.province,
         l.address,
         l.latitude,
         l.longitude,
         img.image_url AS main_image,
         COALESCE(pr.price_from, 0) AS unit_price,
         COALESCE(pr.price_unit, 'người') AS price_unit
       FROM experiences e
       LEFT JOIN categories c ON e.category_id = c.category_id
       LEFT JOIN locations l ON e.location_id = l.location_id
       LEFT JOIN regions r ON l.region_id = r.region_id
       LEFT JOIN experience_images img ON e.experience_id = img.experience_id AND img.is_main = 1
       LEFT JOIN experience_pricing pr
         ON e.experience_id = pr.experience_id
         AND pr.is_default = 1
         AND (pr.effective_from IS NULL OR pr.effective_from <= CURDATE())
         AND (pr.effective_to IS NULL OR pr.effective_to >= CURDATE())
       WHERE e.status = 'active'
       ORDER BY COALESCE(e.rating_avg, 0) DESC, e.experience_id ASC`
    ),
    activePool.query(
      `SELECT experience_id, tag_group, tag_code, weight
       FROM experience_smart_tags`
    )
  ]);

  const endDateIso = addDaysIso(startDate, dayCount - 1);
  const [shiftRows] = await activePool.query(
    `SELECT
       ss.experience_id,
       DATE_FORMAT(ss.shift_date, '%Y-%m-%d') AS shift_date,
       ss.max_capacity,
       ss.is_closed,
       COALESCE(booked.booked_count, 0) AS booked_count
     FROM schedule_shifts ss
     LEFT JOIN (
       SELECT
         bd.experience_id,
         bd.schedule_id,
         bd.experience_date,
         SUM(bd.quantity) AS booked_count
       FROM booking_details bd
       INNER JOIN bookings b ON bd.booking_id = b.booking_id
       WHERE bd.experience_date BETWEEN ? AND ?
         AND b.booking_status <> 'cancelled'
       GROUP BY bd.experience_id, bd.schedule_id, bd.experience_date
     ) booked
       ON ss.experience_id = booked.experience_id
       AND ss.schedule_id <=> booked.schedule_id
       AND ss.shift_date = booked.experience_date
     WHERE ss.shift_date BETWEEN ? AND ?`,
    [startDate, endDateIso, startDate, endDateIso]
  );

  const lookup = buildCriteriaLookup(criteriaRows);
  const interestCodes = resolveInterestCodes(rawBody.interests, lookup.interestLookup);
  const styleCode = resolveStyleCode(rawBody.travel_style, lookup.styleLookup);
  const budgetBounds = resolveBudgetBounds(budgetMaxInput, guests, lookup.budgetTiers);

  const ctx = {
    region,
    departure,
    destination,
    keyword,
    startDate,
    endDate: endDateIso,
    dayCount,
    guests,
    interestCodes,
    styleCode,
    perPersonBudgetMin: budgetBounds.perPersonMin,
    perPersonBudgetMax: budgetBounds.perPersonMax,
    totalBudgetMax: budgetBounds.totalMax
  };

  const matchedRule = scoreAndSelectRule(ruleRows, ctx);
  const experienceMap = new Map(experienceRows.map((e) => [Number(e.experience_id), e]));
  const tagMap = new Map();
  for (const t of tagRows) {
    const expId = Number(t.experience_id);
    if (!tagMap.has(expId)) tagMap.set(expId, []);
    tagMap.get(expId).push(t);
  }

  const availabilityMap = new Map();
  for (const s of shiftRows) {
    const key = `${s.experience_id}:${s.shift_date}`;
    if (!availabilityMap.has(key)) availabilityMap.set(key, []);
    availabilityMap.get(key).push(s);
  }

  const usedIds = new Set();
  let itinerary = [];
  let runningPerPerson = 0;
  let relaxed = false;

  if (matchedRule) {
    const [ruleStops] = await activePool.query(
      `SELECT *
       FROM smart_rule_stops
       WHERE rule_id = ? AND day_number <= ?
       ORDER BY day_number ASC, stop_order ASC`,
      [matchedRule.rule_id, dayCount]
    );

    for (const stop of ruleStops) {
      const dateStr = addDaysIso(startDate, Number(stop.day_number) - 1);
      const remainingBudget = ctx.perPersonBudgetMax !== null
        ? Math.max(0, ctx.perPersonBudgetMax - runningPerPerson)
        : null;

      let chosenExp = null;
      const directExpId = stop.experience_id ? Number(stop.experience_id) : null;

      if (directExpId && !usedIds.has(directExpId) && experienceMap.has(directExpId)) {
        const directExp = experienceMap.get(directExpId);
        const directPrice = Number(directExp.unit_price) || 0;
        const available = isExperienceAvailableOnDate(availabilityMap, directExpId, dateStr, guests);
        const fitsBudget = remainingBudget === null || itinerary.length === 0 || directPrice <= remainingBudget;
        if (available && fitsBudget) {
          chosenExp = directExp;
        }
      }

      if (!chosenExp) {
        const stopInterests = stop.fallback_interest_code
          ? [stop.fallback_interest_code]
          : interestCodes;
        const stopStyle = stop.fallback_style_code || styleCode;

        chosenExp = pickBestCandidate(
          experienceRows,
          usedIds,
          {
            region: matchedRule.region_name || region,
            categoryId: stop.fallback_category_id,
            interestCodes: stopInterests,
            styleCode: stopStyle,
            searchTarget: keyword || destination
          },
          tagMap,
          availabilityMap,
          dateStr,
          guests,
          stop.is_optional ? remainingBudget : (itinerary.length === 0 ? null : remainingBudget)
        );
      }

      if (!chosenExp) continue;

      const unitPrice = Number(chosenExp.unit_price) || 0;
      if (
        stop.is_optional &&
        ctx.perPersonBudgetMax !== null &&
        itinerary.length > 0 &&
        runningPerPerson + unitPrice > ctx.perPersonBudgetMax
      ) {
        continue;
      }

      usedIds.add(Number(chosenExp.experience_id));
      runningPerPerson += unitPrice;
      itinerary.push(
        buildItineraryStop(chosenExp, {
          stopOrder: itinerary.length + 1,
          dayNumber: Number(stop.day_number),
          date: dateStr,
          scheduledTime: stop.stop_time || '08:30',
          guests,
          customDescription: directExpId && Number(chosenExp.experience_id) === directExpId
            ? stop.custom_description
            : null
        })
      );
    }

    // If the matched rule had more days requested than stops defined, fill remaining days dynamically
    const maxCoveredDay = itinerary.reduce((m, s) => Math.max(m, s.day_number), 0);
    if (itinerary.length === 0 || maxCoveredDay < dayCount) {
      const startDay = itinerary.length === 0 ? 1 : maxCoveredDay + 1;
      const extraStops = buildDynamicFallbackStops(
        { ...ctx, runningPerPerson },
        experienceRows,
        usedIds,
        tagMap,
        availabilityMap,
        startDay
      );
      for (const extra of extraStops) {
        extra.stop_order = itinerary.length + 1;
        itinerary.push(extra);
        runningPerPerson += extra.unit_price;
      }
      if (itinerary.length > 0 && Number(matchedRule.is_fallback) === 1) {
        relaxed = true;
      }
    }
  } else {
    relaxed = true;
    itinerary = buildDynamicFallbackStops(
      { ...ctx, runningPerPerson: 0 },
      experienceRows,
      usedIds,
      tagMap,
      availabilityMap,
      1
    );
  }

  // Last-resort relaxation across all regions/interests if strict filter produced 0 items
  if (itinerary.length === 0 && experienceRows.length > 0) {
    relaxed = true;
    itinerary = buildDynamicFallbackStops(
      { ...ctx, region: '', destination: '', keyword: '', runningPerPerson: 0 },
      experienceRows,
      usedIds,
      tagMap,
      availabilityMap,
      1
    );
  }

  const perPersonEstimated = itinerary.reduce((sum, item) => sum + Number(item.unit_price), 0);
  const totalEstimated = perPersonEstimated * guests;
  const rawInterests = Array.isArray(rawBody.interests)
    ? rawBody.interests
    : typeof rawBody.interests === 'string' && rawBody.interests.trim()
      ? rawBody.interests.split(',')
      : [];

  let note;
  if (matchedRule && Number(matchedRule.is_fallback) === 0 && !relaxed) {
    note = `Gợi ý theo kịch bản: ${matchedRule.title}.`;
  } else if (relaxed && itinerary.length > 0) {
    note = 'Không có kịch bản khớp 100% từng tiêu chí, hệ thống đã chọn các trải nghiệm phù hợp nhất với khu vực và ngân sách của bạn.';
  }

  return {
    note,
    data: {
      matched_rule: matchedRule
        ? {
            rule_id: matchedRule.rule_id,
            rule_code: matchedRule.rule_code,
            title: matchedRule.title,
            is_fallback: Number(matchedRule.is_fallback) === 1
          }
        : null,
      criteria: {
        region: region || 'Tất cả',
        departure,
        destination: destination || (itinerary[0]?.province || 'Việt Nam'),
        start_date: startDate,
        end_date: endDateIso,
        days_count: dayCount,
        travel_style: rawBody.travel_style || lookup.styleLabelLookup[styleCode] || 'Khám phá',
        interests: rawInterests,
        guests,
        budget_max: budgetBounds.totalMax
      },
      cost_summary: {
        guests,
        per_person_estimated: perPersonEstimated,
        total_estimated: totalEstimated,
        budget_max: budgetBounds.totalMax,
        within_budget: budgetBounds.totalMax ? totalEstimated <= budgetBounds.totalMax : true
      },
      total_experiences: itinerary.length,
      itinerary,
      map_route: {
        departure,
        stops: itinerary.map((s) => ({
          stop_order: s.stop_order,
          experience_id: s.experience_id,
          experience_name: s.experience_name,
          location_name: s.location_name,
          address: s.address,
          province: s.province,
          latitude: s.latitude,
          longitude: s.longitude
        }))
      }
    }
  };
}

module.exports = {
  normalizeText,
  getDayCount,
  addDaysIso,
  buildCriteriaLookup,
  resolveInterestCodes,
  resolveStyleCode,
  resolveBudgetBounds,
  scoreAndSelectRule,
  isExperienceAvailableOnDate,
  suggestSmartJourney
};
