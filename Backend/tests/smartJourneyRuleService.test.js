const test = require('node:test');
const assert = require('node:assert/strict');
const {
  buildCriteriaLookup,
  resolveInterestCodes,
  resolveStyleCode,
  resolveBudgetBounds,
  scoreAndSelectRule,
  suggestSmartJourney
} = require('../services/smartJourneyRuleService');

test('resolveInterestCodes & resolveStyleCode map UI values to rule codes', () => {
  const lookup = buildCriteriaLookup([]);
  assert.deepEqual(
    resolveInterestCodes(['Làng nghề truyền thống', 'Ẩm thực địa phương'], lookup.interestLookup),
    ['lang_nghe', 'am_thuc']
  );
  assert.equal(resolveStyleCode('Trải nghiệm', lookup.styleLookup), 'trai_nghiem');
});

test('resolveBudgetBounds converts tier representative value to tier ceiling', () => {
  const lookup = buildCriteriaLookup([]);
  const bounds = resolveBudgetBounds(1700000, 2, lookup.budgetTiers);
  assert.equal(bounds.perPersonMin, 0);
  assert.equal(bounds.perPersonMax, 1000000);
  assert.equal(bounds.totalMax, 2000000);
});

test('scoreAndSelectRule picks specific rule over fallback when criteria match', () => {
  const rules = [
    {
      rule_id: 1,
      rule_code: 'FALLBACK_MIEN_BAC',
      region_id: 1,
      region_name: 'Miền Bắc',
      interest_code: null,
      style_code: null,
      location_keyword: null,
      min_days: 1,
      max_days: 7,
      budget_min: null,
      budget_max: null,
      priority: 1,
      is_fallback: 1,
      status: 'active'
    },
    {
      rule_id: 2,
      rule_code: 'BAC_LANGNGHE_TRAINGHIEM_1D',
      region_id: 1,
      region_name: 'Miền Bắc',
      interest_code: 'lang_nghe',
      style_code: 'trai_nghiem',
      location_keyword: 'Bát Tràng',
      min_days: 1,
      max_days: 1,
      budget_min: 0,
      budget_max: 1000000,
      priority: 30,
      is_fallback: 0,
      status: 'active'
    }
  ];

  const winner = scoreAndSelectRule(rules, {
    region: 'Miền Bắc',
    destination: 'Bát Tràng, Gia Lâm, Hà Nội',
    keyword: '',
    dayCount: 1,
    interestCodes: ['lang_nghe'],
    styleCode: 'trai_nghiem',
    perPersonBudgetMin: 0,
    perPersonBudgetMax: 1000000
  });

  assert.equal(winner.rule_code, 'BAC_LANGNGHE_TRAINGHIEM_1D');
});

test('suggestSmartJourney resolves rule stops, fallback stops, and skips full shifts', async () => {
  const mockPool = {
    async query(sql) {
      if (sql.includes('FROM smart_criteria_options')) {
        return [[
          {
            criteria_group: 'budget_tier',
            option_code: 'tier_1',
            label: '500k-1M',
            ui_value: '850000',
            meta_json: JSON.stringify({ min: 0, max: 1000000 }),
            is_active: 1
          }
        ]];
      }
      if (sql.includes('FROM smart_journey_rules')) {
        return [[
          {
            rule_id: 10,
            rule_code: 'BAC_LANGNGHE_TRAINGHIEM_1D',
            title: 'Một ngày làm nghệ nhân gốm Bát Tràng',
            region_id: 1,
            region_name: 'Miền Bắc',
            interest_code: 'lang_nghe',
            style_code: 'trai_nghiem',
            location_keyword: 'Bát Tràng',
            min_days: 1,
            max_days: 1,
            budget_min: 0,
            budget_max: 1000000,
            priority: 30,
            is_fallback: 0,
            status: 'active'
          }
        ]];
      }
      if (sql.includes('FROM experiences e')) {
        return [[
          {
            experience_id: 2,
            experience_name: 'Tự tay làm gốm ở Bát Tràng',
            category_id: 1,
            category_name: 'Làng nghề',
            region_name: 'Miền Bắc',
            location_name: 'Bát Tràng',
            province: 'Hà Nội',
            address: 'Gia Lâm, Hà Nội',
            duration_text: '2,5 giờ',
            rating_avg: 4.8,
            unit_price: 250000,
            main_image: 'images/pottery-main.jpg',
            latitude: 20.976,
            longitude: 105.915
          },
          {
            experience_id: 9,
            experience_name: 'Ẩm thực phố cổ Hà Nội',
            category_id: 2,
            category_name: 'Ẩm thực',
            region_name: 'Miền Bắc',
            location_name: 'Hoàn Kiếm',
            province: 'Hà Nội',
            address: 'Hà Nội',
            duration_text: '2 giờ',
            rating_avg: 4.9,
            unit_price: 350000,
            main_image: 'images/food.jpg',
            latitude: 21.033,
            longitude: 105.852
          }
        ]];
      }
      if (sql.includes('FROM experience_smart_tags')) {
        return [[
          { experience_id: 2, tag_group: 'interest', tag_code: 'lang_nghe', weight: 5 },
          { experience_id: 2, tag_group: 'style', tag_code: 'trai_nghiem', weight: 5 },
          { experience_id: 9, tag_group: 'interest', tag_code: 'am_thuc', weight: 5 },
          { experience_id: 9, tag_group: 'style', tag_code: 'thu_gian', weight: 4 }
        ]];
      }
      if (sql.includes('FROM schedule_shifts')) {
        return [[]];
      }
      if (sql.includes('FROM smart_rule_stops')) {
        return [[
          {
            rule_stop_id: 1,
            rule_id: 10,
            day_number: 1,
            stop_order: 1,
            stop_time: '08:30',
            experience_id: 2,
            fallback_category_id: null,
            fallback_interest_code: 'lang_nghe',
            fallback_style_code: 'trai_nghiem',
            custom_description: 'Trải nghiệm làm gốm buổi sáng',
            is_optional: 0
          },
          {
            rule_stop_id: 2,
            rule_id: 10,
            day_number: 1,
            stop_order: 2,
            stop_time: '12:00',
            experience_id: null,
            fallback_category_id: null,
            fallback_interest_code: 'am_thuc',
            fallback_style_code: 'thu_gian',
            custom_description: null,
            is_optional: 1
          }
        ]];
      }
      return [[]];
    }
  };

  const result = await suggestSmartJourney(
    {
      region: 'Miền Bắc',
      destination: 'Bát Tràng, Gia Lâm, Hà Nội',
      start_date: '2026-12-20',
      end_date: '2026-12-20',
      interests: ['Làng nghề truyền thống'],
      travel_style: 'Trải nghiệm',
      budget_max: 1700000,
      guests: 2
    },
    mockPool
  );

  assert.equal(result.data.matched_rule.rule_code, 'BAC_LANGNGHE_TRAINGHIEM_1D');
  assert.equal(result.data.itinerary.length, 2);
  assert.equal(result.data.itinerary[0].experience_id, 2);
  assert.equal(result.data.itinerary[1].experience_id, 9);
  assert.equal(result.data.cost_summary.per_person_estimated, 600000);
  assert.equal(result.data.cost_summary.total_estimated, 1200000);
  assert.equal(result.data.cost_summary.within_budget, true);
});
