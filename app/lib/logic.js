export const KCAL_PER_KG = 7700;

export const ACTIVITY_OPTIONS = [
  { key: 'sedentary', label: '활동량 적음', value: 1.2 },
  { key: 'light', label: '가벼운 활동', value: 1.375 },
  { key: 'moderate', label: '보통 활동', value: 1.55 },
  { key: 'active', label: '활동적', value: 1.725 },
  { key: 'veryActive', label: '매우 활동적', value: 1.9 },
];

export const EXERCISE_LIST = [
  { key: '천천히 걷기', met: 2.8 }, { key: '빠르게 걷기', met: 4.3 },
  { key: '조깅', met: 7 }, { key: '러닝', met: 9.8 },
  { key: '자전거', met: 6.8 }, { key: '수영', met: 7 },
  { key: '웨이트', met: 5 }, { key: '요가/필라테스', met: 3 },
  { key: '등산', met: 6.5 }, { key: '축구/농구', met: 8 },
];

export const MEAL_TYPES = [
  { key: 'breakfast', label: '아침' }, { key: 'lunch', label: '점심' },
  { key: 'dinner', label: '저녁' }, { key: 'snack', label: '간식' },
  { key: 'lateNight', label: '야식' },
];

// [name, cal, cat('d'=delivery,'h'=home,'o'=dineout), sodiumHigh, heavyMeal, highCarb]
export const RAW_FOODS = [
  ['마라탕', 800, 'd', 1, 1, 0], ['마라샹궈', 950, 'd', 1, 1, 0],
  ['양념치킨', 2100, 'd', 0, 1, 0], ['후라이드 치킨', 1900, 'd', 0, 1, 0],
  ['간장치킨', 1950, 'd', 1, 1, 0], ['피자', 2200, 'd', 1, 1, 1],
  ['페퍼로니 피자', 2400, 'd', 1, 1, 1], ['떡볶이', 500, 'd', 1, 0, 1],
  ['로제 떡볶이', 1100, 'd', 1, 1, 1], ['순대', 350, 'd', 0, 0, 1],
  ['모듬튀김', 650, 'd', 0, 1, 1], ['짜장면', 700, 'd', 1, 0, 1],
  ['짬뽕', 650, 'd', 1, 0, 1], ['탕수육', 900, 'd', 0, 1, 0],
  ['초밥세트', 720, 'd', 0, 0, 1], ['회덮밥', 680, 'd', 0, 0, 1],
  ['제육덮밥', 850, 'd', 0, 1, 1], ['불닭덮밥', 820, 'd', 1, 1, 1],
  ['카레라이스', 720, 'd', 0, 0, 1], ['햄버거 세트', 1050, 'd', 1, 1, 1],
  ['부대찌개', 750, 'd', 1, 1, 1], ['족발', 1600, 'd', 1, 1, 0],
  ['보쌈', 1400, 'd', 0, 1, 0], ['닭강정', 900, 'd', 0, 1, 0],
  ['쌀국수', 650, 'd', 1, 0, 1], ['감자탕', 850, 'd', 1, 1, 0],
  ['밥 한공기', 300, 'h', 0, 0, 1], ['현미밥', 280, 'h', 0, 0, 1],
  ['오트밀', 220, 'h', 0, 0, 1], ['계란후라이', 90, 'h', 0, 0, 0],
  ['스크램블에그', 180, 'h', 0, 0, 0], ['삶은계란 2개', 160, 'h', 0, 0, 0],
  ['김치볶음밥', 650, 'h', 1, 0, 1], ['참치볶음밥', 700, 'h', 0, 0, 1],
  ['김치찌개', 450, 'h', 1, 0, 0], ['된장찌개', 350, 'h', 1, 0, 0],
  ['순두부찌개', 420, 'h', 1, 0, 0], ['미역국', 150, 'h', 1, 0, 0],
  ['라면', 500, 'h', 1, 0, 1], ['비빔라면', 550, 'h', 1, 0, 1],
  ['김밥', 450, 'h', 0, 0, 1], ['참치김밥', 500, 'h', 0, 0, 1],
  ['두부샐러드', 250, 'h', 0, 0, 0], ['삼겹살구이', 700, 'h', 0, 1, 0],
  ['닭가슴살구이', 220, 'h', 0, 0, 0], ['제육볶음', 600, 'h', 1, 1, 1],
  ['그릭요거트', 150, 'h', 0, 0, 0], ['바나나', 90, 'h', 0, 0, 1],
  ['고구마', 130, 'h', 0, 0, 1], ['토스트', 320, 'h', 0, 0, 1],
  ['비빔밥', 600, 'o', 0, 0, 1], ['돌솥비빔밥', 750, 'o', 0, 1, 1],
  ['냉면', 550, 'o', 1, 0, 1], ['비빔냉면', 700, 'o', 1, 0, 1],
  ['설렁탕', 500, 'o', 1, 0, 0], ['순대국', 600, 'o', 1, 1, 0],
  ['돼지국밥', 700, 'o', 1, 1, 0], ['콩나물국밥', 450, 'o', 1, 0, 0],
  ['제육정식', 850, 'o', 0, 1, 1], ['불고기정식', 750, 'o', 0, 1, 1],
  ['삼겹살', 700, 'o', 0, 1, 0], ['곱창구이', 900, 'o', 0, 1, 0],
  ['돈까스', 850, 'o', 0, 1, 1], ['크림파스타', 900, 'o', 0, 1, 1],
  ['토마토파스타', 780, 'o', 0, 0, 1], ['스테이크', 900, 'o', 0, 1, 0],
  ['라멘', 900, 'o', 1, 1, 1], ['마라탕(외식)', 850, 'o', 1, 1, 0],
  ['우동', 500, 'o', 1, 0, 1], ['소바', 450, 'o', 0, 0, 1],
  ['닭갈비', 700, 'o', 1, 1, 1],
];

export const CAT_LABEL = { d: '배달', h: '집밥', o: '외식' };

function normStr(s) { return (s || '').toLowerCase().replace(/\s/g, ''); }

export function searchFoods(query, limit = 8) {
  if (!query || !query.trim()) return [];
  const q = normStr(query);
  return RAW_FOODS.filter(([name]) => normStr(name).includes(q)).slice(0, limit);
}

export function findFood(name) {
  const n = normStr(name);
  return RAW_FOODS.find(([fn]) => normStr(fn) === n) ||
    RAW_FOODS.find(([fn]) => normStr(fn).includes(n)) || null;
}

export function estimateCal(name, qty = 1) {
  const f = findFood(name);
  return Math.round((f ? f[1] : 350) * qty);
}

export function buildMealEntry({ date, name, quantity = 1, mealType = 'dinner', time = '', calories }) {
  const f = findFood(name);
  const cal = calories != null ? Number(calories) : estimateCal(name, quantity);
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    date, name, quantity, mealType, time,
    calories: Math.round(cal),
    category: f ? f[2] : 'h',
    sodiumHigh: f ? !!f[3] : false,
    reactionTags: [
      ...(f && f[3] ? ['sodium'] : []),
      ...(f && f[4] ? ['heavy'] : []),
      ...(f && f[5] ? ['carb'] : []),
      ...(mealType === 'lateNight' ? ['lateNight'] : []),
    ],
  };
}

export function formatDate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
export function todayStr() { return formatDate(new Date()); }
export function parseLocalDate(s) {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}
export function shiftDate(s, days) {
  const d = parseLocalDate(s); d.setDate(d.getDate() + days); return formatDate(d);
}
export function getRecentDates(n = 7) {
  const t = todayStr();
  return Array.from({ length: n }, (_, i) => shiftDate(t, -(n - 1 - i)));
}
export function dayLabel(s) {
  return ['일', '월', '화', '수', '목', '금', '토'][parseLocalDate(s).getDay()];
}

export function calcBMR({ weight, height, age, gender, bodyFat }) {
  if (!weight || !age) return 0;
  if (bodyFat > 0) return Math.round(370 + 21.6 * weight * (1 - bodyFat / 100));
  if (!height) return 0;
  const base = 10 * weight + 6.25 * height - 5 * age;
  return Math.round(gender === 'female' ? base - 161 : base + 5);
}

export function getActMult(key) {
  return ACTIVITY_OPTIONS.find(o => o.key === key)?.value || 1.2;
}

export function exerciseBurn(exKey, minutes, weight, intensity = 'medium') {
  if (!exKey || !minutes || !weight) return 0;
  const met = EXERCISE_LIST.find(e => e.key === exKey)?.met || 4.5;
  const f = intensity === 'light' ? 0.85 : intensity === 'high' ? 1.15 : 1;
  return Math.round(met * weight * (minutes / 60) * f);
}

export function calcTDEE(bmr, actKey, exercises = [], weight = 70) {
  if (!bmr) return 0;
  let tdee = bmr * getActMult(actKey);
  (exercises || []).forEach(ex => {
    tdee += exerciseBurn(ex.key, ex.duration, weight) * ((ex.frequency || 0) / 7);
  });
  return Math.round(tdee);
}

export function projectWeight(cur, dailyBal, days) {
  return cur + (dailyBal * days) / KCAL_PER_KG;
}

export function generateProjection(cur, tdee, avg, days) {
  const bal = avg - tdee;
  return Array.from({ length: days + 1 }, (_, day) => ({
    day, weight: parseFloat(projectWeight(cur, bal, day).toFixed(2)),
  }));
}

export function computePersonalization({ weightLog, avgIntake, tdee }) {
  if (weightLog.length < 2 || !tdee) return null;
  const sorted = [...weightLog].sort((a, b) => a.date.localeCompare(b.date));
  const first = sorted[0], last = sorted[sorted.length - 1];
  const days = Math.max(1, Math.round((parseLocalDate(last.date) - parseLocalDate(first.date)) / 86400000));
  const expChange = ((avgIntake - tdee) * days) / KCAL_PER_KG;
  const actChange = last.weight - first.weight;
  const adjKcal = Math.min(350, Math.max(-350, Math.round(((actChange - expChange) * KCAL_PER_KG) / days)));
  const vols = sorted.slice(1).map((w, i) => Math.abs(w.weight - sorted[i].weight));
  const avgVol = vols.length ? vols.reduce((s, v) => s + v, 0) / vols.length : 0;
  return {
    adjKcal,
    metabolismTag: adjKcal > 120 ? 'high' : adjKcal < -120 ? 'low' : 'normal',
    recoverySpeed: avgVol < 0.35 ? 'fast' : avgVol < 0.6 ? 'normal' : 'slow',
  };
}

export function adjustedTDEE(tdee, p) {
  if (!tdee) return 0;
  return Math.max(900, Math.round(tdee - (p ? p.adjKcal : 0)));
}

export function simulateCheat(cur, tdee, items, normalIntake, p) {
  const totalCal = items.reduce((s, i) => s + i.calories, 0);
  const surplus = Math.max(0, totalCal - tdee);
  const fatGain = surplus / KCAL_PER_KG;
  let water = 0.1;
  items.forEach(i => {
    if (i.sodiumHigh) water += 0.2;
    if (i.reactionTags?.includes('carb')) water += 0.1;
    if (i.reactionTags?.includes('heavy')) water += 0.08;
    if (i.reactionTags?.includes('lateNight')) water += 0.1;
  });
  water = Math.min(2.5, parseFloat(water.toFixed(2)));
  const speed = p?.recoverySpeed;
  const curve = speed === 'fast'
    ? [0, 0.55, 0.80, 0.93, 1]
    : speed === 'slow'
      ? [0, 0.28, 0.52, 0.74, 1]
      : [0, 0.43, 0.70, 0.88, 1];
  const trend = (normalIntake - tdee) / KCAL_PER_KG;
  const w = (d, c) => parseFloat((cur + fatGain + water * (1 - c) + trend * d).toFixed(2));
  return {
    totalCal, surplus,
    fatGain: parseFloat(fatGain.toFixed(3)),
    waterWeight: water,
    data: [
      { label: '현재', w: parseFloat(cur.toFixed(2)), day: 0 },
      { label: '직후', w: parseFloat((cur + water + fatGain).toFixed(2)), day: 0.5 },
      { label: '1일후', w: w(1, curve[1]), day: 1 },
      { label: '2일후', w: w(2, curve[2]), day: 2 },
      { label: '3일후', w: w(3, curve[3]), day: 3 },
      { label: '7일후', w: w(7, curve[4]), day: 7 },
    ],
  };
}

export function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
