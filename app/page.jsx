'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import {
  User,
  Activity,
  UtensilsCrossed,
  TrendingDown,
  Sparkles,
  Target,
  Plus,
  Trash2,
  Save,
  AlertCircle,
} from 'lucide-react';

const KCAL_PER_KG = 7700;

const UI_TRANSLATIONS = {
  en: {
    appTitle: "Personalized Weight Simulator",
    appSubtitle: "Result-first weight forecast",
    appDesc: "Food, movement, and daily patterns are translated into short-term and long-term weight scenarios.",
    todayStatus: "Today status",
    kcal: "kcal",
    intake: "Intake",
    burn: "Burn",
    weekForecast: "1-week forecast",
    workoutDelta: "Workout delta",
    kcalDay: "kcal/day",
    quickRecord: "Quick record",
    whatIfEat: "What if I eat this?",
    bmrLabel: "BMR",
    tdeeLabel: "Personalized TDEE",
    todayBasis: "today basis",
    todaySuggestion: "Today suggestion",
    dailyNote: "Daily note",
    bloatingLogged: "bloating logged",
    alcoholLogged: "alcohol logged",
    noSpecialFlag: "no special flag",
    yourPattern: "Your pattern",
    baseBurnCorrection: "Base burn correction",
    waterSensitivity: "Water sensitivity",
    recoverySpeed: "Recovery speed",
    patternRead: "Read",
    profile: "Profile",
    gender: "Gender",
    male: "Male",
    female: "Female",
    age: "Age",
    height: "Height",
    weight: "Weight",
    bodyFat: "Body fat %",
    muscleMass: "Muscle mass",
    routine: "Routine",
    regularExercise: "Regular exercise",
    add: "Add",
    minSession: "min/session",
    timesWeek: "times/week",
    saveExercise: "Save exercise",
    min: "min",
    week: "week",
    lightLogging: "Light logging",
    date: "Date",
    balance: "Balance",
    copyYesterday: "Copy yesterday",
    saveDailyRecord: "Save daily record",
    dailyContext: "Daily context",
    steps: "Steps",
    sleepHours: "Sleep hours",
    activity: "Activity",
    exerciseType: "Exercise type",
    exerciseMin: "Exercise min",
    intensity: "Intensity",
    weighInTime: "Weigh-in time",
    alcohol: "Alcohol",
    bloating: "Bloating",
    yes: "yes",
    no: "no",
    notesPlaceholder: "Notes: outing, salty meal, low energy...",
    saveWeight: "Save weight",
    mealInputModes: "Meal input: 3 modes",
    mealType: "Meal type",
    time: "Time",
    typeFood: "Type a food...",
    qty: "Qty",
    caloriesOpt: "Calories (optional)",
    estimatedCalories: "Estimated calories",
    addMeal: "Add meal",
    parseSentence: "Parse sentence",
    recentReuse: "Recent reuse",
    meals: "meals",
    noMealsYet: "No meals yet. Partial logging is still enough to keep predictions moving.",
    longTermPredict: "Long-term prediction",
    longTermDesc1: "The model starts from averages, then pulls closer to your real pattern as records accumulate.",
    longTermDesc2: "Current read: ",
    noWorkout: "No workout",
    currentRoutine: "Current routine",
    addWorkout: "Add workout",
    workoutComparison: "Workout scenario comparison",
    start: "Start",
    keyCheckpoints: "Key checkpoints",
    oneWeek: "1 week",
    oneMonth: "1 month",
    twoMonths: "2 months",
    goalPlan: "Goal and action plan",
    targetWeight: "Target weight",
    targetDays: "Target days",
    current: "Current",
    toTarget: "to target",
    dailyAdj: "Daily adjustment",
    currentAvgIntake: "Current avg intake",
    targetIntake: "Target intake",
    suggestedPlan: "Suggested plan",
    cutNeededMsg: "of daily adjustment may be needed from the current pattern.",
    about: "About",
    eventSimulator: "Short-term event simulator",
    eventSimDesc: "This is meant to separate short-term water swings from likely fat gain, then compare base recovery vs adjusted recovery.",
    typeFoodDrink: "Type a food or drink...",
    qtyPlace: "qty",
    manualCalPlace: "manual calories",
    addItem: "Add item",
    eventList: "Event list",
    totalIntake: "Total intake",
    surplusTdee: "Surplus vs TDEE",
    maxFatGain: "Max likely fat gain",
    biggerDrivers: "Bigger short-term drivers: ",
    recoveryCurve: "Recovery curve",
    waterEstimate: "Water estimate",
    fatEstimate: "Fat estimate",
    forecast: "forecast",
    now: "now",
    baseVsAdj: "Base vs adjusted recovery",
    baseVsAdjDesc: "Adjusted scenario assumes 250 kcal less the next day plus 40 minutes of fast walking.",
    base: "Base",
    adjusted: "Adjusted",
    day3: "day 3",
    smallAdjMsg1: "That small adjustment could lower the day-3 forecast by about ",
    smallAdjMsg2: ".",
    expVsActual: "Expected vs actual",
    need2Logs: "At least 2 weight logs are needed to compare forecast vs reality.",
    expected: "Expected",
    actual: "Actual",
    errorRead: "Error read",
    personalization: "Personalization",
    dineoutBias: "Dine-out bias",
    eventRecoveryComp: "Event recovery comparison",
    nextDayExp: "Next-day expected",
    day3Exp: "Day-3 expected",
    recentPattern: "Recent pattern",
    deliveryLogs: "Delivery logs",
    dineoutLogs: "Dine-out logs",
    alcoholLogs: "Alcohol-tagged meals",
    bloatingFlags: "Bloating flags",
    alcoholFlags: "Alcohol flags",
    under6hSleep: "Under-6h sleep",
    sugLighterDinner: "A lighter dinner, extra water, and a short walk may help reduce tomorrow variance.",
    sugWaterRetention: "Tomorrow may reflect water retention more than body-fat gain.",
    sugAddWorkout: "Adding a small repeatable workout can move the 1-week line more than a one-time strict day.",
    sugSteadyPattern: "The recent pattern looks relatively steady. Repeating the same rhythm may work better than forcing a sharp cut.",
    sugApproxLogging: "Approximate logging is still useful. The app can personalize once enough real results are stacked.",
    metabolismHigh: "Weight may rise more easily than the generic formula suggests",
    metabolismLow: "Your body may respond faster than the generic formula suggests",
    metabolismNormal: "The generic estimate is relatively close",
    sensitivityHigh: "High",
    sensitivityMedium: "Medium",
    sensitivityLow: "Low",
    recoveryFast: "Fast",
    recoveryNormal: "Normal",
    recoverySlow: "Slow",
    dineoutHigh: "Dine-out variance is noticeable",
    dineoutStable: "Food logging looks stable",
    tabs: { home: "Home", record: "Record", predict: "Predict", sim: "Sim", analysis: "Analysis" },
    intensityLabels: { light: "Light", medium: "Medium", high: "High" }
  },
  ko: {
    appTitle: "개인화 체중 시뮬레이션",
    appSubtitle: "결과 중심 체중 예측",
    appDesc: "오늘의 식사, 움직임, 생활 패턴이 내일과 앞으로의 체중에 어떤 영향을 미칠지 미리 확인해 보세요.",
    todayStatus: "오늘 상태 요약",
    kcal: "kcal",
    intake: "섭취",
    burn: "소모",
    weekForecast: "1주 뒤 예상",
    workoutDelta: "운동 추가시",
    kcalDay: "kcal/일",
    quickRecord: "빠른 기록",
    whatIfEat: "이거 먹으면 어떻게 될까?",
    bmrLabel: "기초대사량",
    tdeeLabel: "맞춤형 하루 소모량",
    todayBasis: "오늘 활동 기준",
    todaySuggestion: "오늘의 코멘트",
    dailyNote: "특이사항",
    bloatingLogged: "붓기 기록됨",
    alcoholLogged: "음주 기록됨",
    noSpecialFlag: "특이사항 없음",
    yourPattern: "나의 패턴",
    baseBurnCorrection: "기본 소모량 보정",
    waterSensitivity: "수분 민감도",
    recoverySpeed: "회복 속도",
    patternRead: "패턴 분석",
    profile: "프로필",
    gender: "성별",
    male: "남성",
    female: "여성",
    age: "나이",
    height: "키",
    weight: "체중",
    bodyFat: "체지방률 %",
    muscleMass: "골격근량",
    routine: "기본 루틴",
    regularExercise: "규칙적인 운동",
    add: "추가",
    minSession: "분/회",
    timesWeek: "회/주",
    saveExercise: "운동 저장",
    min: "분",
    week: "주",
    lightLogging: "가벼운 기록",
    date: "날짜",
    balance: "칼로리 수지",
    copyYesterday: "어제 기록 복사",
    saveDailyRecord: "오늘 기록 저장",
    dailyContext: "하루 컨텍스트",
    steps: "걸음 수",
    sleepHours: "수면 시간",
    activity: "활동 수준",
    exerciseType: "운동 종류",
    exerciseMin: "운동 시간(분)",
    intensity: "강도",
    weighInTime: "체중 측정 시간",
    alcohol: "음주",
    bloating: "붓기",
    yes: "있음",
    no: "없음",
    notesPlaceholder: "메모: 외식, 짠 음식, 컨디션 저하...",
    saveWeight: "체중 저장",
    mealInputModes: "식사 입력 (3가지 방식)",
    mealType: "식사 유형",
    time: "시간",
    typeFood: "음식 검색...",
    qty: "수량/인분",
    caloriesOpt: "칼로리 직접입력 (선택)",
    estimatedCalories: "예상 칼로리",
    addMeal: "식사 추가",
    parseSentence: "문장으로 입력",
    recentReuse: "최근 음식",
    meals: "식사 기록",
    noMealsYet: "아직 기록이 없네요. 일부만 기록해도 예측은 계속 돌아가요.",
    longTermPredict: "장기 예측",
    longTermDesc1: "초기에는 평균 공식으로 시작하지만, 기록이 쌓일수록 점점 내 몸에 맞게 예측선이 조정돼요.",
    longTermDesc2: "현재 패턴 분석: ",
    noWorkout: "운동 안 할 때",
    currentRoutine: "현재 루틴 유지",
    addWorkout: "운동 추가 시",
    workoutComparison: "운동 시나리오 비교",
    start: "시작",
    keyCheckpoints: "주요 체크포인트",
    oneWeek: "1주일 뒤",
    oneMonth: "1달 뒤",
    twoMonths: "2달 뒤",
    goalPlan: "목표 및 액션 플랜",
    targetWeight: "목표 체중",
    targetDays: "목표 기간(일)",
    current: "현재",
    toTarget: "목표까지",
    dailyAdj: "하루 권장 조정량",
    currentAvgIntake: "최근 평균 섭취량",
    targetIntake: "목표 섭취량",
    suggestedPlan: "추천 플랜",
    cutNeededMsg: "kcal 정도의 하루 조절이 필요할 수 있어요.",
    about: "대략 ",
    eventSimulator: "단기 이벤트 시뮬레이터",
    eventSimDesc: "갑작스러운 체중 증가에서 단순 수분/붓기와 실제 체지방 증가를 분리해서 보여드려요. 작은 노력으로 얼마나 빨리 회복할 수 있는지도 비교해 보세요.",
    typeFoodDrink: "음식이나 음료 입력...",
    qtyPlace: "수량",
    manualCalPlace: "칼로리 수동",
    addItem: "항목 추가",
    eventList: "이벤트 항목",
    totalIntake: "총 섭취량",
    surplusTdee: "하루 소모량 대비 초과분",
    maxFatGain: "예상 최대 체지방 증가량",
    biggerDrivers: "단기 체중 증가의 주요 원인: ",
    recoveryCurve: "회복 예측선",
    waterEstimate: "수분/붓기 예측",
    fatEstimate: "체지방 예측",
    forecast: "예측",
    now: "현재",
    baseVsAdj: "기본 회복 vs 적극적 회복 비교",
    baseVsAdjDesc: "적극적 회복 시나리오는 다음날 250kcal를 덜 먹고 40분 정도 빠르게 걷는 것을 가정해요.",
    base: "기본",
    adjusted: "조정 후",
    day3: "3일 후",
    smallAdjMsg1: "이 작은 조정만으로도 3일 뒤 예상 체중을 약 ",
    smallAdjMsg2: "kg 낮출 수 있어요.",
    expVsActual: "예상 vs 실제 비교",
    need2Logs: "예측과 실제를 비교하려면 최소 2번의 체중 기록이 필요해요.",
    expected: "예상",
    actual: "실제",
    errorRead: "오차 해석",
    personalization: "개인화 패턴",
    dineoutBias: "외식 오차 패턴",
    eventRecoveryComp: "이벤트 회복 비교",
    nextDayExp: "다음날 예상",
    day3Exp: "3일 후 예상",
    recentPattern: "최근 생활 패턴",
    deliveryLogs: "배달 기록",
    dineoutLogs: "외식 기록",
    alcoholLogs: "음주 포함 식사",
    bloatingFlags: "붓기 특이사항",
    alcoholFlags: "음주 특이사항",
    under6hSleep: "수면 부족(6시간 미만)",
    sugLighterDinner: "내일 체중 변동을 줄이려면 가벼운 저녁 식사와 추가적인 수분 섭취, 짧은 산책이 도움이 될 수 있어요.",
    sugWaterRetention: "내일 체중이 오른다면 실제 체지방보다는 수분 정체일 가능성이 커요. 너무 걱정하지 마세요.",
    sugAddWorkout: "하루 굶는 것보다 꾸준히 할 수 있는 작은 운동을 추가하는 것이 1주일 뒤 결과에 더 큰 영향을 줄 수 있어요.",
    sugSteadyPattern: "최근 식단 패턴이 꽤 안정적이에요. 무리하게 줄이기보다 지금의 리듬을 유지하는 것이 더 좋을 수 있어요.",
    sugApproxLogging: "기록이 정확하지 않아도 괜찮아요. 데이터가 쌓일수록 앱이 점점 더 회원님의 몸에 맞춰갈 거예요.",
    metabolismHigh: "평균 공식보다 체중이 조금 더 쉽게 늘 수 있는 패턴이에요.",
    metabolismLow: "평균 공식보다 체중이 더 빠르게 반응하는 패턴이에요.",
    metabolismNormal: "평균적인 대사량 예측과 꽤 비슷하게 흘러가고 있어요.",
    sensitivityHigh: "높음 (수분 정체에 민감함)",
    sensitivityMedium: "보통",
    sensitivityLow: "낮음",
    recoveryFast: "빠름 (수분 배출이 원활함)",
    recoveryNormal: "보통",
    recoverySlow: "느림",
    dineoutHigh: "외식 시 섭취량 오차가 꽤 큰 편이에요.",
    dineoutStable: "식사 기록이 비교적 안정적이에요.",
    tabs: { home: "홈", record: "기록", predict: "예측", sim: "시뮬레이션", analysis: "분석" },
    intensityLabels: { light: "가볍게", medium: "보통", high: "강하게" }
  }
};

const ACTIVITY_MULTIPLIERS = {
  sedentary: { label: { en: 'Sedentary', ko: '활동량 적음' }, value: 1.2 },
  light: { label: { en: 'Light', ko: '가벼운 활동' }, value: 1.375 },
  moderate: { label: { en: 'Moderate', ko: '보통 활동' }, value: 1.55 },
  active: { label: { en: 'Active', ko: '활동적' }, value: 1.725 },
  veryActive: { label: { en: 'Very active', ko: '매우 활동적' }, value: 1.9 },
};

const EXERCISE_MET = {
  'Slow Walk': { ko: '천천히 걷기', met: 2.8 },
  'Fast Walk': { ko: '빠르게 걷기', met: 4.3 },
  Jogging: { ko: '조깅', met: 7 },
  Running: { ko: '러닝', met: 9.8 },
  Cycling: { ko: '자전거', met: 6.8 },
  Swimming: { ko: '수영', met: 7 },
  'Weight Training': { ko: '웨이트 트레이닝', met: 5 },
  'Yoga/Pilates': { ko: '요가/필라테스', met: 3 },
  Hiking: { ko: '등산', met: 6.5 },
  'Soccer/Basketball': { ko: '축구/농구', met: 8 },
};

const FOOD_CATEGORY_LABELS = {
  delivery: { en: 'Delivery', ko: '배달' },
  home: { en: 'Home', ko: '집밥' },
  dineout: { en: 'Dine-out', ko: '외식' },
};

const MEAL_TYPE_LABELS = {
  breakfast: { en: 'Breakfast', ko: '아침' },
  lunch: { en: 'Lunch', ko: '점심' },
  dinner: { en: 'Dinner', ko: '저녁' },
  snack: { en: 'Snack', ko: '간식' },
  lateNight: { en: 'Late night', ko: '야식' },
  other: { en: 'Other', ko: '기타' },
};

function makeFoods(category, items) {
  return items.map(item => {
    const [nameEn, nameKo, calories, aliases = []] = item;
    return { nameEn, nameKo, calories, aliases, category, name: nameEn };
  });
}

const FOOD_CATALOG = {
  delivery: makeFoods('delivery', [
    ['Maratang', '마라탕', 800],
    ['Mara Xiangguo', '마라샹궈', 950],
    ['Yangnyeom Chicken', '양념치킨', 2100],
    ['Fried Chicken', '후라이드 치킨', 1900],
    ['Soy Garlic Chicken', '간장치킨', 1950],
    ['Honey Combo', '허니콤보', 2300],
    ['Half-and-Half Chicken', '반반치킨', 2000],
    ['Pizza', '피자', 2200],
    ['Pepperoni Pizza', '페퍼로니 피자', 2400],
    ['Sweet Potato Pizza', '고구마 피자', 2300],
    ['Bulgogi Pizza', '불고기 피자', 2300],
    ['Tteokbokki', '떡볶이', 500],
    ['Rose Tteokbokki', '로제 떡볶이', 1100],
    ['Soup Tteokbokki', '국물 떡볶이', 700],
    ['Cheese Tteokbokki', '치즈 떡볶이', 900],
    ['Sundae', '순대', 350],
    ['Fried Assortment', '모듬튀김', 650],
    ['Gimmari', '김말이', 220],
    ['Fried Dumplings', '군만두', 280],
    ['Jajangmyeon', '짜장면', 700],
    ['Jjamppong', '짬뽕', 650],
    ['Tangsuyuk', '탕수육', 900],
    ['Kkanpunggi', '깐풍기', 950],
    ['Mapo Tofu Rice', '마파두부밥', 780],
    ['Sushi Set', '초밥세트', 720],
    ['Hoe-deopbap', '회덮밥', 680],
    ['Gyudon', '규동', 760],
    ['Donkatsu Lunchbox', '돈까스 도시락', 900],
    ['Cheese Donkatsu Lunchbox', '치즈돈까스 도시락', 1050],
    ['Jeyuk Deopbap', '제육덮밥', 850],
    ['Buldak Deopbap', '불닭덮밥', 820],
    ['Curry Rice', '카레라이스', 720],
    ['Burger Set', '햄버거 세트', 1050],
    ['Cheese Burger Set', '치즈버거 세트', 980],
    ['Large Fries', '감자튀김(대)', 500],
    ['Budae Jjigae', '부대찌개', 750],
    ['Gamjatang', '감자탕', 850],
    ['Jokbal', '족발', 1600],
    ['Bossam', '보쌈', 1400],
    ['Jokbal Bossam Set', '족발보쌈세트', 1900],
    ['Pho', '쌀국수', 650],
    ['Bun Cha', '분짜', 750],
    ['Pad Thai', '팟타이', 780],
    ['Nasi Goreng', '나시고랭', 820],
    ['Salad Bowl', '샐러드볼', 450],
    ['Sandwich', '샌드위치', 520],
    ['Lunchbox Special', '도시락 정식', 900],
    ['Dakgangjeong', '닭강정', 900],
    ['Gopchang Hotpot', '곱창전골', 1100],
    ['Dakbal', '닭발', 850],
  ]),
  home: makeFoods('home', [
    ['Rice Bowl', '밥 한공기', 300],
    ['Brown Rice', '현미밥', 280],
    ['Mixed Grain Rice', '잡곡밥', 290],
    ['Porridge', '죽', 250],
    ['Oatmeal', '오트밀', 220],
    ['Fried Egg', '계란후라이', 90],
    ['Scrambled Eggs', '스크램블에그', 180],
    ['Boiled Eggs (2)', '삶은계란 2개', 160],
    ['Rolled Omelet', '계란말이', 220],
    ['Kimchi Fried Rice', '김치볶음밥', 650],
    ['Shrimp Fried Rice', '새우볶음밥', 700],
    ['Tuna Fried Rice', '참치볶음밥', 700],
    ['Home Curry Rice', '집카레', 650],
    ['Kimchi Jjigae', '김치찌개', 450],
    ['Doenjang Jjigae', '된장찌개', 350],
    ['Sundubu Jjigae', '순두부찌개', 420],
    ['Seaweed Soup', '미역국', 150],
    ['Pollack Soup', '황태국', 180],
    ['Tteokguk', '떡국', 600],
    ['Mandu Soup', '만둣국', 520],
    ['Ramyun', '라면', 500],
    ['Bibim Ramyun', '비빔면', 550],
    ['Frozen Dumplings', '냉동만두', 330],
    ['Kimbap', '김밥', 450],
    ['Tuna Kimbap', '참치김밥', 500],
    ['Jumeokbap', '주먹밥', 180],
    ['Tuna Mayo Jumeokbap', '참치마요 주먹밥', 230],
    ['Tofu Salad', '두부샐러드', 250],
    ['Pan-fried Tofu', '두부부침', 280],
    ['Salmon Steak', '연어스테이크', 310],
    ['Mackerel Grill', '고등어구이', 250],
    ['Samgyeopsal Grill', '삼겹살구이', 700],
    ['Moksal Grill', '목살구이', 620],
    ['Bulgogi', '불고기', 450],
    ['Jeyuk Bokkeum', '제육볶음', 600],
    ['Chicken Breast Grill', '닭가슴살구이', 220],
    ['Dakgalbi', '닭갈비', 550],
    ['Tuna Can', '참치캔', 210],
    ['Greek Yogurt', '그릭요거트', 150],
    ['Banana', '바나나', 90],
    ['Apple', '사과', 95],
    ['Sweet Potato', '고구마', 130],
    ['Potato', '감자', 110],
    ['Toast', '토스트', 320],
    ['Cheese Toast', '치즈토스트', 450],
    ['Cereal and Milk', '시리얼과 우유', 320],
    ['Milk 200ml', '우유 200ml', 130],
    ['Soy Milk 190ml', '두유 190ml', 120],
    ['Salad Pasta', '샐러드파스타', 420],
    ['Kimchi Pancake', '김치전', 520],
  ]),
  dineout: makeFoods('dineout', [
    ['Bibimbap', '비빔밥', 600],
    ['Dolsot Bibimbap', '돌솥비빔밥', 750],
    ['Yukhoe Bibimbap', '육회비빔밥', 780],
    ['Naengmyeon', '냉면', 550],
    ['Bibim Naengmyeon', '비빔냉면', 700],
    ['Seolleongtang', '설렁탕', 500],
    ['Gomtang', '곰탕', 550],
    ['Galbitang', '갈비탕', 650],
    ['Sundaeguk', '순대국', 600],
    ['Pork Gukbap', '돼지국밥', 700],
    ['Bean Sprout Gukbap', '콩나물국밥', 450],
    ['Kimchi Jjigae Set', '김치찌개 백반', 800],
    ['Budae Jjigae Set', '부대찌개 백반', 850],
    ['Doenjang Set', '된장찌개 백반', 650],
    ['Cheonggukjang', '청국장', 550],
    ['Suyuk Gukbap', '수육국밥', 750],
    ['Jeyuk Set', '제육정식', 850],
    ['Bulgogi Set', '불고기정식', 750],
    ['Dakgalbi', '닭갈비', 700],
    ['Pork Ribs', '돼지갈비', 650],
    ['Beef Ribs', '소갈비', 700],
    ['Samgyeopsal', '삼겹살', 700],
    ['Moksal', '목살', 650],
    ['Gopchang Grill', '곱창구이', 900],
    ['Makchang Grill', '막창구이', 850],
    ['Jjukkumi Stir-fry', '쭈꾸미볶음', 750],
    ['Agujjim', '아구찜', 800],
    ['Seafood Braise', '해물찜', 850],
    ['Hoe Course', '회정식', 700],
    ['Sushi Course', '초밥정식', 650],
    ['Sashimi Set', '사시미 세트', 500],
    ['Donkatsu', '돈까스', 850],
    ['Cheese Donkatsu', '치즈돈까스', 1050],
    ['Omeurice', '오므라이스', 850],
    ['Risotto', '리조또', 850],
    ['Cream Pasta', '크림파스타', 900],
    ['Tomato Pasta', '토마토파스타', 780],
    ['Steak', '스테이크', 900],
    ['Hamburg Steak', '함박스테이크', 820],
    ['Pho', '쌀국수', 650],
    ['Pad Thai', '팟타이', 780],
    ['Udon', '우동', 500],
    ['Soba', '소바', 450],
    ['Ramen', '라멘', 900],
    ['Jajangmyeon', '짜장면', 700],
    ['Jjamppong', '짬뽕', 800],
    ['Tangsuyuk', '탕수육', 900],
    ['Hot Pot', '훠궈', 950],
    ['Maratang Restaurant', '마라탕(외식)', 850],
    ['Brunch Plate', '브런치 플레이트', 750],
  ]),
};

const FOOD_ITEMS = [...FOOD_CATALOG.delivery, ...FOOD_CATALOG.home, ...FOOD_CATALOG.dineout];

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function formatDateString(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getTodayDate() {
  return formatDateString(new Date());
}

function parseLocalDate(value) {
  const [y, m, d] = value.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function shiftDateString(value, offsetDays) {
  const date = parseLocalDate(value);
  date.setDate(date.getDate() + offsetDays);
  return formatDateString(date);
}

function normalizeText(value = '') {
  return value.toLowerCase().replace(/\s+/g, '').replace(/[()]/g, '');
}

function matchesFoodQuery(item, query) {
  const q = normalizeText(query);
  if (!q) return false;
  const texts = [
    item.nameEn,
    item.nameKo,
    ...(item.aliases || []),
    FOOD_CATEGORY_LABELS[item.category].en,
    FOOD_CATEGORY_LABELS[item.category].ko
  ].filter(Boolean);
  return texts.some(text => {
    const n = normalizeText(text);
    return n.includes(q) || q.includes(n);
  });
}

function findFoodItem(name) {
  const exact = FOOD_ITEMS.find(item =>
    [item.nameEn, item.nameKo, ...(item.aliases || [])]
      .filter(Boolean)
      .some(text => normalizeText(text) === normalizeText(name))
  );
  return exact || FOOD_ITEMS.find(item => matchesFoodQuery(item, name)) || null;
}

function searchFoodItems(query, limit = 8) {
  if (!query.trim()) return [];
  const seen = new Set();
  return FOOD_ITEMS
    .filter(item => matchesFoodQuery(item, query))
    .filter(item => {
      if (seen.has(item.nameEn)) return false;
      seen.add(item.nameEn);
      return true;
    })
    .slice(0, limit);
}

function inferSubcategory(name) {
  if (/sushi|sashimi|udon|soba|ramen|gyudon|donkatsu/i.test(name)) return 'Japanese';
  if (/pasta|pizza|risotto|steak|brunch|sandwich|burger/i.test(name)) return 'Western';
  if (/jajang|jjamppong|tangsuyuk|mara|hot pot|kkanpunggi|mapo/i.test(name)) return 'Chinese';
  return 'Korean';
}

function inferSodiumTag(name) {
  if (/jjigae|guk|tang|ramen|maratang|jjamppong|chicken|pizza|jokbal|bossam|gamjatang|hotpot/i.test(name)) return 'high';
  if (/bokkeum|deopbap|tangsuyuk|donkatsu|burger|pasta/i.test(name)) return 'medium';
  return 'low';
}

function inferReactionTags(name, mealType = 'other') {
  const tags = [];
  if (/beer|soju|wine|highball/i.test(name)) tags.push('alcohol');
  if (/guk|tang|jjigae|ramen|maratang|pho|udon|jjamppong|naengmyeon/i.test(name)) tags.push('soup');
  if (/pizza|tteokbokki|ramen|jajang|jjamppong|pasta|fried rice|deopbap|burger|rice/i.test(name)) tags.push('highCarb');
  if (/chicken|pizza|jokbal|bossam|samgyeopsal|gopchang|dakgalbi|tangsuyuk|gamjatang/i.test(name)) tags.push('heavyMeal');
  if (mealType === 'lateNight') tags.push('lateNight');
  return Array.from(new Set(tags));
}

function estimateMacros(calories, subcategory) {
  const ratio = subcategory === 'Western'
    ? { carb: 0.44, protein: 0.18, fat: 0.38 }
    : subcategory === 'Chinese'
      ? { carb: 0.51, protein: 0.15, fat: 0.34 }
      : { carb: 0.48, protein: 0.22, fat: 0.3 };
  return {
    carbs: Math.round((calories * ratio.carb) / 4),
    protein: Math.round((calories * ratio.protein) / 4),
    fat: Math.round((calories * ratio.fat) / 9),
  };
}

function estimateCalories(name, quantity = 1) {
  const match = findFoodItem(name);
  return Math.round((match?.calories || 300) * quantity);
}

function getFoodDetails(name, mealType = 'other') {
  const item = findFoodItem(name);
  const baseName = item?.name || name;
  const subcategory = inferSubcategory(baseName);
  const calories = item?.calories || estimateCalories(baseName, 1);
  return {
    category: item?.category || 'home',
    subcategory,
    calories,
    sodiumTag: inferSodiumTag(baseName),
    reactionTags: inferReactionTags(baseName, mealType),
    macros: estimateMacros(calories, subcategory),
    accuracy: item ? 'medium' : 'low',
  };
}

function parseMealSegments(text) {
  return text
    .split(/\+|,|\/|\n| and /gi)
    .map(segment => segment.trim())
    .filter(Boolean);
}

function extractQuantity(segment) {
  let quantity = 1;
  let unit = 'serving';
  let cleanName = segment;
  const numeric = segment.match(/(\d+(?:\.\d+)?)\s*(serving|cup|piece|line|slice|can|bottle|glass)/i);
  if (numeric) {
    quantity = parseFloat(numeric[1]);
    unit = numeric[2];
    cleanName = segment.replace(numeric[0], '').trim();
  } else if (/half/i.test(segment)) {
    quantity = 0.5;
    unit = 'half';
    cleanName = segment.replace(/half/ig, '').trim();
  }
  return { quantity, unit, cleanName: cleanName || segment };
}

function buildMealEntry({ date, name, quantity = 1, mealType = 'other', time = '', calories, inputType = 'quick', unit = 'serving', rawText = '' }) {
  const details = getFoodDetails(name, mealType);
  const finalCalories = calories == null ? estimateCalories(name, quantity) : calories;
  return {
    id: `${Date.now()}-${Math.random()}`,
    date,
    time,
    mealType,
    name,
    quantity,
    unit,
    inputType,
    calories: Math.round(finalCalories),
    estimated: calories == null,
    category: details.category,
    subcategory: details.subcategory,
    sodiumTag: details.sodiumTag,
    reactionTags: details.reactionTags,
    macros: estimateMacros(Math.round(finalCalories), details.subcategory),
    accuracy: details.accuracy,
    rawText,
  };
}

function parseFreeTextMeals(text, date, mealType) {
  return parseMealSegments(text).map(segment => {
    const { quantity, unit, cleanName } = extractQuantity(segment);
    return buildMealEntry({ date, name: cleanName, quantity, mealType, unit, inputType: 'sentence', rawText: text });
  });
}

function getDefaultDailyRecord(date, activityLevel = 'sedentary') {
  return {
    date,
    activityLevel,
    steps: '',
    sleepHours: '',
    exerciseType: '',
    exerciseMinutes: '',
    exerciseIntensity: 'medium',
    alcohol: false,
    bloating: false,
    notes: '',
  };
}

function getStorage() {
  if (typeof window === 'undefined') return null;
  if (window.storage && typeof window.storage.get === 'function' && typeof window.storage.set === 'function') {
    return window.storage;
  }
  return {
    async get(key) {
      const value = window.localStorage.getItem(key);
      return value == null ? null : { value };
    },
    async set(key, value) {
      window.localStorage.setItem(key, value);
    },
  };
}

function calculateBMR({ weight, height, age, gender, bodyFat }) {
  if (!weight || !age) return 0;
  if (bodyFat > 0) {
    const lbm = weight * (1 - bodyFat / 100);
    return Math.round(370 + 21.6 * lbm);
  }
  if (!height) return 0;
  const base = 10 * weight + 6.25 * height - 5 * age;
  return Math.round(gender === 'female' ? base - 161 : base + 5);
}

function getIntensityFactor(intensity = 'medium') {
  if (intensity === 'light') return 0.85;
  if (intensity === 'high') return 1.15;
  return 1;
}

function getExerciseCalories(type, minutes, weight, intensity = 'medium') {
  if (!type || !minutes || !weight) return 0;
  const met = EXERCISE_MET[type] || 4.5;
  return Math.round(met * weight * (minutes / 60) * getIntensityFactor(intensity));
}

function calculateTDEE(bmr, routine) {
  if (!bmr) return 0;
  const multiplier = ACTIVITY_MULTIPLIERS[routine.activityLevel]?.value || 1.2;
  let tdee = bmr * multiplier;
  if (routine.exercises?.length && routine.weight) {
    const exerciseCalories = routine.exercises.reduce((sum, exercise) => {
      const calories = getExerciseCalories(exercise.type, exercise.duration, routine.weight);
      return sum + calories * ((exercise.frequency || 0) / 7);
    }, 0);
    tdee += exerciseCalories;
  }
  return Math.round(tdee);
}

function getDailyActivityAdjustments({ record, bmr, baselineActivityLevel, weight }) {
  if (!record || !bmr || !weight) return { withoutExercise: 0, withExercise: 0 };
  const baseMultiplier = ACTIVITY_MULTIPLIERS[baselineActivityLevel]?.value || 1.2;
  const recordMultiplier = ACTIVITY_MULTIPLIERS[record.activityLevel || baselineActivityLevel]?.value || baseMultiplier;
  const activityAdjustment = Math.round(bmr * (recordMultiplier - baseMultiplier));
  const steps = Number(record.steps) || 0;
  const stepsAdjustment = steps ? clamp(Math.round((steps - 4500) * 0.04), -160, 320) : 0;
  const sleep = Number(record.sleepHours) || 0;
  let sleepAdjustment = 0;
  if (sleep > 0) {
    if (sleep < 5) sleepAdjustment = -70;
    else if (sleep < 6) sleepAdjustment = -40;
    else if (sleep >= 8) sleepAdjustment = 20;
  }
  const exerciseAdjustment = getExerciseCalories(record.exerciseType, Number(record.exerciseMinutes) || 0, weight, record.exerciseIntensity);
  const withoutExercise = activityAdjustment + stepsAdjustment + sleepAdjustment;
  return { withoutExercise, withExercise: withoutExercise + exerciseAdjustment };
}

function summarizeDailyPatternAdjustments({ dailyRecords, bmr, baselineActivityLevel, weight }) {
  if (!dailyRecords.length || !bmr || !weight) return { withoutExercise: 0, withExercise: 0 };
  const recent = [...dailyRecords].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 7);
  const adjustments = recent.map(record => getDailyActivityAdjustments({ record, bmr, baselineActivityLevel, weight }));
  return {
    withoutExercise: Math.round(adjustments.reduce((sum, item) => sum + item.withoutExercise, 0) / adjustments.length),
    withExercise: Math.round(adjustments.reduce((sum, item) => sum + item.withExercise, 0) / adjustments.length),
  };
}

function computePersonalization({ weightLog, avgIntake, tdee, meals, dailyRecords }) {
  if (weightLog.length < 2 || !tdee) return null;
  const sorted = [...weightLog].sort((a, b) => a.date.localeCompare(b.date));
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  const days = Math.max(1, Math.round((parseLocalDate(last.date) - parseLocalDate(first.date)) / (1000 * 60 * 60 * 24)));
  const expectedChange = ((avgIntake - tdee) * days) / KCAL_PER_KG;
  const actualChange = last.weight - first.weight;
  const adjustmentKcal = clamp(Math.round(((actualChange - expectedChange) * KCAL_PER_KG) / days), -350, 350);
  const eventDays = dailyRecords.filter(record => record.bloating || record.alcohol).length;
  const dineoutMeals = meals.filter(meal => meal.category === 'delivery' || meal.category === 'dineout').length;
  const volatility = sorted.length < 3
    ? 0
    : sorted.slice(1).reduce((sum, item, index) => sum + Math.abs(item.weight - sorted[index].weight), 0) / (sorted.length - 1);
  return {
    adjustmentKcal,
    metabolismLabel: adjustmentKcal > 120 ? 'metabolismHigh' : adjustmentKcal < -120 ? 'metabolismLow' : 'metabolismNormal',
    sodiumSensitivity: eventDays >= 4 ? 'sensitivityHigh' : eventDays >= 2 ? 'sensitivityMedium' : 'sensitivityLow',
    recoverySpeed: volatility < 0.35 ? 'recoveryFast' : volatility < 0.6 ? 'recoveryNormal' : 'recoverySlow',
    dineoutBias: dineoutMeals >= 10 ? 'dineoutHigh' : 'dineoutStable',
  };
}

function applyPersonalizationAdjustment(tdee, personalization) {
  if (!tdee) return 0;
  if (!personalization) return Math.round(tdee);
  return Math.max(900, Math.round(tdee - personalization.adjustmentKcal));
}

function projectWeight(currentWeight, dailyBalance, days) {
  return currentWeight + (dailyBalance * days) / KCAL_PER_KG;
}

function generateProjection(currentWeight, tdee, avgIntake, days) {
  const dailyBalance = avgIntake - tdee;
  const data = [];
  for (let day = 0; day <= days; day += 1) {
    data.push({ day, weight: parseFloat(projectWeight(currentWeight, dailyBalance, day).toFixed(2)) });
  }
  return data;
}

function getCheatItemMeta(item) {
  if (item.sodiumTag && item.reactionTags) return item;
  const details = getFoodDetails(item.name, 'lateNight');
  return { ...item, sodiumTag: details.sodiumTag, reactionTags: details.reactionTags };
}

function getWaterRetentionProfile(cheatItems, personalization, calories) {
  const items = cheatItems.map(getCheatItemMeta);
  const tags = items.flatMap(item => item.reactionTags || []);
  let waterWeight = 0.12;
  waterWeight += items.filter(item => item.sodiumTag === 'high').length * 0.22;
  waterWeight += tags.filter(tag => tag === 'highCarb').length * 0.12;
  waterWeight += tags.filter(tag => tag === 'alcohol').length * 0.2;
  waterWeight += tags.filter(tag => tag === 'soup').length * 0.08;
  waterWeight += tags.filter(tag => tag === 'heavyMeal').length * 0.08;
  waterWeight += tags.filter(tag => tag === 'lateNight').length * 0.1;
  if (calories > 1600) waterWeight += 0.18;
  if (calories > 2400) waterWeight += 0.18;
  const sensitivityFactor = personalization?.sodiumSensitivity === 'High' ? 1.2 : personalization?.sodiumSensitivity === 'Low' ? 0.85 : 1;
  const recoveryCurve = personalization?.recoverySpeed === 'Fast'
    ? { day1: 0.58, day2: 0.82, day3: 0.94, day7: 1 }
    : personalization?.recoverySpeed === 'Slow'
      ? { day1: 0.32, day2: 0.58, day3: 0.78, day7: 1 }
      : { day1: 0.45, day2: 0.72, day3: 0.88, day7: 1 };
  const dominantFactors = [];
  if (items.some(item => item.sodiumTag === 'high')) dominantFactors.push('sodium');
  if (tags.includes('highCarb')) dominantFactors.push('carbs');
  if (tags.includes('alcohol')) dominantFactors.push('alcohol');
  if (tags.includes('lateNight')) dominantFactors.push('late-night timing');
  if (tags.includes('soup')) dominantFactors.push('soup/liquid volume');
  return {
    waterWeight: clamp(parseFloat((waterWeight * sensitivityFactor).toFixed(2)), 0.1, 2.6),
    recoveryCurve,
    dominantFactors,
  };
}

function simulateCheat(currentWeight, tdee, cheatItems, normalIntake, personalization) {
  const cheatCalories = cheatItems.reduce((sum, item) => sum + item.calories, 0);
  const fatGain = Math.max(0, cheatCalories - tdee) / KCAL_PER_KG;
  const { waterWeight, recoveryCurve, dominantFactors } = getWaterRetentionProfile(cheatItems, personalization, cheatCalories);
  const dailyTrend = (normalIntake - tdee) / KCAL_PER_KG;
  const data = [
    { key: 'baseline', day: 'Prev', label: 'Baseline', weight: parseFloat(currentWeight.toFixed(2)) },
    { key: 'post', day: 'Post', label: 'Right after', weight: parseFloat((currentWeight + waterWeight + fatGain).toFixed(2)) },
    { key: 'day1', day: 'Day1', label: 'Next day', weight: parseFloat((currentWeight + fatGain + waterWeight * (1 - recoveryCurve.day1) + dailyTrend).toFixed(2)) },
    { key: 'day2', day: 'Day2', label: '2 days later', weight: parseFloat((currentWeight + fatGain + waterWeight * (1 - recoveryCurve.day2) + dailyTrend * 2).toFixed(2)) },
    { key: 'day3', day: 'Day3', label: '3 days later', weight: parseFloat((currentWeight + fatGain + waterWeight * (1 - recoveryCurve.day3) + dailyTrend * 3).toFixed(2)) },
    { key: 'day7', day: 'Day7', label: '1 week later', weight: parseFloat((currentWeight + fatGain + waterWeight * (1 - recoveryCurve.day7) + dailyTrend * 7).toFixed(2)) },
  ];
  return { data, cheatCalories, waterWeight, fatGain: parseFloat(fatGain.toFixed(2)), dominantFactors };
}

function buildBehaviorSuggestions({ todayBalance, exerciseBonus, todayMeals, goal, profile, tdee, avgIntake }) {
  const targetDeficit = goal.targetDays > 0 ? Math.max(0, ((profile.weight - goal.targetWeight) * KCAL_PER_KG) / goal.targetDays) : 0;
  const mealTags = todayMeals.flatMap(meal => meal.reactionTags || []);
  const suggestions = [];
  if (todayBalance > Math.max(250, targetDeficit)) suggestions.push('sugLighterDinner');
  if (mealTags.includes('alcohol') || todayMeals.some(meal => meal.sodiumTag === 'high')) suggestions.push('sugWaterRetention');
  if (exerciseBonus <= 0) suggestions.push('sugAddWorkout');
  if (!suggestions.length && avgIntake <= tdee) suggestions.push('sugSteadyPattern');
  return {
    primary: suggestions[0] || 'sugApproxLogging',
    secondary: suggestions.slice(1, 3),
  };
}

function getPlanType(dailyDeficit) {
  if (dailyDeficit <= 250) return 'Balanced';
  if (dailyDeficit <= 500) return 'Food-first';
  return 'Food + exercise';
}

export default function WeightTrackerApp() {
  const [language, setLanguage] = useState('ko');
  const [tab, setTab] = useState('home');
  const [loaded, setLoaded] = useState(false);
  const [profile, setProfile] = useState({
    name: '',
    age: 30,
    gender: 'male',
    height: 170,
    weight: 70,
    bodyFat: 20,
    muscleMass: 30,
    appStartedAt: getTodayDate(),
    weighInTime: '07:30',
  });
  const [routine, setRoutine] = useState({ activityLevel: 'sedentary', exercises: [] });
  const [meals, setMeals] = useState([]);
  const [weightLog, setWeightLog] = useState([]);
  const [dailyRecords, setDailyRecords] = useState([]);
  const [goal, setGoal] = useState({ targetWeight: 65, targetDays: 60 });
  const [cheatItems, setCheatItems] = useState([]);

  useEffect(() => {
    (async () => {
      const storage = getStorage();
      try {
        const keys = ['language', 'profile', 'routine', 'meals', 'weightLog', 'dailyRecords', 'goal', 'cheatItems'];
        for (const key of keys) {
          try {
            const result = await storage?.get(key);
            if (!result?.value) continue;
            const value = JSON.parse(result.value);
            if (key === 'language') setLanguage(value);
            if (key === 'profile') setProfile(prev => ({ ...prev, ...value }));
            if (key === 'routine') setRoutine(prev => ({ ...prev, ...value }));
            if (key === 'meals') setMeals(value);
            if (key === 'weightLog') setWeightLog(value);
            if (key === 'dailyRecords') setDailyRecords(value);
            if (key === 'goal') setGoal(prev => ({ ...prev, ...value }));
            if (key === 'cheatItems') setCheatItems(value);
          } catch {}
        }
      } finally {
        setLoaded(true);
      }
    })();
  }, []);

  const saveData = async (key, value) => {
    const storage = getStorage();
    try {
      await storage?.set(key, JSON.stringify(value));
    } catch {}
  };

  useEffect(() => { if (loaded) saveData('language', language); }, [loaded, language]);
  useEffect(() => { if (loaded) saveData('profile', profile); }, [loaded, profile]);
  useEffect(() => { if (loaded) saveData('routine', routine); }, [loaded, routine]);
  useEffect(() => { if (loaded) saveData('meals', meals); }, [loaded, meals]);
  useEffect(() => { if (loaded) saveData('weightLog', weightLog); }, [loaded, weightLog]);
  useEffect(() => { if (loaded) saveData('dailyRecords', dailyRecords); }, [loaded, dailyRecords]);
  useEffect(() => { if (loaded) saveData('goal', goal); }, [loaded, goal]);
  useEffect(() => { if (loaded) saveData('cheatItems', cheatItems); }, [loaded, cheatItems]);

  const todayDate = getTodayDate();
  const todayMeals = meals.filter(meal => meal.date === todayDate);
  const todayRecord = dailyRecords.find(record => record.date === todayDate) || getDefaultDailyRecord(todayDate, routine.activityLevel);
  const todayIntake = todayMeals.reduce((sum, meal) => sum + meal.calories, 0);

  const bmr = useMemo(() => calculateBMR(profile), [profile]);
  const baseTdeeWithoutExercise = useMemo(() => calculateTDEE(bmr, { ...routine, weight: profile.weight, exercises: [] }), [bmr, routine.activityLevel, profile.weight]);
  const baseTdee = useMemo(() => calculateTDEE(bmr, { ...routine, weight: profile.weight }), [bmr, routine, profile.weight]);
  const recentDailyPattern = useMemo(() => summarizeDailyPatternAdjustments({ dailyRecords, bmr, baselineActivityLevel: routine.activityLevel, weight: profile.weight }), [dailyRecords, bmr, routine.activityLevel, profile.weight]);
  const todayDailyPattern = useMemo(() => getDailyActivityAdjustments({ record: todayRecord, bmr, baselineActivityLevel: routine.activityLevel, weight: profile.weight }), [todayRecord, bmr, routine.activityLevel, profile.weight]);

  const avgIntake = useMemo(() => {
    const fallback = baseTdee + recentDailyPattern.withExercise;
    if (!meals.length) return fallback;
    const byDate = {};
    meals.forEach(meal => { byDate[meal.date] = (byDate[meal.date] || 0) + meal.calories; });
    const values = Object.entries(byDate).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 7).map(([, value]) => value);
    if (!values.length) return fallback;
    return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
  }, [meals, baseTdee, recentDailyPattern.withExercise]);

  const projectionBaseWithoutExercise = baseTdeeWithoutExercise + recentDailyPattern.withoutExercise;
  const projectionBaseTdee = baseTdee + recentDailyPattern.withExercise;
  const personalization = useMemo(() => computePersonalization({ weightLog, avgIntake, tdee: projectionBaseTdee, meals, dailyRecords }), [weightLog, avgIntake, projectionBaseTdee, meals, dailyRecords]);
  const projectedTdeeWithoutExercise = useMemo(() => applyPersonalizationAdjustment(projectionBaseWithoutExercise, personalization), [projectionBaseWithoutExercise, personalization]);
  const projectedTdee = useMemo(() => applyPersonalizationAdjustment(projectionBaseTdee, personalization), [projectionBaseTdee, personalization]);
  const todayTdeeWithoutExercise = useMemo(() => applyPersonalizationAdjustment(baseTdeeWithoutExercise + todayDailyPattern.withoutExercise, personalization), [baseTdeeWithoutExercise, todayDailyPattern.withoutExercise, personalization]);
  const todayTdee = useMemo(() => applyPersonalizationAdjustment(baseTdee + todayDailyPattern.withExercise, personalization), [baseTdee, todayDailyPattern.withExercise, personalization]);
  const todayBalance = todayIntake - todayTdee;
  const exerciseBonus = Math.max(0, todayTdee - todayTdeeWithoutExercise);
  const longTermProjection = useMemo(() => generateProjection(profile.weight, projectedTdee, avgIntake, 60), [profile.weight, projectedTdee, avgIntake]);
  const nextWeekWeight = longTermProjection[7]?.weight ?? profile.weight;
  const suggestions = useMemo(() => buildBehaviorSuggestions({ todayBalance, exerciseBonus, todayMeals, goal, profile, tdee: todayTdee, avgIntake }), [todayBalance, exerciseBonus, todayMeals, goal, profile, todayTdee, avgIntake]);

  const t = (key) => UI_TRANSLATIONS[language]?.[key] || key;

  return (
    <div style={{ fontFamily: 'system-ui, -apple-system, sans-serif', minHeight: '100vh', background: '#0a0b0d', color: '#e8e8e8', paddingBottom: 96, maxWidth: 480, margin: '0 auto' }}>
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; background: #0a0b0d; }
        input, select, textarea, button { font-family: inherit; }
        .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
        .card { background: linear-gradient(180deg, #16181c 0%, #111316 100%); border: 1px solid #24272c; border-radius: 16px; padding: 18px; margin-bottom: 14px; }
        .label { font-size: 11px; text-transform: uppercase; letter-spacing: 1.2px; color: #8a8f96; font-weight: 700; margin-bottom: 8px; }
        .input { width: 100%; background: #0d0f12; border: 1px solid #2a2d33; border-radius: 10px; padding: 12px; color: #fff; font-size: 14px; outline: none; }
        .input:focus { border-color: #c3ff36; }
        .btn { background: #c3ff36; color: #0a0b0d; border: none; border-radius: 10px; padding: 12px 14px; font-size: 14px; font-weight: 700; cursor: pointer; width: 100%; }
        .btn-ghost { background: transparent; color: #e8e8e8; border: 1px solid #2a2d33; }
        .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .row { display: flex; gap: 10px; }
        .tab-btn { background: none; border: none; color: #6b7078; padding: 10px 0; flex: 1; display: flex; flex-direction: column; align-items: center; gap: 4px; font-size: 10px; cursor: pointer; font-weight: 700; }
        .tab-btn.active { color: #c3ff36; }
        .accent { color: #c3ff36; }
      `}</style>

      <header style={{ padding: '20px 18px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <div style={{ fontSize: 11, color: '#6b7078', letterSpacing: 2, textTransform: 'uppercase', fontWeight: 700 }}>{t('appTitle')}</div>
          <div style={{ fontSize: 30, fontWeight: 800, lineHeight: 1.05, marginTop: 4 }}>{t('appSubtitle')}</div>
          <div style={{ fontSize: 12, color: '#8a8f96', marginTop: 8, maxWidth: 280, lineHeight: 1.5 }}>
            {t('appDesc')}
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <button onClick={() => setLanguage(language === 'ko' ? 'en' : 'ko')} style={{ background: '#1c1f24', border: '1px solid #2a2d33', borderRadius: 8, padding: '4px 8px', color: '#c3ff36', fontSize: 10, cursor: 'pointer', fontWeight: 700, marginBottom: 8 }}>
            {language === 'ko' ? 'KO / en' : 'EN / ko'}
          </button>
          <div className="mono" style={{ fontSize: 11, color: '#6b7078' }}>{todayDate.replace(/-/g, '.')}</div>
        </div>
      </header>

      <div style={{ padding: '0 14px' }}>
        {tab === 'home' && <HomeTab t={t} language={language} profile={profile} setProfile={setProfile} routine={routine} setRoutine={setRoutine} bmr={bmr} tdee={todayTdee} todayIntake={todayIntake} todayBalance={todayBalance} nextWeekWeight={nextWeekWeight} exerciseBonus={exerciseBonus} todayRecord={todayRecord} suggestions={suggestions} personalization={personalization} onNavigate={setTab} />}
        {tab === 'record' && <RecordTab t={t} language={language} todayDate={todayDate} tdee={projectedTdee} profile={profile} setProfile={setProfile} routine={routine} meals={meals} setMeals={setMeals} weightLog={weightLog} setWeightLog={setWeightLog} dailyRecords={dailyRecords} setDailyRecords={setDailyRecords} />}
        {tab === 'predict' && <PredictTab t={t} language={language} profile={profile} tdee={projectedTdee} tdeeWithoutExercise={projectedTdeeWithoutExercise} avgIntake={avgIntake} goal={goal} setGoal={setGoal} personalization={personalization} />}
        {tab === 'simulate' && <SimulateTab t={t} language={language} profile={profile} tdee={todayTdee} avgIntake={avgIntake} cheatItems={cheatItems} setCheatItems={setCheatItems} personalization={personalization} />}
        {tab === 'analysis' && <AnalysisTab t={t} language={language} weightLog={weightLog} meals={meals} dailyRecords={dailyRecords} tdee={projectedTdee} avgIntake={avgIntake} personalization={personalization} />}
      </div>

      <nav style={{ position: 'fixed', bottom: 0, left: 0, right: 0, maxWidth: 480, margin: '0 auto', background: 'rgba(10,11,13,0.95)', backdropFilter: 'blur(12px)', borderTop: '1px solid #24272c', display: 'flex', padding: '8px 4px 20px' }}>
        <TabButton icon={<User size={20} />} label={t('tabs').home} active={tab === 'home'} onClick={() => setTab('home')} />
        <TabButton icon={<UtensilsCrossed size={20} />} label={t('tabs').record} active={tab === 'record'} onClick={() => setTab('record')} />
        <TabButton icon={<TrendingDown size={20} />} label={t('tabs').predict} active={tab === 'predict'} onClick={() => setTab('predict')} />
        <TabButton icon={<Sparkles size={20} />} label={t('tabs').sim} active={tab === 'simulate'} onClick={() => setTab('simulate')} />
        <TabButton icon={<Activity size={20} />} label={t('tabs').analysis} active={tab === 'analysis'} onClick={() => setTab('analysis')} />
      </nav>
    </div>
  );
}

function TabButton({ icon, label, active, onClick }) {
  return <button className={`tab-btn ${active ? 'active' : ''}`} onClick={onClick}>{icon}<span>{label}</span></button>;
}

function HomeTab({ t, language, profile, setProfile, routine, setRoutine, bmr, tdee, todayIntake, todayBalance, nextWeekWeight, exerciseBonus, todayRecord, suggestions, personalization, onNavigate }) {
  const [showExercise, setShowExercise] = useState(false);
  const [newExercise, setNewExercise] = useState({ type: 'Fast Walk', duration: 30, frequency: 3 });

  const addExercise = () => {
    setRoutine(prev => ({ ...prev, exercises: [...prev.exercises, { ...newExercise, id: `${Date.now()}-${Math.random()}` }] }));
    setShowExercise(false);
  };

  return (
    <>
      <div className="card" style={{ background: 'linear-gradient(135deg, #1a3320 0%, #16181c 60%)', borderColor: '#2a5a30' }}>
        <div className="label">{t('todayStatus')}</div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
          <div className="mono" style={{ fontSize: 40, color: todayBalance > 0 ? '#ff8a65' : '#c3ff36' }}>{todayBalance > 0 ? '+' : ''}{todayBalance}</div>
          <div style={{ fontSize: 14, color: '#8a8f96' }}>{t('kcal')}</div>
        </div>
        <div style={{ fontSize: 12, color: '#a0a5ad', marginTop: 6 }}>{t('intake')} <span className="mono" style={{ color: '#fff' }}>{todayIntake}</span> / {t('burn')} <span className="mono" style={{ color: '#fff' }}>{tdee}</span></div>
        <div style={{ fontSize: 12, color: '#8a8f96', marginTop: 10, lineHeight: 1.6 }}>
          {t('weekForecast')} <span className="accent mono">{nextWeekWeight.toFixed(2)}kg</span> - {t('workoutDelta')} <span className="accent mono">+{exerciseBonus} {t('kcalDay')}</span>
        </div>
        <div className="row" style={{ marginTop: 12 }}>
          <button className="btn btn-ghost" onClick={() => onNavigate('record')}>{t('quickRecord')}</button>
          <button className="btn" onClick={() => onNavigate('simulate')}>{t('whatIfEat')}</button>
        </div>
      </div>

      <div className="grid2">
        <div className="card" style={{ margin: 0 }}>
          <div className="label">{t('bmrLabel')}</div>
          <div className="mono" style={{ fontSize: 26 }}>{bmr || '--'}</div>
          <div style={{ fontSize: 10, color: '#6b7078' }}>{t('kcalDay')}</div>
        </div>
        <div className="card" style={{ margin: 0 }}>
          <div className="label">{t('tdeeLabel')}</div>
          <div className="mono" style={{ fontSize: 26 }}>{tdee || '--'}</div>
          <div style={{ fontSize: 10, color: '#6b7078' }}>{t('todayBasis')}</div>
        </div>
      </div>

      <div style={{ height: 14 }} />

      <div className="card">
        <div className="label">{t('todaySuggestion')}</div>
        <div style={{ fontSize: 14, color: '#e8e8e8', lineHeight: 1.6 }}>{suggestions.primary}</div>
        {suggestions.secondary.map((message, index) => (
          <div key={index} style={{ fontSize: 12, color: '#a0a5ad', lineHeight: 1.7, marginTop: 8 }}>{index + 1}. {message}</div>
        ))}
        <div style={{ marginTop: 12, fontSize: 12, color: '#8a8f96' }}>{t('dailyNote')}: {todayRecord.bloating ? t('bloatingLogged') : todayRecord.alcohol ? t('alcoholLogged') : t('noSpecialFlag')}</div>
      </div>

      {personalization && (
        <div className="card">
          <div className="label">{t('yourPattern')}</div>
          <div style={{ display: 'grid', gap: 8, fontSize: 13 }}>
            <div>{t('baseBurnCorrection')}: <span className="accent mono">{personalization.adjustmentKcal > 0 ? `-${personalization.adjustmentKcal}` : `+${Math.abs(personalization.adjustmentKcal)}`}</span> {t('kcalDay')}</div>
            <div>{t('waterSensitivity')}: <span className="accent">{personalization.sodiumSensitivity}</span></div>
            <div>{t('recoverySpeed')}: <span className="accent">{personalization.recoverySpeed}</span></div>
            <div>{t('patternRead')}: <span className="accent">{personalization.metabolismLabel}</span></div>
          </div>
        </div>
      )}

      <div className="card">
        <div className="label">{t('profile')}</div>
        <div className="grid2" style={{ marginBottom: 10 }}>
          <div><div className="label">{t('gender')}</div><select className="input" value={profile.gender} onChange={event => setProfile({ ...profile, gender: event.target.value })}><option value="male">{t('male')}</option><option value="female">{t('female')}</option></select></div>
          <div><div className="label">{t('age')}</div><input className="input" type="number" value={profile.age} onChange={event => setProfile({ ...profile, age: Number(event.target.value) })} /></div>
        </div>
        <div className="grid2" style={{ marginBottom: 10 }}>
          <div><div className="label">{t('height')}</div><input className="input" type="number" value={profile.height} onChange={event => setProfile({ ...profile, height: Number(event.target.value) })} /></div>
          <div><div className="label">{t('weight')}</div><input className="input" type="number" step="0.1" value={profile.weight} onChange={event => setProfile({ ...profile, weight: Number(event.target.value) })} /></div>
        </div>
        <div className="grid2">
          <div><div className="label">{t('bodyFat')}</div><input className="input" type="number" step="0.1" value={profile.bodyFat} onChange={event => setProfile({ ...profile, bodyFat: Number(event.target.value) })} /></div>
          <div><div className="label">{t('muscleMass')}</div><input className="input" type="number" step="0.1" value={profile.muscleMass} onChange={event => setProfile({ ...profile, muscleMass: Number(event.target.value) })} /></div>
        </div>
      </div>

      <div className="card">
        <div className="label">{t('routine')}</div>
        <select className="input" value={routine.activityLevel} onChange={event => setRoutine({ ...routine, activityLevel: event.target.value })} style={{ marginBottom: 14 }}>
          {Object.entries(ACTIVITY_MULTIPLIERS).map(([key, value]) => <option key={key} value={key}>{value.label[language] || value.label.en} (x{value.value})</option>)}
        </select>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <div className="label" style={{ margin: 0 }}>{t('regularExercise')}</div>
          <button className="btn" style={{ width: 'auto', padding: '6px 12px', fontSize: 12 }} onClick={() => setShowExercise(!showExercise)}><Plus size={14} style={{ verticalAlign: 'middle' }} /> {t('add')}</button>
        </div>
        {showExercise && (
          <div style={{ background: '#0d0f12', borderRadius: 10, padding: 12, marginBottom: 10 }}>
            <select className="input" value={newExercise.type} onChange={event => setNewExercise({ ...newExercise, type: event.target.value })} style={{ marginBottom: 8 }}>
              {Object.entries(EXERCISE_MET).map(([name, data]) => <option key={name} value={name}>{language === 'ko' && data.ko ? data.ko : name}</option>)}
            </select>
            <div className="grid2" style={{ marginBottom: 8 }}>
              <input className="input" type="number" value={newExercise.duration} onChange={event => setNewExercise({ ...newExercise, duration: Number(event.target.value) })} placeholder={t('minSession')} />
              <input className="input" type="number" value={newExercise.frequency} onChange={event => setNewExercise({ ...newExercise, frequency: Number(event.target.value) })} placeholder={t('timesWeek')} />
            </div>
            <button className="btn" onClick={addExercise}>{t('saveExercise')}</button>
          </div>
        )}
        {routine.exercises.map(exercise => (
          <div key={exercise.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderTop: '1px solid #1c1f24' }}>
            <div><div style={{ fontSize: 14 }}>{language === 'ko' && EXERCISE_MET[exercise.type]?.ko ? EXERCISE_MET[exercise.type].ko : exercise.type}</div><div style={{ fontSize: 11, color: '#6b7078' }}>{exercise.duration} {t('min')} x {exercise.frequency}/{t('week')}</div></div>
            <button onClick={() => setRoutine(prev => ({ ...prev, exercises: prev.exercises.filter(item => item.id !== exercise.id) }))} style={{ background: 'none', border: 'none', color: '#6b7078', cursor: 'pointer' }}><Trash2 size={16} /></button>
          </div>
        ))}
      </div>
    </>
  );
}

function RecordTab({ t, language, todayDate, tdee, profile, setProfile, routine, meals, setMeals, weightLog, setWeightLog, dailyRecords, setDailyRecords }) {
  const [activeDate, setActiveDate] = useState(todayDate);
  const [mealMode, setMealMode] = useState('quick');
  const [newMeal, setNewMeal] = useState({ name: '', quantity: 1, calories: '', useEstimate: true, mealType: 'dinner', time: '' });
  const [freeText, setFreeText] = useState('');
  const [weightInput, setWeightInput] = useState({ date: todayDate, weight: profile.weight });
  const [dailyInput, setDailyInput] = useState(getDefaultDailyRecord(todayDate, routine.activityLevel));

  useEffect(() => {
    const currentDaily = dailyRecords.find(record => record.date === activeDate);
    const currentWeight = weightLog.find(log => log.date === activeDate);
    setDailyInput(currentDaily || getDefaultDailyRecord(activeDate, routine.activityLevel));
    setWeightInput({ date: activeDate, weight: currentWeight?.weight ?? (activeDate === todayDate ? profile.weight : '') });
  }, [activeDate, dailyRecords, weightLog, profile.weight, routine.activityLevel, todayDate]);

  const suggestions = searchFoodItems(newMeal.name, 8);
  const recentMeals = Array.from(new Set([...meals].reverse().map(meal => meal.name))).slice(0, 8);
  const mealsForDay = meals.filter(meal => meal.date === activeDate);
  const dayIntake = mealsForDay.reduce((sum, meal) => sum + meal.calories, 0);
  const dayBalance = dayIntake - tdee;

  const addMeal = () => {
    if (!newMeal.name.trim()) return;
    const calories = newMeal.useEstimate || !newMeal.calories ? undefined : Number(newMeal.calories);
    setMeals(prev => [...prev, buildMealEntry({ date: activeDate, name: newMeal.name, quantity: newMeal.quantity, mealType: newMeal.mealType, time: newMeal.time, calories, inputType: mealMode === 'detail' ? 'detail' : 'quick' })]);
    setNewMeal(prev => ({ ...prev, name: '', quantity: 1, calories: '', useEstimate: true, time: '' }));
  };

  const addSentenceMeals = () => {
    if (!freeText.trim()) return;
    const parsed = parseFreeTextMeals(freeText, activeDate, newMeal.mealType);
    if (!parsed.length) return;
    setMeals(prev => [...prev, ...parsed]);
    setFreeText('');
  };

  const saveWeightLog = () => {
    if (!weightInput.weight) return;
    const weight = Number(weightInput.weight);
    const exists = weightLog.find(log => log.date === activeDate);
    const next = exists ? weightLog.map(log => (log.date === activeDate ? { ...log, weight } : log)) : [...weightLog, { date: activeDate, weight }];
    setWeightLog(next.sort((a, b) => a.date.localeCompare(b.date)));
    if (activeDate === todayDate) setProfile({ ...profile, weight });
  };

  const saveDailyRecord = () => {
    const payload = { ...dailyInput, date: activeDate };
    const exists = dailyRecords.find(record => record.date === activeDate);
    const next = exists ? dailyRecords.map(record => (record.date === activeDate ? payload : record)) : [...dailyRecords, payload];
    setDailyRecords(next.sort((a, b) => a.date.localeCompare(b.date)));
  };

  const copyYesterday = () => {
    const yesterday = shiftDateString(activeDate, -1);
    const copied = meals.filter(meal => meal.date === yesterday).map(meal => ({ ...meal, id: `${Date.now()}-${Math.random()}`, date: activeDate }));
    if (copied.length) setMeals(prev => [...prev, ...copied]);
  };

  return (
    <>
      <div className="card">
        <div style={{ fontSize: 22, fontWeight: 800, marginBottom: 12 }}>{t('lightLogging')}</div>
        <div className="grid2" style={{ marginBottom: 10 }}>
          <div><div className="label">{t('date')}</div><input className="input" type="date" value={activeDate} onChange={event => setActiveDate(event.target.value)} /></div>
          <div><div className="label">{t('balance')}</div><div className="input" style={{ display: 'flex', alignItems: 'center' }}><span className="mono" style={{ color: dayBalance > 0 ? '#ff8a65' : '#c3ff36' }}>{dayBalance > 0 ? '+' : ''}{dayBalance} {t('kcal')}</span></div></div>
        </div>
        <div className="row">
          <button className="btn btn-ghost" onClick={copyYesterday}>{t('copyYesterday')}</button>
          <button className="btn" onClick={saveDailyRecord}>{t('saveDailyRecord')}</button>
        </div>
      </div>

      <div className="card">
        <div className="label">{t('dailyContext')}</div>
        <div className="grid2" style={{ marginBottom: 10 }}>
          <div><div className="label">{t('weight')}</div><input className="input" type="number" step="0.1" value={weightInput.weight} onChange={event => setWeightInput({ ...weightInput, weight: event.target.value })} /></div>
          <div><div className="label">{t('steps')}</div><input className="input" type="number" value={dailyInput.steps} onChange={event => setDailyInput({ ...dailyInput, steps: event.target.value })} /></div>
        </div>
        <div className="grid2" style={{ marginBottom: 10 }}>
          <div><div className="label">{t('sleepHours')}</div><input className="input" type="number" step="0.5" value={dailyInput.sleepHours} onChange={event => setDailyInput({ ...dailyInput, sleepHours: event.target.value })} /></div>
          <div><div className="label">{t('activity')}</div><select className="input" value={dailyInput.activityLevel} onChange={event => setDailyInput({ ...dailyInput, activityLevel: event.target.value })}>{Object.entries(ACTIVITY_MULTIPLIERS).map(([key, value]) => <option key={key} value={key}>{value.label[language] || value.label.en}</option>)}</select></div>
        </div>
        <div className="grid2" style={{ marginBottom: 10 }}>
          <div><div className="label">{t('exerciseType')}</div><input className="input" value={dailyInput.exerciseType} onChange={event => setDailyInput({ ...dailyInput, exerciseType: event.target.value })} placeholder="Fast Walk" /></div>
          <div><div className="label">{t('exerciseMin')}</div><input className="input" type="number" value={dailyInput.exerciseMinutes} onChange={event => setDailyInput({ ...dailyInput, exerciseMinutes: event.target.value })} /></div>
        </div>
        <div className="grid2" style={{ marginBottom: 10 }}>
          <div><div className="label">{t('intensity')}</div><select className="input" value={dailyInput.exerciseIntensity} onChange={event => setDailyInput({ ...dailyInput, exerciseIntensity: event.target.value })}><option value="light">{t('intensityLabels').light}</option><option value="medium">{t('intensityLabels').medium}</option><option value="high">{t('intensityLabels').high}</option></select></div>
          <div><div className="label">{t('weighInTime')}</div><input className="input" type="time" value={profile.weighInTime} onChange={event => setProfile({ ...profile, weighInTime: event.target.value })} /></div>
        </div>
        <div className="grid2" style={{ marginBottom: 10 }}>
          <button className="btn" style={{ background: dailyInput.alcohol ? '#ffb84d' : '#0d0f12', color: dailyInput.alcohol ? '#0a0b0d' : '#e8e8e8', border: dailyInput.alcohol ? 'none' : '1px solid #2a2d33' }} onClick={() => setDailyInput({ ...dailyInput, alcohol: !dailyInput.alcohol })}>{t('alcohol')} {dailyInput.alcohol ? t('yes') : t('no')}</button>
          <button className="btn" style={{ background: dailyInput.bloating ? '#ff8a65' : '#0d0f12', color: dailyInput.bloating ? '#0a0b0d' : '#e8e8e8', border: dailyInput.bloating ? 'none' : '1px solid #2a2d33' }} onClick={() => setDailyInput({ ...dailyInput, bloating: !dailyInput.bloating })}>{t('bloating')} {dailyInput.bloating ? t('yes') : t('no')}</button>
        </div>
        <textarea className="input" rows={3} value={dailyInput.notes} onChange={event => setDailyInput({ ...dailyInput, notes: event.target.value })} placeholder={t('notesPlaceholder')} style={{ marginBottom: 10 }} />
        <button className="btn btn-ghost" onClick={saveWeightLog}><Save size={14} style={{ verticalAlign: 'middle' }} /> {t('saveWeight')}</button>
      </div>

      <div className="card">
        <div style={{ fontSize: 22, fontWeight: 800, marginBottom: 12 }}>{t('mealInput')}</div>
        <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
          {['quick', 'detail', 'sentence'].map(mode => (
            <button key={mode} className="btn" onClick={() => setMealMode(mode)} style={{ background: mealMode === mode ? '#c3ff36' : 'transparent', color: mealMode === mode ? '#0a0b0d' : '#e8e8e8', border: mealMode === mode ? 'none' : '1px solid #2a2d33' }}>{mode}</button>
          ))}
        </div>
        <div className="grid2" style={{ marginBottom: 10 }}>
          <div><div className="label">{t('mealType')}</div><select className="input" value={newMeal.mealType} onChange={event => setNewMeal({ ...newMeal, mealType: event.target.value })}>{Object.entries(MEAL_TYPE_LABELS).filter(([key]) => key !== 'other').map(([key, value]) => <option key={key} value={key}>{value[language] || value.en}</option>)}</select></div>
          <div><div className="label">{t('time')}</div><input className="input" type="time" value={newMeal.time} onChange={event => setNewMeal({ ...newMeal, time: event.target.value })} /></div>
        </div>

        {mealMode !== 'sentence' && (
          <>
            <input className="input" placeholder={t('typeFoodPlace')} value={newMeal.name} onChange={event => setNewMeal({ ...newMeal, name: event.target.value })} style={{ marginBottom: 10 }} />
            {suggestions.length > 0 && (
              <div style={{ background: '#0d0f12', borderRadius: 10, padding: 6, marginBottom: 10 }}>
                {suggestions.map(item => <div key={item.nameEn} style={{ padding: '8px 10px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', fontSize: 13 }} onClick={() => setNewMeal({ ...newMeal, name: item.nameEn })}><span>{language === 'ko' ? item.nameKo : item.nameEn} <span style={{ color: '#6b7078', fontSize: 11 }}>{FOOD_CATEGORY_LABELS[item.category]?.[language] || FOOD_CATEGORY_LABELS[item.category]?.en}</span></span><span className="mono" style={{ color: '#c3ff36', fontSize: 11 }}>{item.calories} {t('kcal')}</span></div>)}
              </div>
            )}
            <div className="grid2" style={{ marginBottom: 10 }}>
              <div><div className="label">{t('qty')}</div><input className="input" type="number" step="0.5" value={newMeal.quantity} onChange={event => setNewMeal({ ...newMeal, quantity: Number(event.target.value) })} /></div>
              <div><div className="label">{t('caloriesOpt')}</div><input className="input" type="number" value={newMeal.calories} onChange={event => setNewMeal({ ...newMeal, calories: event.target.value, useEstimate: false })} /></div>
            </div>
            <div style={{ fontSize: 11, color: '#8a8f96', marginBottom: 10 }}>{t('estimatedCalories')} <span className="mono accent">{estimateCalories(newMeal.name, newMeal.quantity || 1)}</span></div>
            <button className="btn" onClick={addMeal}><Plus size={14} style={{ verticalAlign: 'middle' }} /> {t('addMeal')}</button>
          </>
        )}

        {mealMode === 'sentence' && (
          <>
            <textarea className="input" rows={4} value={freeText} onChange={event => setFreeText(event.target.value)} placeholder={t('exampleSentence')} style={{ marginBottom: 10 }} />
            <button className="btn" onClick={addSentenceMeals}>{t('parseSentence')}</button>
          </>
        )}

        <div style={{ height: 14 }} />
        <div className="label">{t('recentReuse')}</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {recentMeals.map(name => <button key={name} className="btn btn-ghost" style={{ width: 'auto', padding: '8px 10px', fontSize: 12 }} onClick={() => setNewMeal({ ...newMeal, name })}>{language === 'ko' ? (FOOD_ITEMS.find(i=>i.nameEn===name)?.nameKo || name) : name}</button>)}
        </div>
      </div>

      <div className="card">
        <div className="label">{activeDate === todayDate ? t('now') : activeDate}</div>
        {!mealsForDay.length && <div style={{ fontSize: 13, color: '#8a8f96' }}>{t('noMealsYet')}</div>}
        {mealsForDay.map(meal => (
          <div key={meal.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderTop: '1px solid #1c1f24' }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14 }}>{language === 'ko' ? (FOOD_ITEMS.find(i=>i.nameEn===meal.name)?.nameKo || meal.name) : meal.name} {meal.quantity !== 1 && <span style={{ color: '#6b7078' }}>x {meal.quantity}</span>}</div>
              <div style={{ fontSize: 11, color: '#6b7078', lineHeight: 1.6 }}>{MEAL_TYPE_LABELS[meal.mealType]?.[language] || MEAL_TYPE_LABELS[meal.mealType]?.en || 'Other'} {meal.time ? `- ${meal.time}` : ''} - {FOOD_CATEGORY_LABELS[meal.category]?.[language] || FOOD_CATEGORY_LABELS[meal.category]?.en} / {meal.subcategory} - <span className="mono">{meal.calories}</span> {t('kcal')}</div>
            </div>
            <button onClick={() => setMeals(prev => prev.filter(item => item.id !== meal.id))} style={{ background: 'none', border: 'none', color: '#6b7078', cursor: 'pointer' }}><Trash2 size={14} /></button>
          </div>
        ))}
      </div>
    </>
  );
}

function PredictTab({ t, language, profile, tdee, tdeeWithoutExercise, avgIntake, goal, setGoal, personalization }) {
  const extraExerciseBurn = getExerciseCalories('Fast Walk', 30, profile.weight);
  const boostedTdee = tdee + extraExerciseBurn;
  const projectionWithoutExercise = useMemo(() => generateProjection(profile.weight, tdeeWithoutExercise, avgIntake, 60), [profile.weight, tdeeWithoutExercise, avgIntake]);
  const projectionCurrent = useMemo(() => generateProjection(profile.weight, tdee, avgIntake, 60), [profile.weight, tdee, avgIntake]);
  const projectionBoosted = useMemo(() => generateProjection(profile.weight, boostedTdee, avgIntake, 60), [profile.weight, boostedTdee, avgIntake]);
  const comparisonProjection = projectionCurrent.map((point, index) => ({ day: point.day, withoutExercise: projectionWithoutExercise[index]?.weight ?? point.weight, currentRoutine: point.weight, addWorkout: projectionBoosted[index]?.weight ?? point.weight }));
  const keyPoints = [7, 30, 60].map(day => ({ day, withoutExercise: comparisonProjection[day]?.withoutExercise ?? profile.weight, currentRoutine: comparisonProjection[day]?.currentRoutine ?? profile.weight, addWorkout: comparisonProjection[day]?.addWorkout ?? profile.weight }));

  const lossNeeded = profile.weight - goal.targetWeight;
  const totalDeficit = lossNeeded * KCAL_PER_KG;
  const dailyDeficit = goal.targetDays > 0 ? Math.round(totalDeficit / goal.targetDays) : 0;
  const targetIntake = Math.round(tdee - dailyDeficit);
  const cutNeeded = avgIntake - targetIntake;
  const planType = getPlanType(dailyDeficit);

  return (
    <>
      <div className="card" style={{ background: 'linear-gradient(135deg, #1c3020 0%, #16181c 60%)', borderColor: '#35573c' }}>
        <div className="label">{t('longTermPrediction')}</div>
        <div style={{ fontSize: 13, color: '#e8e8e8', lineHeight: 1.6 }}>
          {t('modelStartsAverage')}
          {personalization && <> {t('currentRead')}: <span className="accent">{personalization.metabolismLabel}</span>.</>}
        </div>
        <div style={{ fontSize: 11, color: '#8a8f96', marginTop: 8 }}>{t('noWorkout')} {tdeeWithoutExercise} {t('kcal')} - {t('currentRoutine')} {tdee} {t('kcal')} - {t('addWorkout')} {boostedTdee} {t('kcal')}</div>
      </div>

      <div className="card">
        <div className="label">{t('workoutComparison')}</div>
        <div style={{ height: 250 }}>
          <ResponsiveContainer>
            <LineChart data={comparisonProjection} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid stroke="#24272c" strokeDasharray="3 3" />
              <XAxis dataKey="day" stroke="#6b7078" fontSize={10} tickFormatter={value => (value === 0 ? t('start') : `${value}d`)} />
              <YAxis stroke="#6b7078" fontSize={10} domain={['auto', 'auto']} />
              <Tooltip contentStyle={{ background: '#16181c', border: '1px solid #2a2d33', borderRadius: 8, fontSize: 12 }} labelFormatter={value => `${value}d`} formatter={(value, name) => [`${value} kg`, name]} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Line name={t('noWorkout')} dataKey="withoutExercise" stroke="#6b7078" strokeWidth={2} strokeDasharray="5 5" dot={false} />
              <Line name={t('currentRoutine')} dataKey="currentRoutine" stroke="#c3ff36" strokeWidth={2.5} dot={false} />
              <Line name={t('addWorkout')} dataKey="addWorkout" stroke="#56c5ff" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <div className="label">{t('keyCheckpoints')}</div>
        {keyPoints.map((point, index) => (
          <div key={point.day} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '12px 0', borderTop: index > 0 ? '1px solid #1c1f24' : 'none' }}>
            <div><div style={{ fontSize: 14, fontWeight: 700 }}>{point.day === 7 ? t('oneWeek') : point.day === 30 ? t('oneMonth') : t('twoMonths')}</div><div style={{ fontSize: 10, color: '#6b7078' }}>{point.day}d</div></div>
            <div style={{ textAlign: 'right', fontSize: 11 }}>
              <div style={{ color: '#8a8f96' }}>{t('noWorkout')} <span className="mono">{point.withoutExercise.toFixed(2)}kg</span></div>
              <div style={{ color: '#c3ff36' }}>{t('current')} <span className="mono">{point.currentRoutine.toFixed(2)}kg</span></div>
              <div style={{ color: '#56c5ff' }}>{t('add')} <span className="mono">{point.addWorkout.toFixed(2)}kg</span></div>
            </div>
          </div>
        ))}
      </div>

      <div className="card" style={{ background: 'linear-gradient(135deg, #1a2d33 0%, #16181c 60%)', borderColor: '#2a4a5a' }}>
        <div style={{ fontSize: 22, fontWeight: 800, marginBottom: 12 }}>{t('goalPlan')}</div>
        <div className="grid2" style={{ marginBottom: 10 }}>
          <div><div className="label">{t('targetWeight')}</div><input className="input" type="number" step="0.5" value={goal.targetWeight} onChange={event => setGoal({ ...goal, targetWeight: Number(event.target.value) })} /></div>
          <div><div className="label">{t('targetDays')}</div><input className="input" type="number" value={goal.targetDays} onChange={event => setGoal({ ...goal, targetDays: Number(event.target.value) })} /></div>
        </div>
        <div style={{ fontSize: 12, color: '#a0a5ad', lineHeight: 1.7 }}>
          {t('current')} {profile.weight}kg {t('toTarget')} <span className="mono accent">{goal.targetWeight}kg</span> - {t('dailyAdj')} <span className="mono accent">{dailyDeficit > 0 ? `-${dailyDeficit}` : dailyDeficit}</span> {t('kcal')}
        </div>
        <div style={{ fontSize: 12, color: '#a0a5ad', lineHeight: 1.7, marginTop: 8 }}>
          {t('currentAvgIntake')} {avgIntake} {t('kcal')} - {t('targetIntake')} {targetIntake} {t('kcal')} - {t('suggestedPlan')} {planType}
        </div>
        {cutNeeded > 0 && <div style={{ fontSize: 12, color: '#e8e8e8', lineHeight: 1.7, marginTop: 8 }}>{t('about')} <span className="mono accent">{cutNeeded}</span>{t('cutNeededMsg')}</div>}
      </div>
    </>
  );
}

function SimulateTab({ t, language, profile, tdee, avgIntake, cheatItems, setCheatItems, personalization }) {
  const [cheatInput, setCheatInput] = useState({ name: '', quantity: 1, calories: '' });
  const cheatSuggestions = searchFoodItems(cheatInput.name, 6);

  const addCheat = () => {
    if (!cheatInput.name.trim()) return;
    const details = getFoodDetails(cheatInput.name, 'lateNight');
    const calories = cheatInput.calories ? Number(cheatInput.calories) : estimateCalories(cheatInput.name, cheatInput.quantity);
    setCheatItems(prev => [...prev, { id: `${Date.now()}-${Math.random()}`, name: cheatInput.name, quantity: cheatInput.quantity, calories, category: details.category, subcategory: details.subcategory, sodiumTag: details.sodiumTag, reactionTags: details.reactionTags }]);
    setCheatInput({ name: '', quantity: 1, calories: '' });
  };

  const totalCheatCalories = cheatItems.reduce((sum, item) => sum + item.calories, 0);
  const cheatSurplus = Math.max(0, totalCheatCalories - tdee);
  const cheatFatGain = parseFloat((cheatSurplus / KCAL_PER_KG).toFixed(2));
  const standardRecovery = useMemo(() => (cheatItems.length ? simulateCheat(profile.weight, tdee, cheatItems, avgIntake, personalization) : null), [cheatItems, profile.weight, tdee, avgIntake, personalization]);
  const recoveryBoost = getExerciseCalories('Fast Walk', 40, profile.weight);
  const adjustedRecovery = useMemo(() => (cheatItems.length ? simulateCheat(profile.weight, tdee + recoveryBoost, cheatItems, Math.max(avgIntake - 250, 1200), personalization) : null), [cheatItems, profile.weight, tdee, avgIntake, recoveryBoost, personalization]);
  const recoveryComparison = standardRecovery && adjustedRecovery ? parseFloat((standardRecovery.data.find(point => point.key === 'day3').weight - adjustedRecovery.data.find(point => point.key === 'day3').weight).toFixed(2)) : 0;

  return (
    <>
      <div className="card" style={{ background: 'linear-gradient(135deg, #332714 0%, #16181c 60%)', borderColor: '#7a5821' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
          <AlertCircle size={16} color="#ffb84d" />
          <div style={{ fontSize: 20, fontWeight: 800 }}>{t('eventSimulator')}</div>
        </div>
        <div style={{ fontSize: 12, color: '#e6d3ac', lineHeight: 1.6 }}>{t('eventSimDesc')}</div>
      </div>

      <div className="card">
        <input className="input" placeholder={t('typeFoodDrink')} value={cheatInput.name} onChange={event => setCheatInput({ ...cheatInput, name: event.target.value })} style={{ marginBottom: 10 }} />
        {cheatSuggestions.length > 0 && (
          <div style={{ background: '#0d0f12', borderRadius: 10, padding: 6, marginBottom: 10 }}>
            {cheatSuggestions.map(item => <div key={item.nameEn} style={{ padding: '8px 10px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', fontSize: 13 }} onClick={() => setCheatInput({ ...cheatInput, name: item.nameEn, calories: '' })}><span>{language === 'ko' ? item.nameKo : item.nameEn} <span style={{ color: '#6b7078', fontSize: 11 }}>{FOOD_CATEGORY_LABELS[item.category]?.[language] || FOOD_CATEGORY_LABELS[item.category]?.en}</span></span><span className="mono" style={{ color: '#ffb84d', fontSize: 11 }}>{item.calories} {t('kcal')}</span></div>)}
          </div>
        )}
        <div className="grid2" style={{ marginBottom: 10 }}>
          <input className="input" type="number" step="0.5" value={cheatInput.quantity} onChange={event => setCheatInput({ ...cheatInput, quantity: Number(event.target.value) })} placeholder={t('qtyPlace')} />
          <input className="input" type="number" value={cheatInput.calories} onChange={event => setCheatInput({ ...cheatInput, calories: event.target.value })} placeholder={t('manualCalPlace')} />
        </div>
        <button className="btn" onClick={addCheat} style={{ background: '#ffb84d', color: '#0a0b0d' }}><Plus size={14} style={{ verticalAlign: 'middle' }} /> {t('addItem')}</button>
      </div>

      {!!cheatItems.length && (
        <div className="card">
          <div className="label">{t('eventList')}</div>
          {cheatItems.map(item => (
            <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderTop: '1px solid #1c1f24' }}>
              <div><div style={{ fontSize: 14 }}>{language === 'ko' ? (FOOD_ITEMS.find(i=>i.nameEn===item.name)?.nameKo || item.name) : item.name} {item.quantity !== 1 && <span style={{ color: '#6b7078' }}>x {item.quantity}</span>}</div><div className="mono" style={{ fontSize: 11, color: '#6b7078' }}>{item.calories} {t('kcal')}</div></div>
              <button onClick={() => setCheatItems(prev => prev.filter(entry => entry.id !== item.id))} style={{ background: 'none', border: 'none', color: '#6b7078', cursor: 'pointer' }}><Trash2 size={14} /></button>
            </div>
          ))}
          <div style={{ height: 14 }} />
          <div style={{ display: 'grid', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#8a8f96', fontSize: 13 }}>{t('totalIntake')}</span><span className="mono" style={{ fontSize: 18, color: '#ffb84d' }}>{totalCheatCalories} {t('kcal')}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}><span style={{ color: '#8a8f96' }}>{t('surplusTdee')}</span><span className="mono" style={{ color: cheatSurplus > 0 ? '#ff8a65' : '#c3ff36' }}>{cheatSurplus} {t('kcal')}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}><span style={{ color: '#8a8f96' }}>{t('maxFatGain')}</span><span className="mono" style={{ color: '#ff8a65' }}>{cheatFatGain.toFixed(2)} kg</span></div>
            {standardRecovery?.dominantFactors?.length > 0 && <div style={{ fontSize: 12, color: '#a0a5ad', lineHeight: 1.6 }}>{t('biggerDrivers')}{standardRecovery.dominantFactors.map(f => {
              const maps = { sodium: '나트륨', carbs: '탄수화물', alcohol: '알코올', 'late-night timing': '야식 시기', 'soup/liquid volume': '국물/수분량' };
              return language === 'ko' ? (maps[f] || f) : f;
            }).join(', ')}</div>}
          </div>
        </div>
      )}

      {standardRecovery && (
      {standardRecovery && (
        <>
          <div className="card">
            <div className="label">{t('recoveryCurve')}</div>
            <div style={{ fontSize: 11, color: '#8a8f96', marginBottom: 10 }}>{t('waterEstimate')} <span className="mono accent">{standardRecovery.waterWeight.toFixed(2)}kg</span> - {t('fatEstimate')} <span className="mono" style={{ color: '#ff8a65' }}>{standardRecovery.fatGain.toFixed(2)}kg</span></div>
            <div style={{ height: 220 }}>
              <ResponsiveContainer>
                <LineChart data={standardRecovery.data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid stroke="#24272c" strokeDasharray="3 3" />
                  <XAxis dataKey="day" stroke="#6b7078" fontSize={10} />
                  <YAxis stroke="#6b7078" fontSize={10} domain={['auto', 'auto']} />
                  <Tooltip contentStyle={{ background: '#16181c', border: '1px solid #2a2d33', borderRadius: 8, fontSize: 12 }} formatter={value => [`${value} kg`, t('forecast')]} />
                  <ReferenceLine y={profile.weight} stroke="#6b7078" strokeDasharray="3 3" label={{ value: t('now'), fill: '#6b7078', fontSize: 10 }} />
                  <Line dataKey="weight" stroke="#ffb84d" strokeWidth={2.5} dot={{ r: 4, fill: '#ffb84d' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card">
            <div className="label">{t('baseVsAdj')}</div>
            <div style={{ fontSize: 12, color: '#a0a5ad', lineHeight: 1.6, marginBottom: 12 }}>{t('baseVsAdjDesc')}</div>
            <div className="grid2">
              <div style={{ background: '#0d0f12', borderRadius: 12, padding: 12 }}><div className="label">{t('base')}</div><div className="mono" style={{ fontSize: 22 }}>{standardRecovery.data.find(point => point.key === 'day3').weight.toFixed(2)}kg</div><div style={{ fontSize: 11, color: '#6b7078' }}>{t('day3')}</div></div>
              <div style={{ background: '#0d0f12', borderRadius: 12, padding: 12 }}><div className="label">{t('adjusted')}</div><div className="mono" style={{ fontSize: 22, color: '#56c5ff' }}>{adjustedRecovery.data.find(point => point.key === 'day3').weight.toFixed(2)}kg</div><div style={{ fontSize: 11, color: '#6b7078' }}>{t('day3')}</div></div>
            </div>
            <div style={{ marginTop: 12, fontSize: 12, color: '#e8e8e8', lineHeight: 1.6 }}>{t('smallAdjMsg1')}<span className="accent mono">{recoveryComparison.toFixed(2)}kg</span>{t('smallAdjMsg2')}</div>
          </div>
        </>
      )}
    </>
  );
}

function AnalysisTab({ t, language, weightLog, meals, dailyRecords, tdee, avgIntake, personalization }) {
  const compareData = useMemo(() => {
    if (weightLog.length < 2) return null;
    const sorted = [...weightLog].sort((a, b) => a.date.localeCompare(b.date));
    const start = sorted[0];
    const startDate = parseLocalDate(start.date);
    return sorted.map(log => {
      const days = Math.round((parseLocalDate(log.date) - startDate) / (1000 * 60 * 60 * 24));
      const expected = projectWeight(start.weight, avgIntake - tdee, days);
      return { date: log.date.slice(5), actual: parseFloat(log.weight.toFixed(2)), expected: parseFloat(expected.toFixed(2)), diff: parseFloat((log.weight - expected).toFixed(2)) };
    });
  }, [weightLog, avgIntake, tdee]);

  const errorAnalysis = useMemo(() => {
    if (!compareData?.length) return null;
    const last = compareData[compareData.length - 1];
    if (Math.abs(last.diff) < 0.3) return { summary: language === 'ko' ? '예상치와 실제 체중이 꽤 비슷하게 흘러가고 있어요.' : 'Expected and actual are relatively close.', reasons: language === 'ko' ? ['섭취량과 소모량 가정이 현재 몸에 잘 맞습니다.'] : ['Current intake and burn assumptions look reasonably aligned.'] };
    if (last.diff > 0) return { summary: language === 'ko' ? '실제 체중이 예상보다 조금 더 높게 나오고 있어요.' : 'Actual weight is running a bit higher than forecast.', reasons: language === 'ko' ? ['식사량이 다소 적게 기록되었을 수 있어요.', '수분 정체나 측정 시간이 영향을 주었을 수 있어요.', '실제 활동량이 가정보다 낮을 수 있어요.'] : ['Food intake may be undercounted.', 'Water retention or measurement timing may be involved.', 'Real activity may be lower than assumed.'] };
    return { summary: language === 'ko' ? '실제 체중이 예상보다 빠르게 줄고 있어요.' : 'Actual weight is moving faster than forecast.', reasons: language === 'ko' ? ['실제 활동량이 가정보다 높을 수 있어요.', '식사 칼로리가 다소 높게 기록되었을 수 있어요.', '단기 수분 감소가 트렌드와 겹쳤을 수 있어요.'] : ['Real activity may be higher than assumed.', 'Meal calories may be logged conservatively.', 'Short-term water loss may be overlapping the trend.'] };
  }, [compareData, language]);

  const mealPattern = useMemo(() => {
    if (!meals.length) return null;
    return {
      deliveryCount: meals.filter(meal => meal.category === 'delivery').length,
      dineoutCount: meals.filter(meal => meal.category === 'dineout').length,
      alcoholTaggedCount: meals.filter(meal => meal.reactionTags.includes('alcohol')).length,
    };
  }, [meals]);

  const eventPattern = useMemo(() => {
    if (!dailyRecords.length) return null;
    return {
      bloatingDays: dailyRecords.filter(record => record.bloating).length,
      alcoholDays: dailyRecords.filter(record => record.alcohol).length,
      lowSleepDays: dailyRecords.filter(record => Number(record.sleepHours) > 0 && Number(record.sleepHours) < 6).length,
    };
  }, [dailyRecords]);

  const recoveryEvents = useMemo(() => {
    if (!dailyRecords.length || !weightLog.length) return [];
    const weightByDate = Object.fromEntries(weightLog.map(log => [log.date, log.weight]));
    return [...dailyRecords]
      .filter(record => record.alcohol || record.bloating)
      .sort((a, b) => b.date.localeCompare(a.date))
      .map(record => {
        const startWeight = weightByDate[record.date];
        const actualNext = weightByDate[shiftDateString(record.date, 1)];
        const actualDay3 = weightByDate[shiftDateString(record.date, 3)];
        if (startWeight == null || actualNext == null) return null;
        const eventMeals = meals.filter(meal => meal.date === record.date);
        const fallbackMeals = eventMeals.length ? eventMeals : [{ name: record.alcohol ? 'alcohol event' : 'bloat event', calories: Math.max(avgIntake, tdee), sodiumTag: record.bloating ? 'high' : 'medium', reactionTags: [...(record.alcohol ? ['alcohol'] : []), ...(record.bloating ? ['soup', 'heavyMeal'] : [])] }];
        const predicted = simulateCheat(startWeight, tdee, fallbackMeals, avgIntake, personalization);
        return { date: record.date, label: `${record.date.slice(5).replace('-', '/')} ${record.alcohol ? (language === 'ko' ? '음주' : 'alcohol') : (language === 'ko' ? '붓기' : 'bloat')} ${language === 'ko' ? '이벤트' : 'event'}`, predictedNext: predicted.data.find(point => point.key === 'day1')?.weight ?? startWeight, actualNext, predictedDay3: predicted.data.find(point => point.key === 'day3')?.weight ?? startWeight, actualDay3 };
      })
      .filter(Boolean)
      .slice(0, 3);
  }, [dailyRecords, weightLog, meals, tdee, avgIntake, personalization]);

  return (
    <>
      <div className="card">
        <div style={{ fontSize: 22, fontWeight: 800, marginBottom: 12 }}>{t('expVsActual')}</div>
        {!compareData && <div style={{ fontSize: 13, color: '#8a8f96', lineHeight: 1.6 }}>{t('need2Logs')}</div>}
        {compareData && (
          <div style={{ height: 240 }}>
            <ResponsiveContainer>
              <LineChart data={compareData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid stroke="#24272c" strokeDasharray="3 3" />
                <XAxis dataKey="date" stroke="#6b7078" fontSize={10} />
                <YAxis stroke="#6b7078" fontSize={10} domain={['auto', 'auto']} />
                <Tooltip contentStyle={{ background: '#16181c', border: '1px solid #2a2d33', borderRadius: 8, fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line name={t('expected')} dataKey="expected" stroke="#6b7078" strokeWidth={2} strokeDasharray="5 5" dot={false} />
                <Line name={t('actual')} dataKey="actual" stroke="#c3ff36" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {errorAnalysis && (
        <div className="card">
          <div className="label">{t('errorRead')}</div>
          <div style={{ fontSize: 14, color: '#e8e8e8', marginBottom: 8 }}>{errorAnalysis.summary}</div>
          {errorAnalysis.reasons.map((reason, index) => <div key={index} style={{ fontSize: 12, color: '#a0a5ad', lineHeight: 1.7 }}>{index + 1}. {reason}</div>)}
        </div>
      )}

      {personalization && (
        <div className="card">
          <div className="label">{t('personalization')}</div>
          <div style={{ display: 'grid', gap: 10 }}>
            <div style={{ fontSize: 13, color: '#e8e8e8' }}>{t('baseBurnCorrection')}: <span className="accent mono">{personalization.adjustmentKcal > 0 ? `-${personalization.adjustmentKcal}` : `+${Math.abs(personalization.adjustmentKcal)}`}</span> {t('kcalDay')}</div>
            <div style={{ fontSize: 13, color: '#e8e8e8' }}>{t('waterSensitivity')}: <span className="accent">{t(personalization.sodiumSensitivity)}</span></div>
            <div style={{ fontSize: 13, color: '#e8e8e8' }}>{t('recoverySpeed')}: <span className="accent">{t(personalization.recoverySpeed)}</span></div>
            <div style={{ fontSize: 13, color: '#e8e8e8' }}>{t('dineoutBias')}: <span className="accent">{t(personalization.dineoutBias)}</span></div>
          </div>
        </div>
      )}

      {recoveryEvents.length > 0 && (
        <div className="card">
          <div className="label">{t('eventRecoveryComp')}</div>
          {recoveryEvents.map((event, index) => (
            <div key={event.date} style={{ padding: '12px 0', borderTop: index > 0 ? '1px solid #1c1f24' : 'none', display: 'grid', gap: 6 }}>
              <div style={{ fontSize: 13, color: '#e8e8e8' }}>{event.label}</div>
              <div style={{ fontSize: 12, color: '#a0a5ad', lineHeight: 1.6 }}>{t('nextDayExp')} <span className="mono">{event.predictedNext.toFixed(2)}kg</span> / {t('actual')} <span className="mono">{event.actualNext.toFixed(2)}kg</span></div>
              {event.actualDay3 != null && <div style={{ fontSize: 12, color: '#a0a5ad', lineHeight: 1.6 }}>{t('day3Exp')} <span className="mono">{event.predictedDay3.toFixed(2)}kg</span> / {t('actual')} <span className="mono">{event.actualDay3.toFixed(2)}kg</span></div>}
            </div>
          ))}
        </div>
      )}

      {mealPattern && (
        <div className="card">
          <div className="label">{t('recentPattern')}</div>
          <div style={{ fontSize: 12, color: '#a0a5ad', lineHeight: 1.7 }}>{t('deliveryLogs')} {mealPattern.deliveryCount} - {t('dineoutLogs')} {mealPattern.dineoutCount} - {t('alcoholLogs')} {mealPattern.alcoholTaggedCount}</div>
          {eventPattern && <div style={{ fontSize: 12, color: '#a0a5ad', lineHeight: 1.7, marginTop: 8 }}>{t('bloatingFlags')} {eventPattern.bloatingDays} - {t('alcoholFlags')} {eventPattern.alcoholDays} - {t('under6hSleep')} {eventPattern.lowSleepDays}</div>}
        </div>
      )}
    </>
  );
}
