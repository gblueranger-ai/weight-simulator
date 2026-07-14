'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  AreaChart, Area, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ResponsiveContainer,
} from 'recharts';
import {
  KCAL_PER_KG, ACTIVITY_OPTIONS, EXERCISE_LIST, MEAL_TYPES, RAW_FOODS, CAT_LABEL,
  searchFoods, findFood, buildMealEntry,
  formatDate, todayStr, parseLocalDate, shiftDate, getRecentDates, dayLabel,
  calcBMR, exerciseBurn, calcTDEE,
  projectWeight, generateProjection, computePersonalization, simulateCheat,
} from './lib/logic';

// ── Design tokens ────────────────────────────────────────────
const C = {
  bg: '#080a0d', surface: '#0f1318', surface2: '#161b23',
  border: '#1c2230', border2: '#263040',
  text: '#edf0f4', text2: '#7a8599', text3: '#3d4d63',
  lime: '#c4ff3c', limeDim: 'rgba(196,255,60,0.09)',
  blue: '#4dc4ff', blueDim: 'rgba(77,196,255,0.09)',
  amber: '#ffb84d', amberDim: 'rgba(255,184,77,0.09)',
  red: '#ff6458', redDim: 'rgba(255,100,88,0.09)',
};

const TOOLTIP_STYLE = {
  contentStyle: { background: '#1a2030', border: `1px solid ${C.border2}`, borderRadius: 12, fontSize: 12, color: C.text },
  cursor: { stroke: C.border2, strokeWidth: 1 },
};

// ── localStorage hook ────────────────────────────────────────
function useLS(key, init) {
  const [state, setState] = useState(() => {
    if (typeof window === 'undefined') return init;
    try {
      const v = localStorage.getItem(key);
      return v ? JSON.parse(v) : init;
    } catch { return init; }
  });
  const set = (v) => {
    setState(prev => {
      const next = typeof v === 'function' ? v(prev) : v;
      if (typeof window !== 'undefined') localStorage.setItem(key, JSON.stringify(next));
      return next;
    });
  };
  return [state, set];
}

// ── Shared UI ────────────────────────────────────────────────
function SLabel({ children, color, mb = 6 }) {
  return (
    <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: color || C.text3, marginBottom: mb }}>
      {children}
    </div>
  );
}

function SCard({ children, style, accentColor, noPad }) {
  return (
    <div style={{
      background: C.surface, border: `1px solid ${C.border}`,
      borderRadius: 20, padding: noPad ? 0 : 20, marginBottom: 12,
      ...(accentColor ? { borderTopColor: accentColor, borderTopWidth: 2 } : {}),
      ...style,
    }}>{children}</div>
  );
}

function SInput({ value, onChange, placeholder, type = 'text', style }) {
  return (
    <input
      type={type} value={value} onChange={onChange} placeholder={placeholder}
      style={{
        width: '100%', background: C.surface2, border: `1px solid ${C.border2}`,
        borderRadius: 12, padding: '11px 14px', color: C.text, fontSize: 14,
        outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit', ...style,
      }}
    />
  );
}

function SSelect({ value, onChange, children, style }) {
  return (
    <select value={value} onChange={onChange} style={{
      width: '100%', background: C.surface2, border: `1px solid ${C.border2}`,
      borderRadius: 12, padding: '11px 14px', color: C.text, fontSize: 14,
      outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit',
      appearance: 'none', ...style,
    }}>{children}</select>
  );
}

function SBtn({ children, onClick, color, textColor, ghost, small, style }) {
  const bg = ghost ? 'transparent' : (color || C.lime);
  const tc = ghost ? C.text2 : (textColor || C.bg);
  return (
    <button onClick={onClick} style={{
      background: bg, color: tc,
      border: ghost ? `1px solid ${C.border2}` : 'none',
      borderRadius: 12, padding: small ? '8px 14px' : '13px 18px',
      fontSize: small ? 12 : 14, fontWeight: 700, cursor: 'pointer',
      fontFamily: 'inherit', whiteSpace: 'nowrap', ...style,
    }}>{children}</button>
  );
}

function Divider() {
  return <div style={{ height: 1, background: C.border, margin: '4px 0' }} />;
}

function StatRow({ items }) {
  return (
    <div style={{ display: 'flex', gap: 10 }}>
      {items.map((item, i) => (
        <div key={i} style={{ flex: 1, background: C.surface2, borderRadius: 14, padding: '14px 12px' }}>
          <SLabel mb={4}>{item.label}</SLabel>
          <div style={{ fontSize: 22, fontWeight: 800, color: item.color || C.text, fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em' }}>
            {item.value}
          </div>
          {item.sub && <div style={{ fontSize: 10, color: C.text3, marginTop: 2 }}>{item.sub}</div>}
        </div>
      ))}
    </div>
  );
}

function FoodDropdown({ results, onSelect }) {
  if (!results.length) return null;
  return (
    <div style={{ background: C.surface2, border: `1px solid ${C.border2}`, borderRadius: 14, overflow: 'hidden', marginTop: 6 }}>
      {results.map(([name, cal, cat]) => (
        <div key={name} onClick={() => onSelect(name, cal)} style={{
          padding: '10px 14px', display: 'flex', justifyContent: 'space-between',
          alignItems: 'center', cursor: 'pointer', fontSize: 13, borderBottom: `1px solid ${C.border}`,
        }}>
          <span style={{ color: C.text }}>{name} <span style={{ color: C.text3, fontSize: 11 }}>{CAT_LABEL[cat]}</span></span>
          <span style={{ color: C.amber, fontVariantNumeric: 'tabular-nums', fontSize: 12 }}>{cal.toLocaleString()} kcal</span>
        </div>
      ))}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// HOME TAB
// ═══════════════════════════════════════════════════════════
function HomeTab({ profile, setProfile, routine, setRoutine, bmr, tdee, todayIntake, todayBalance, nextWeekWeight, exerciseBonus, suggestions, personalization, onNavigate }) {
  const [showProfile, setShowProfile] = useState(false);
  const [showRoutine, setShowRoutine] = useState(false);
  const [newEx, setNewEx] = useState({ key: '빠르게 걷기', duration: 30, frequency: 3, intensity: 'medium' });

  const isOver = todayBalance > 0;
  const intakeRatio = tdee > 0 ? Math.min(1.3, todayIntake / tdee) : 0;

  const SUG_MAP = {
    sugLighterDinner: '저녁을 가볍게, 물 한 잔 더, 짧은 산책이 내일 체중 변동을 줄여줄 수 있어요.',
    sugWaterRetention: '내일 체중이 오른다면 수분 정체일 가능성이 높아요. 걱정하지 않아도 돼요.',
    sugAddWorkout: '꾸준히 할 수 있는 작은 운동 하나가 1주일 뒤 결과를 크게 바꿀 수 있어요.',
    sugSteadyPattern: '현재 리듬이 꽤 안정적이에요. 무리하게 줄이기보다 지금 패턴을 유지해 보세요.',
    sugApproxLogging: '기록이 정확하지 않아도 괜찮아요. 데이터가 쌓일수록 예측이 정밀해져요.',
  };

  const META_MAP = { high: '기초대사 보정 +', low: '기초대사 보정 −', normal: '예측 정확도 양호' };
  const REC_MAP = { fast: '빠름', normal: '보통', slow: '느림' };

  return (
    <div style={{ padding: '0 16px 24px' }}>
      <SCard style={{
        background: `linear-gradient(145deg, ${isOver ? 'rgba(255,100,88,0.12)' : 'rgba(196,255,60,0.08)'} 0%, ${C.surface} 60%)`,
        borderColor: isOver ? 'rgba(255,100,88,0.3)' : 'rgba(196,255,60,0.25)',
      }}>
        <SLabel color={isOver ? C.red : C.lime}>오늘 칼로리 수지</SLabel>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 4 }}>
          <div style={{ fontSize: 64, fontWeight: 900, color: isOver ? C.red : C.lime, lineHeight: 1, fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.03em' }}>
            {isOver ? '+' : ''}{todayBalance.toLocaleString()}
          </div>
          <div style={{ fontSize: 14, color: C.text2 }}>kcal</div>
        </div>
        <div style={{ height: 5, background: C.border2, borderRadius: 3, marginBottom: 10, overflow: 'hidden' }}>
          <div style={{ width: `${Math.min(100, intakeRatio * 100)}%`, height: '100%', background: isOver ? C.red : C.lime, borderRadius: 3, transition: 'width 0.6s cubic-bezier(.4,0,.2,1)' }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: C.text2, marginBottom: 14 }}>
          <span>섭취 <b style={{ color: C.text, fontVariantNumeric: 'tabular-nums' }}>{todayIntake.toLocaleString()}</b></span>
          <span>소모 <b style={{ color: C.text, fontVariantNumeric: 'tabular-nums' }}>{tdee.toLocaleString()}</b></span>
          <span>1주 뒤 <b style={{ color: C.blue }}>{nextWeekWeight.toFixed(2)} kg</b></span>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <SBtn onClick={() => onNavigate('record')} ghost style={{ flex: 1 }}>빠른 기록</SBtn>
          <SBtn onClick={() => onNavigate('sim')} color={C.amber} style={{ flex: 1 }}>먹으면 어떻게 될까?</SBtn>
        </div>
      </SCard>

      <div style={{ marginBottom: 12 }}>
        <StatRow items={[
          { label: '기초대사량', value: bmr ? bmr.toLocaleString() : '--', sub: 'kcal/일' },
          { label: '맞춤 소모량', value: tdee ? tdee.toLocaleString() : '--', sub: 'kcal/일', color: C.lime },
          { label: '운동 보너스', value: exerciseBonus ? `+${exerciseBonus}` : '0', sub: 'kcal/일', color: C.blue },
        ]} />
      </div>

      <SCard accentColor={C.lime}>
        <SLabel color={C.lime}>오늘의 코멘트</SLabel>
        <p style={{ fontSize: 14, color: C.text, lineHeight: 1.7, margin: '0 0 8px' }}>
          {SUG_MAP[suggestions?.primary] || SUG_MAP.sugApproxLogging}
        </p>
        {suggestions?.secondary?.map((key, i) => (
          <p key={i} style={{ fontSize: 12, color: C.text2, lineHeight: 1.7, margin: '4px 0 0' }}>
            · {SUG_MAP[key] || key}
          </p>
        ))}
      </SCard>

      {personalization && (
        <SCard accentColor={C.blue}>
          <SLabel color={C.blue}>나의 패턴</SLabel>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {[
              { label: '대사 보정', value: `${personalization.adjKcal > 0 ? '-' : '+'}${Math.abs(personalization.adjKcal)} kcal` },
              { label: '패턴 평가', value: META_MAP[personalization.metabolismTag] || '분석 중' },
              { label: '회복 속도', value: REC_MAP[personalization.recoverySpeed] || '보통' },
            ].map((item, i) => (
              <div key={i} style={{ background: C.surface2, borderRadius: 12, padding: '12px 14px' }}>
                <SLabel mb={2}>{item.label}</SLabel>
                <div style={{ fontSize: 13, color: C.blue, fontWeight: 700 }}>{item.value}</div>
              </div>
            ))}
          </div>
        </SCard>
      )}

      <SCard noPad>
        <button onClick={() => setShowProfile(v => !v)} style={{ width: '100%', background: 'none', border: 'none', padding: '18px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', color: C.text, fontFamily: 'inherit' }}>
          <div style={{ fontWeight: 700, fontSize: 14 }}>프로필</div>
          <div style={{ fontSize: 12, color: C.text3 }}>{profile.age}세 {profile.gender === 'male' ? '남' : '여'} · {profile.height}cm · {profile.weight}kg {showProfile ? '▲' : '▼'}</div>
        </button>
        {showProfile && (
          <div style={{ padding: '0 20px 20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {[
              { label: '나이', key: 'age', type: 'number' },
              { label: '키 (cm)', key: 'height', type: 'number' },
              { label: '체중 (kg)', key: 'weight', type: 'number' },
              { label: '체지방률 (%)', key: 'bodyFat', type: 'number' },
            ].map(f => (
              <div key={f.key}>
                <SLabel mb={4}>{f.label}</SLabel>
                <SInput type={f.type} value={profile[f.key]} onChange={e => setProfile(p => ({ ...p, [f.key]: Number(e.target.value) }))} style={{ padding: '9px 12px' }} />
              </div>
            ))}
            <div>
              <SLabel mb={4}>성별</SLabel>
              <SSelect value={profile.gender} onChange={e => setProfile(p => ({ ...p, gender: e.target.value }))}>
                <option value="male">남성</option>
                <option value="female">여성</option>
              </SSelect>
            </div>
          </div>
        )}
      </SCard>

      <SCard noPad>
        <button onClick={() => setShowRoutine(v => !v)} style={{ width: '100%', background: 'none', border: 'none', padding: '18px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', color: C.text, fontFamily: 'inherit' }}>
          <div style={{ fontWeight: 700, fontSize: 14 }}>루틴</div>
          <div style={{ fontSize: 12, color: C.text3 }}>{ACTIVITY_OPTIONS.find(a => a.key === routine.activityLevel)?.label} · 운동 {routine.exercises.length}개 {showRoutine ? '▲' : '▼'}</div>
        </button>
        {showRoutine && (
          <div style={{ padding: '0 20px 20px' }}>
            <SLabel mb={6}>활동 수준</SLabel>
            <SSelect value={routine.activityLevel} onChange={e => setRoutine(r => ({ ...r, activityLevel: e.target.value }))} style={{ marginBottom: 14 }}>
              {ACTIVITY_OPTIONS.map(o => <option key={o.key} value={o.key}>{o.label}</option>)}
            </SSelect>
            <SLabel mb={8}>규칙적인 운동</SLabel>
            {routine.exercises.map(ex => (
              <div key={ex.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: `1px solid ${C.border}`, fontSize: 13, color: C.text2 }}>
                <span>{ex.key} · {ex.duration}분 × {ex.frequency}회/주</span>
                <button onClick={() => setRoutine(r => ({ ...r, exercises: r.exercises.filter(e => e.id !== ex.id) }))} style={{ background: 'none', border: 'none', color: C.text3, cursor: 'pointer', fontSize: 16 }}>×</button>
              </div>
            ))}
            <div style={{ marginTop: 12, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
              <div>
                <SLabel mb={4}>종류</SLabel>
                <SSelect value={newEx.key} onChange={e => setNewEx(n => ({ ...n, key: e.target.value }))} style={{ padding: '9px 12px' }}>
                  {EXERCISE_LIST.map(e => <option key={e.key} value={e.key}>{e.key}</option>)}
                </SSelect>
              </div>
              <div>
                <SLabel mb={4}>시간 (분)</SLabel>
                <SInput type="number" value={newEx.duration} onChange={e => setNewEx(n => ({ ...n, duration: Number(e.target.value) }))} style={{ padding: '9px 12px' }} />
              </div>
              <div>
                <SLabel mb={4}>주 횟수</SLabel>
                <SInput type="number" value={newEx.frequency} onChange={e => setNewEx(n => ({ ...n, frequency: Number(e.target.value) }))} style={{ padding: '9px 12px' }} />
              </div>
            </div>
            <SBtn onClick={() => setRoutine(r => ({ ...r, exercises: [...r.exercises, { ...newEx, id: `${Date.now()}` }] }))} small style={{ width: '100%' }}>+ 운동 추가</SBtn>
          </div>
        )}
      </SCard>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// RECORD TAB
// ═══════════════════════════════════════════════════════════
function RecordTab({ todayDate, tdee, profile, setProfile, routine, meals, setMeals, weightLog, setWeightLog, dailyRecords, setDailyRecords }) {
  const [activeDate, setActiveDate] = useState(todayDate);
  const [query, setQuery] = useState('');
  const [mealType, setMealType] = useState('dinner');
  const [selFood, setSelFood] = useState(null);
  const [qty, setQty] = useState(1);
  const [manualCal, setManualCal] = useState('');
  const [ctx, setCtx] = useState({ steps: '', sleep: '', weight: '', activityLevel: 'sedentary', exerciseKey: '', exerciseMin: '', intensity: 'medium', alcohol: false, bloating: false, notes: '' });

  const recentDates = getRecentDates(7);
  const results = useMemo(() => selFood ? [] : searchFoods(query, 7), [query, selFood]);
  const dayMeals = meals.filter(m => m.date === activeDate);
  const dayIntake = dayMeals.reduce((s, m) => s + m.calories, 0);
  const dayBalance = dayIntake - tdee;
  const previewCal = selFood ? (manualCal ? Number(manualCal) : Math.round(selFood[1] * qty)) : 0;

  useEffect(() => {
    const rec = dailyRecords.find(r => r.date === activeDate) || {};
    const wl = weightLog.find(w => w.date === activeDate);
    setCtx({ steps: rec.steps || '', sleep: rec.sleepHours || '', weight: wl?.weight || '', activityLevel: rec.activityLevel || 'sedentary', exerciseKey: rec.exerciseKey || '', exerciseMin: rec.exerciseMin || '', intensity: rec.intensity || 'medium', alcohol: !!rec.alcohol, bloating: !!rec.bloating, notes: rec.notes || '' });
    setQuery(''); setSelFood(null); setQty(1); setManualCal('');
  }, [activeDate]);

  const addMeal = () => {
    if (!selFood) return;
    const cal = manualCal ? Number(manualCal) : undefined;
    const entry = buildMealEntry({ date: activeDate, name: selFood[0], quantity: qty, mealType, calories: cal });
    setMeals(prev => [...prev, entry]);
    setQuery(''); setSelFood(null); setQty(1); setManualCal('');
  };

  const saveRecord = () => {
    const payload = { date: activeDate, steps: ctx.steps, sleepHours: ctx.sleep, activityLevel: ctx.activityLevel, exerciseKey: ctx.exerciseKey, exerciseMin: ctx.exerciseMin, intensity: ctx.intensity, alcohol: ctx.alcohol, bloating: ctx.bloating, notes: ctx.notes };
    setDailyRecords(prev => { const x = prev.filter(r => r.date !== activeDate); return [...x, payload].sort((a, b) => a.date.localeCompare(b.date)); });
    if (ctx.weight) {
      const w = Number(ctx.weight);
      setWeightLog(prev => { const x = prev.filter(r => r.date !== activeDate); return [...x, { date: activeDate, weight: w }].sort((a, b) => a.date.localeCompare(b.date)); });
      if (activeDate === todayDate) setProfile(p => ({ ...p, weight: w }));
    }
  };

  const recentFoodNames = [...new Set([...meals].reverse().map(m => m.name))].slice(0, 8);

  return (
    <div style={{ padding: '0 16px 24px' }}>
      <div style={{ display: 'flex', gap: 6, marginBottom: 14, overflowX: 'auto', paddingBottom: 4 }}>
        {recentDates.map(d => {
          const active = d === activeDate;
          const hasMeals = meals.some(m => m.date === d);
          return (
            <button key={d} onClick={() => setActiveDate(d)} style={{
              flex: '0 0 auto', background: active ? C.lime : C.surface2,
              border: `1px solid ${active ? C.lime : C.border}`,
              borderRadius: 12, padding: '8px 10px', cursor: 'pointer',
              color: active ? C.bg : C.text2, fontFamily: 'inherit', textAlign: 'center', minWidth: 44,
            }}>
              <div style={{ fontSize: 10, fontWeight: 700 }}>{dayLabel(d)}</div>
              <div style={{ fontSize: 14, fontWeight: 800, fontVariantNumeric: 'tabular-nums' }}>{d.slice(8)}</div>
              {hasMeals && <div style={{ width: 4, height: 4, borderRadius: '50%', background: active ? C.bg : C.amber, margin: '2px auto 0' }} />}
            </button>
          );
        })}
      </div>

      <SCard style={{ padding: '16px 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <SLabel mb={2}>{activeDate === todayDate ? '오늘' : activeDate.slice(5).replace('-', '/')}</SLabel>
            <div style={{ fontSize: 28, fontWeight: 900, color: dayBalance > 0 ? C.red : C.lime, fontVariantNumeric: 'tabular-nums' }}>
              {dayBalance > 0 ? '+' : ''}{dayBalance.toLocaleString()} kcal
            </div>
          </div>
          <div style={{ textAlign: 'right', fontSize: 12, color: C.text2, lineHeight: 1.8 }}>
            <div>섭취 <b style={{ color: C.text }}>{dayIntake.toLocaleString()}</b></div>
            <div>{dayMeals.length}개 식사</div>
          </div>
        </div>
      </SCard>

      <SCard>
        <SLabel>식사 추가</SLabel>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
          {MEAL_TYPES.map(mt => (
            <SBtn key={mt.key} onClick={() => setMealType(mt.key)} small
              style={{ background: mealType === mt.key ? C.lime : C.surface2, color: mealType === mt.key ? C.bg : C.text2, border: `1px solid ${mealType === mt.key ? C.lime : C.border}` }}>
              {mt.label}
            </SBtn>
          ))}
        </div>
        {selFood ? (
          <div style={{ background: C.surface2, borderRadius: 14, padding: '12px 14px', marginBottom: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: C.text }}>{selFood[0]}</div>
              <button onClick={() => { setSelFood(null); setQuery(''); setManualCal(''); setQty(1); }} style={{ background: 'none', border: 'none', color: C.text3, cursor: 'pointer', fontSize: 18 }}>×</button>
            </div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
              <div style={{ flex: 1 }}>
                <SLabel mb={4}>수량/인분</SLabel>
                <SInput type="number" value={qty} onChange={e => setQty(Number(e.target.value))} style={{ padding: '9px 12px' }} />
              </div>
              <div style={{ flex: 1 }}>
                <SLabel mb={4}>칼로리 직접입력</SLabel>
                <SInput type="number" value={manualCal} onChange={e => setManualCal(e.target.value)} placeholder={String(selFood[1] * qty)} style={{ padding: '9px 12px' }} />
              </div>
            </div>
            <div style={{ fontSize: 12, color: C.text2, marginBottom: 10 }}>
              예상 <span style={{ color: C.amber, fontWeight: 700 }}>{previewCal.toLocaleString()} kcal</span>
            </div>
            <SBtn onClick={addMeal} style={{ width: '100%' }}>+ 식사 추가</SBtn>
          </div>
        ) : (
          <>
            <SInput value={query} onChange={e => setQuery(e.target.value)} placeholder="음식 검색... (예: 비빔밥, 치킨)" style={{ marginBottom: 6 }} />
            <FoodDropdown results={results} onSelect={(name, cal) => { setSelFood(RAW_FOODS.find(f => f[0] === name) || [name, cal, 'h', 0, 0, 0]); setQuery(name); }} />
          </>
        )}
        {!selFood && recentFoodNames.length > 0 && (
          <div style={{ marginTop: 10 }}>
            <SLabel mb={6}>최근 음식</SLabel>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {recentFoodNames.map(name => {
                const f = RAW_FOODS.find(x => x[0] === name);
                return <SBtn key={name} onClick={() => { setSelFood(f || [name, 350, 'h', 0, 0, 0]); setQuery(name); }} ghost small>{name}</SBtn>;
              })}
            </div>
          </div>
        )}
      </SCard>

      <SCard noPad>
        <div style={{ padding: '16px 20px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div style={{ fontWeight: 700, fontSize: 14, color: C.text }}>하루 컨텍스트</div>
          <SBtn onClick={saveRecord} small style={{ background: C.lime, color: C.bg }}>저장</SBtn>
        </div>
        <div style={{ padding: '0 20px 20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {[
            { label: '체중 (kg)', key: 'weight', type: 'number' },
            { label: '걸음 수', key: 'steps', type: 'number' },
            { label: '수면 (시간)', key: 'sleep', type: 'number' },
          ].map(f => (
            <div key={f.key}>
              <SLabel mb={4}>{f.label}</SLabel>
              <SInput type={f.type} value={ctx[f.key]} onChange={e => setCtx(c => ({ ...c, [f.key]: e.target.value }))} style={{ padding: '9px 12px' }} />
            </div>
          ))}
          <div>
            <SLabel mb={4}>활동 수준</SLabel>
            <SSelect value={ctx.activityLevel} onChange={e => setCtx(c => ({ ...c, activityLevel: e.target.value }))} style={{ padding: '9px 12px' }}>
              {ACTIVITY_OPTIONS.map(o => <option key={o.key} value={o.key}>{o.label}</option>)}
            </SSelect>
          </div>
          <div>
            <SLabel mb={4}>운동 종류</SLabel>
            <SSelect value={ctx.exerciseKey} onChange={e => setCtx(c => ({ ...c, exerciseKey: e.target.value }))} style={{ padding: '9px 12px' }}>
              <option value="">없음</option>
              {EXERCISE_LIST.map(e => <option key={e.key} value={e.key}>{e.key}</option>)}
            </SSelect>
          </div>
          <div>
            <SLabel mb={4}>운동 시간 (분)</SLabel>
            <SInput type="number" value={ctx.exerciseMin} onChange={e => setCtx(c => ({ ...c, exerciseMin: e.target.value }))} style={{ padding: '9px 12px' }} />
          </div>
        </div>
        <div style={{ padding: '0 20px', display: 'flex', gap: 8, marginBottom: 12 }}>
          {[{ key: 'alcohol', label: '음주' }, { key: 'bloating', label: '붓기' }].map(f => (
            <button key={f.key} onClick={() => setCtx(c => ({ ...c, [f.key]: !c[f.key] }))} style={{
              flex: 1, padding: '11px', borderRadius: 12, border: `1px solid ${ctx[f.key] ? C.amber : C.border2}`,
              background: ctx[f.key] ? C.amberDim : 'transparent', color: ctx[f.key] ? C.amber : C.text2,
              fontFamily: 'inherit', fontWeight: 700, fontSize: 13, cursor: 'pointer',
            }}>{f.label} {ctx[f.key] ? '✓' : ''}</button>
          ))}
        </div>
        <div style={{ padding: '0 20px 20px' }}>
          <textarea value={ctx.notes} onChange={e => setCtx(c => ({ ...c, notes: e.target.value }))} placeholder="메모: 외식, 짠 음식, 컨디션..."
            style={{ width: '100%', background: C.surface2, border: `1px solid ${C.border2}`, borderRadius: 12, padding: '11px 14px', color: C.text, fontSize: 13, fontFamily: 'inherit', resize: 'none', outline: 'none', boxSizing: 'border-box', minHeight: 64 }} />
        </div>
      </SCard>

      {dayMeals.length > 0 && (
        <SCard>
          <SLabel>{dayMeals.length}개 식사</SLabel>
          {dayMeals.map((meal, i) => (
            <div key={meal.id}>
              {i > 0 && <Divider />}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, color: C.text, fontWeight: 600 }}>{meal.name} {meal.quantity !== 1 && <span style={{ color: C.text3, fontSize: 12 }}>×{meal.quantity}</span>}</div>
                  <div style={{ fontSize: 11, color: C.text3, marginTop: 2 }}>
                    {MEAL_TYPES.find(t => t.key === meal.mealType)?.label} · {CAT_LABEL[meal.category]}
                    {meal.sodiumHigh && ' · 나트륨↑'}{meal.reactionTags.includes('heavy') && ' · 고지방'}
                  </div>
                </div>
                <div style={{ fontSize: 14, color: C.amber, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{meal.calories.toLocaleString()}</div>
                <button onClick={() => setMeals(prev => prev.filter(m => m.id !== meal.id))} style={{ background: 'none', border: 'none', color: C.text3, cursor: 'pointer', fontSize: 16, padding: 4 }}>×</button>
              </div>
            </div>
          ))}
        </SCard>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// PREDICT TAB
// ═══════════════════════════════════════════════════════════
function PredictTab({ profile, tdee, tdeeNoEx, avgIntake, goal, setGoal, personalization }) {
  const extraBurn = exerciseBurn('빠르게 걷기', 30, profile.weight);
  const boostedTdee = tdee + extraBurn;

  const proj1 = useMemo(() => generateProjection(profile.weight, tdeeNoEx, avgIntake, 60), [profile.weight, tdeeNoEx, avgIntake]);
  const proj2 = useMemo(() => generateProjection(profile.weight, tdee, avgIntake, 60), [profile.weight, tdee, avgIntake]);
  const proj3 = useMemo(() => generateProjection(profile.weight, boostedTdee, avgIntake, 60), [profile.weight, boostedTdee, avgIntake]);

  const chartData = proj2.map((p, i) => ({
    day: p.day,
    '운동 없음': proj1[i]?.weight,
    '현재 루틴': p.weight,
    '운동 추가': proj3[i]?.weight,
  }));

  const checkpoints = [
    { label: '1주', days: 7 }, { label: '1달', days: 30 }, { label: '2달', days: 60 },
  ].map(c => ({
    ...c,
    noEx: proj1[c.days]?.weight,
    current: proj2[c.days]?.weight,
    boost: proj3[c.days]?.weight,
  }));

  const lossNeeded = profile.weight - goal.targetWeight;
  const dailyDeficit = goal.targetDays > 0 ? Math.round((lossNeeded * KCAL_PER_KG) / goal.targetDays) : 0;
  const targetIntake = Math.round(tdee - dailyDeficit);
  const cutNeeded = Math.max(0, avgIntake - targetIntake);

  const META_MSG = {
    high: '기초 소모가 예측보다 느린 경향이에요. 평균 공식보다 체중이 쉽게 늘 수 있어요.',
    low: '기초 소모가 예측보다 빠른 경향이에요. 평균보다 반응이 빠를 수 있어요.',
    normal: '평균적인 대사량과 예측이 비슷하게 맞아가고 있어요.',
  };

  return (
    <div style={{ padding: '0 16px 24px' }}>
      <SCard style={{ background: `linear-gradient(145deg, rgba(77,196,255,0.07) 0%, ${C.surface} 60%)`, borderColor: 'rgba(77,196,255,0.2)' }}>
        <SLabel color={C.blue}>장기 체중 예측 — 60일</SLabel>
        <div style={{ fontSize: 13, color: C.text2, lineHeight: 1.6, marginBottom: 12 }}>
          기록이 쌓일수록 예측이 점점 내 몸에 맞게 조정돼요.{' '}
          {personalization && <span style={{ color: C.blue }}>{META_MSG[personalization.metabolismTag]}</span>}
        </div>
        <div style={{ display: 'flex', gap: 16, fontSize: 11, color: C.text3, flexWrap: 'wrap' }}>
          <span><span style={{ color: C.text3 }}>── </span>운동 없음 {tdeeNoEx.toLocaleString()}</span>
          <span><span style={{ color: C.lime }}>── </span>현재 루틴 {tdee.toLocaleString()}</span>
          <span><span style={{ color: C.blue }}>── </span>+운동 {boostedTdee.toLocaleString()}</span>
        </div>
      </SCard>

      <SCard style={{ padding: '16px 8px 16px 0' }}>
        <div style={{ height: 220 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 4, right: 12, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="gLime" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={C.lime} stopOpacity={0.25} />
                  <stop offset="95%" stopColor={C.lime} stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gBlue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={C.blue} stopOpacity={0.2} />
                  <stop offset="95%" stopColor={C.blue} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke={C.border} strokeDasharray="4 4" />
              <XAxis dataKey="day" stroke={C.text3} fontSize={10} tickFormatter={v => v === 0 ? '시작' : `${v}일`} interval={14} />
              <YAxis stroke={C.text3} fontSize={10} domain={['auto', 'auto']} tickFormatter={v => `${v}kg`} width={44} />
              <Tooltip {...TOOLTIP_STYLE} formatter={(v, name) => [`${v} kg`, name]} labelFormatter={v => `${v}일 후`} />
              <Area type="monotone" dataKey="운동 없음" stroke={C.text3} strokeWidth={1.5} strokeDasharray="5 4" fill="none" dot={false} />
              <Area type="monotone" dataKey="현재 루틴" stroke={C.lime} strokeWidth={3} fill="url(#gLime)" dot={false} />
              <Area type="monotone" dataKey="운동 추가" stroke={C.blue} strokeWidth={2.5} fill="url(#gBlue)" dot={false} />
              <ReferenceLine y={goal.targetWeight} stroke={C.amber} strokeDasharray="3 3" label={{ value: '목표', fill: C.amber, fontSize: 10, position: 'insideTopRight' }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </SCard>

      <SLabel mb={10}>주요 체크포인트</SLabel>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 12 }}>
        {checkpoints.map(cp => (
          <div key={cp.label} style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 16, padding: '14px 12px', textAlign: 'center' }}>
            <SLabel mb={6}>{cp.label}</SLabel>
            <div style={{ fontSize: 20, fontWeight: 900, color: C.lime, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>{cp.current?.toFixed(1)}</div>
            <div style={{ fontSize: 10, color: C.text3, marginTop: 4 }}>kg</div>
            <div style={{ fontSize: 10, color: C.blue, marginTop: 6 }}>+운동 {cp.boost?.toFixed(1)}</div>
          </div>
        ))}
      </div>

      <SCard accentColor={C.amber}>
        <SLabel color={C.amber}>목표 플랜</SLabel>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
          <div>
            <SLabel mb={4}>목표 체중 (kg)</SLabel>
            <SInput type="number" value={goal.targetWeight} onChange={e => setGoal(g => ({ ...g, targetWeight: Number(e.target.value) }))} style={{ padding: '9px 12px' }} />
          </div>
          <div>
            <SLabel mb={4}>기간 (일)</SLabel>
            <SInput type="number" value={goal.targetDays} onChange={e => setGoal(g => ({ ...g, targetDays: Number(e.target.value) }))} style={{ padding: '9px 12px' }} />
          </div>
        </div>
        <div style={{ background: C.surface2, borderRadius: 14, padding: '14px 16px', display: 'grid', gap: 8, fontSize: 13 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: C.text2 }}>현재</span><b style={{ color: C.text }}>{profile.weight} kg</b></div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: C.text2 }}>목표</span><b style={{ color: C.amber }}>{goal.targetWeight} kg</b></div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: C.text2 }}>하루 조정량</span><b style={{ color: dailyDeficit > 500 ? C.red : C.lime }}>{dailyDeficit > 0 ? `-${dailyDeficit.toLocaleString()}` : '0'} kcal</b></div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: C.text2 }}>목표 섭취량</span><b style={{ color: C.text }}>{targetIntake.toLocaleString()} kcal/일</b></div>
          {cutNeeded > 0 && <div style={{ color: C.text3, fontSize: 12, borderTop: `1px solid ${C.border}`, paddingTop: 8 }}>현재 평균 대비 하루 약 <b style={{ color: C.amber }}>{cutNeeded.toLocaleString()} kcal</b> 줄이거나 운동으로 상쇄해야 해요.</div>}
        </div>
      </SCard>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// SIM TAB
// ═══════════════════════════════════════════════════════════
function SimTab({ profile, tdee, avgIntake, cheatItems, setCheatItems, personalization }) {
  const [query, setQuery] = useState('');
  const [selFood, setSelFood] = useState(null);
  const [qty, setQty] = useState(1);
  const [manualCal, setManualCal] = useState('');
  const results = useMemo(() => selFood ? [] : searchFoods(query, 6), [query, selFood]);

  const addItem = () => {
    if (!selFood) return;
    const cal = manualCal ? Number(manualCal) : Math.round(selFood[1] * qty);
    const entry = buildMealEntry({ date: todayStr(), name: selFood[0], quantity: qty, mealType: 'lateNight', calories: cal });
    setCheatItems(prev => [...prev, entry]);
    setQuery(''); setSelFood(null); setQty(1); setManualCal('');
  };

  const sim = useMemo(() => cheatItems.length ? simulateCheat(profile.weight, tdee, cheatItems, avgIntake, personalization) : null, [cheatItems, profile.weight, tdee, avgIntake, personalization]);
  const adjSim = useMemo(() => cheatItems.length ? simulateCheat(profile.weight, tdee + exerciseBurn('빠르게 걷기', 40, profile.weight), cheatItems, Math.max(avgIntake - 250, 1200), personalization) : null, [cheatItems, profile.weight, tdee, avgIntake, personalization]);

  const recoveryDiff = sim && adjSim
    ? parseFloat((sim.data.find(d => d.label === '3일후')?.w - adjSim.data.find(d => d.label === '3일후')?.w).toFixed(2))
    : 0;

  return (
    <div style={{ padding: '0 16px 24px' }}>
      <SCard style={{ background: `linear-gradient(145deg, rgba(255,184,77,0.1) 0%, ${C.surface} 60%)`, borderColor: 'rgba(255,184,77,0.3)' }}>
        <SLabel color={C.amber}>⚡ 단기 이벤트 시뮬레이터</SLabel>
        <p style={{ fontSize: 13, color: C.text2, lineHeight: 1.6, margin: 0 }}>
          과식·음주 후 체중 변화에서 수분(일시적)과 체지방(실제)을 분리해 보여줘요. 작은 노력으로 얼마나 빨리 회복할 수 있는지도 비교할 수 있어요.
        </p>
      </SCard>

      <SCard>
        <SLabel>먹은 것 추가</SLabel>
        {selFood ? (
          <div style={{ background: C.surface2, borderRadius: 14, padding: '12px 14px', marginBottom: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontSize: 14, fontWeight: 700, color: C.text }}>{selFood[0]}</span>
              <button onClick={() => { setSelFood(null); setQuery(''); }} style={{ background: 'none', border: 'none', color: C.text3, cursor: 'pointer', fontSize: 18 }}>×</button>
            </div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
              <SInput type="number" value={qty} onChange={e => setQty(Number(e.target.value))} placeholder="수량" style={{ padding: '9px 12px' }} />
              <SInput type="number" value={manualCal} onChange={e => setManualCal(e.target.value)} placeholder={`${selFood[1]}kcal`} style={{ padding: '9px 12px' }} />
            </div>
            <SBtn onClick={addItem} color={C.amber} style={{ width: '100%' }}>+ 추가</SBtn>
          </div>
        ) : (
          <>
            <SInput value={query} onChange={e => setQuery(e.target.value)} placeholder="음식/음료 검색..." style={{ marginBottom: 6 }} />
            <FoodDropdown results={results} onSelect={(name) => { setSelFood(RAW_FOODS.find(f => f[0] === name) || [name, 350, 'h', 0, 0, 0]); setQuery(name); }} />
          </>
        )}
      </SCard>

      {cheatItems.length > 0 && (
        <SCard>
          <SLabel>오늘 이벤트 목록</SLabel>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
            {cheatItems.map(item => (
              <div key={item.id} style={{ background: C.amberDim, border: `1px solid ${C.amber}`, borderRadius: 20, padding: '6px 12px', display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 13, color: C.amber }}>{item.name}</span>
                <span style={{ fontSize: 11, color: C.text3 }}>{item.calories.toLocaleString()}</span>
                <button onClick={() => setCheatItems(p => p.filter(i => i.id !== item.id))} style={{ background: 'none', border: 'none', color: C.text3, cursor: 'pointer', fontSize: 14, padding: 0, lineHeight: 1 }}>×</button>
              </div>
            ))}
          </div>
          {sim && (
            <div style={{ display: 'grid', gap: 8, fontSize: 13 }}>
              {[
                { label: '총 섭취량', val: `${sim.totalCal.toLocaleString()} kcal`, color: C.amber },
                { label: '소모량 초과', val: `+${sim.surplus.toLocaleString()} kcal`, color: C.red },
                { label: '예상 수분 증가', val: `+${sim.waterWeight.toFixed(2)} kg`, color: C.blue },
                { label: '예상 최대 지방 증가', val: `+${sim.fatGain.toFixed(3)} kg`, color: C.red },
              ].map(item => (
                <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: C.text2 }}>{item.label}</span>
                  <b style={{ color: item.color, fontVariantNumeric: 'tabular-nums' }}>{item.val}</b>
                </div>
              ))}
            </div>
          )}
        </SCard>
      )}

      {sim && (
        <>
          <SCard style={{ padding: '16px 8px 16px 0' }}>
            <div style={{ padding: '0 8px 10px 12px', fontSize: 12, fontWeight: 700, color: C.text }}>회복 예측선</div>
            <div style={{ height: 200 }}>
              <ResponsiveContainer>
                <AreaChart data={sim.data} margin={{ top: 4, right: 14, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gAmber" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={C.amber} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={C.amber} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke={C.border} strokeDasharray="4 4" />
                  <XAxis dataKey="label" stroke={C.text3} fontSize={10} />
                  <YAxis stroke={C.text3} fontSize={10} domain={['auto', 'auto']} tickFormatter={v => `${v}kg`} width={44} />
                  <Tooltip {...TOOLTIP_STYLE} formatter={v => [`${v} kg`, '예측 체중']} />
                  <ReferenceLine y={profile.weight} stroke={C.text3} strokeDasharray="3 3" label={{ value: '현재', fill: C.text3, fontSize: 10, position: 'insideTopRight' }} />
                  <Area type="monotone" dataKey="w" stroke={C.amber} strokeWidth={3} fill="url(#gAmber)" dot={{ r: 4, fill: C.amber, stroke: C.bg, strokeWidth: 2 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </SCard>

          <SCard>
            <SLabel>기본 회복 vs 적극 회복</SLabel>
            <div style={{ fontSize: 12, color: C.text2, lineHeight: 1.6, marginBottom: 14 }}>적극 회복: 다음날 250kcal 줄이기 + 40분 빠르게 걷기</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
              {[
                { label: '기본 회복 (3일 후)', val: sim.data.find(d => d.label === '3일후')?.w, color: C.text },
                { label: '적극 회복 (3일 후)', val: adjSim?.data.find(d => d.label === '3일후')?.w, color: C.blue },
              ].map(item => (
                <div key={item.label} style={{ background: C.surface2, borderRadius: 14, padding: '14px' }}>
                  <SLabel mb={4}>{item.label}</SLabel>
                  <div style={{ fontSize: 26, fontWeight: 900, color: item.color, fontVariantNumeric: 'tabular-nums' }}>{item.val?.toFixed(2)}</div>
                  <div style={{ fontSize: 10, color: C.text3 }}>kg</div>
                </div>
              ))}
            </div>
            {recoveryDiff > 0 && (
              <div style={{ background: C.blueDim, border: `1px solid ${C.border2}`, borderRadius: 12, padding: '12px 14px', fontSize: 13, color: C.text2, lineHeight: 1.6 }}>
                이 작은 노력만으로 3일 뒤 체중을 <b style={{ color: C.blue }}>{recoveryDiff.toFixed(2)} kg</b> 낮출 수 있어요.
              </div>
            )}
          </SCard>
        </>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// ANALYSIS TAB
// ═══════════════════════════════════════════════════════════
function AnalysisTab({ weightLog, meals, dailyRecords, tdee, avgIntake, personalization }) {
  const compareData = useMemo(() => {
    if (weightLog.length < 2) return null;
    const sorted = [...weightLog].sort((a, b) => a.date.localeCompare(b.date));
    const start = sorted[0];
    const startDate = parseLocalDate(start.date);
    return sorted.map(log => {
      const days = Math.round((parseLocalDate(log.date) - startDate) / 86400000);
      const exp = parseFloat(projectWeight(start.weight, avgIntake - tdee, days).toFixed(2));
      return { date: log.date.slice(5), actual: parseFloat(log.weight.toFixed(2)), expected: exp, diff: parseFloat((log.weight - exp).toFixed(2)) };
    });
  }, [weightLog, avgIntake, tdee]);

  const mealStats = useMemo(() => ({
    delivery: meals.filter(m => m.category === 'd').length,
    dineout: meals.filter(m => m.category === 'o').length,
    total: meals.length,
  }), [meals]);

  const ctxStats = useMemo(() => ({
    bloating: dailyRecords.filter(r => r.bloating).length,
    alcohol: dailyRecords.filter(r => r.alcohol).length,
    lowSleep: dailyRecords.filter(r => Number(r.sleepHours) > 0 && Number(r.sleepHours) < 6).length,
    total: dailyRecords.length,
  }), [dailyRecords]);

  const lastDiff = compareData ? compareData[compareData.length - 1]?.diff : null;

  const META_MSG = {
    high: '실제 체중 반응이 예상보다 더디게 줄고 있어요. 섭취량이 과소 기록되었거나 대사가 느린 경향일 수 있어요.',
    low: '실제 체중이 예상보다 빠르게 반응하고 있어요. 대사가 활발하거나 기록이 보수적일 수 있어요.',
    normal: '예상치와 실제 체중이 비교적 비슷하게 흘러가고 있어요.',
  };

  return (
    <div style={{ padding: '0 16px 24px' }}>
      <SCard style={{ padding: '16px 8px 16px 0' }}>
        <div style={{ padding: '0 8px 10px 12px' }}>
          <SLabel color={C.lime}>예상 vs 실제 체중</SLabel>
          {compareData === null && (
            <div style={{ fontSize: 13, color: C.text2, padding: '12px 0' }}>체중 기록이 2개 이상 쌓이면 예측과 실제를 비교할 수 있어요.</div>
          )}
        </div>
        {compareData && (
          <div style={{ height: 220 }}>
            <ResponsiveContainer>
              <LineChart data={compareData} margin={{ top: 4, right: 14, left: 0, bottom: 0 }}>
                <CartesianGrid stroke={C.border} strokeDasharray="4 4" />
                <XAxis dataKey="date" stroke={C.text3} fontSize={9} />
                <YAxis stroke={C.text3} fontSize={10} domain={['auto', 'auto']} tickFormatter={v => `${v}kg`} width={44} />
                <Tooltip {...TOOLTIP_STYLE} formatter={(v, name) => [`${v} kg`, name]} />
                <Line type="monotone" dataKey="expected" stroke={C.text3} strokeWidth={2} strokeDasharray="5 4" dot={false} name="예상" />
                <Line type="monotone" dataKey="actual" stroke={C.lime} strokeWidth={3} dot={{ r: 4, fill: C.lime, stroke: C.bg, strokeWidth: 2 }} name="실제" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
        {lastDiff !== null && (
          <div style={{ padding: '12px 12px 0' }}>
            <div style={{ fontSize: 13, color: C.text2, lineHeight: 1.6 }}>
              오차: <b style={{ color: Math.abs(lastDiff) < 0.3 ? C.lime : C.amber }}>{lastDiff > 0 ? '+' : ''}{lastDiff} kg</b>
              {'  '}{Math.abs(lastDiff) < 0.3 ? '예측이 꽤 정확해요.' : lastDiff > 0 ? '실제가 더 높아요.' : '실제가 더 낮아요.'}
            </div>
          </div>
        )}
      </SCard>

      {personalization && (
        <SCard accentColor={C.blue}>
          <SLabel color={C.blue}>개인화 패턴 분석</SLabel>
          <p style={{ fontSize: 13, color: C.text2, lineHeight: 1.6, margin: '0 0 14px' }}>
            {META_MSG[personalization.metabolismTag]}
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {[
              { label: '대사량 보정', val: `${personalization.adjKcal > 0 ? '-' : '+'}${Math.abs(personalization.adjKcal)} kcal`, color: C.blue },
              { label: '회복 속도', val: personalization.recoverySpeed === 'fast' ? '빠름' : personalization.recoverySpeed === 'slow' ? '느림' : '보통', color: C.blue },
            ].map(item => (
              <div key={item.label} style={{ background: C.surface2, borderRadius: 12, padding: '12px 14px' }}>
                <SLabel mb={3}>{item.label}</SLabel>
                <div style={{ fontSize: 15, fontWeight: 800, color: item.color }}>{item.val}</div>
              </div>
            ))}
          </div>
        </SCard>
      )}

      <SCard>
        <SLabel>최근 생활 패턴 ({ctxStats.total}일 기록)</SLabel>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
          {[
            { label: '음주일', val: ctxStats.alcohol, icon: '🍺', warn: ctxStats.alcohol > 3 },
            { label: '붓기', val: ctxStats.bloating, icon: '💧', warn: ctxStats.bloating > 3 },
            { label: '수면 부족', val: ctxStats.lowSleep, icon: '😴', warn: ctxStats.lowSleep > 2 },
          ].map(item => (
            <div key={item.label} style={{ background: item.warn ? C.amberDim : C.surface2, border: `1px solid ${item.warn ? C.amber : C.border}`, borderRadius: 14, padding: '12px', textAlign: 'center' }}>
              <div style={{ fontSize: 20 }}>{item.icon}</div>
              <div style={{ fontSize: 22, fontWeight: 900, color: item.warn ? C.amber : C.text, fontVariantNumeric: 'tabular-nums' }}>{item.val}</div>
              <div style={{ fontSize: 10, color: C.text3 }}>{item.label}</div>
            </div>
          ))}
        </div>
      </SCard>

      <SCard>
        <SLabel>식사 기록 분석 (총 {mealStats.total}회)</SLabel>
        <div style={{ display: 'grid', gap: 10 }}>
          {[
            { label: '배달', count: mealStats.delivery, color: C.red },
            { label: '외식', count: mealStats.dineout, color: C.amber },
            { label: '집밥', count: mealStats.total - mealStats.delivery - mealStats.dineout, color: C.lime },
          ].map(item => (
            <div key={item.label}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                <span style={{ color: C.text2 }}>{item.label}</span>
                <span style={{ color: item.color, fontWeight: 700 }}>{item.count}회 {mealStats.total ? `(${Math.round(item.count / mealStats.total * 100)}%)` : ''}</span>
              </div>
              <div style={{ height: 6, background: C.border2, borderRadius: 3, overflow: 'hidden' }}>
                <div style={{ width: `${mealStats.total ? Math.round(item.count / mealStats.total * 100) : 0}%`, height: '100%', background: item.color, borderRadius: 3 }} />
              </div>
            </div>
          ))}
        </div>
        {mealStats.delivery + mealStats.dineout > mealStats.total * 0.5 && mealStats.total > 0 && (
          <div style={{ marginTop: 12, fontSize: 12, color: C.amber, background: C.amberDim, borderRadius: 10, padding: '10px 12px' }}>
            배달/외식 비중이 높아 섭취량이 실제보다 낮게 기록될 수 있어요.
          </div>
        )}
      </SCard>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// TAB BAR ICONS
// ═══════════════════════════════════════════════════════════
const TAB_ICONS = {
  home: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" /><polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  ),
  record: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  ),
  predict: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </svg>
  ),
  sim: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  ),
  analysis: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  ),
};

const TABS = [
  { key: 'home', label: '홈' },
  { key: 'record', label: '기록' },
  { key: 'predict', label: '예측' },
  { key: 'sim', label: '시뮬' },
  { key: 'analysis', label: '분석' },
];

// ═══════════════════════════════════════════════════════════
// MAIN APP
// ═══════════════════════════════════════════════════════════
export default function App() {
  const [tab, setTab] = useState('home');
  const [profile, setProfile] = useLS('wp_profile', { age: 28, height: 168, weight: 65, gender: 'female', bodyFat: 23 });
  const [routine, setRoutine] = useLS('wp_routine', { activityLevel: 'light', exercises: [] });
  const [meals, setMeals] = useLS('wp_meals', []);
  const [weightLog, setWeightLog] = useLS('wp_weightLog', []);
  const [dailyRecords, setDailyRecords] = useLS('wp_dailyRecords', []);
  const [goal, setGoal] = useLS('wp_goal', { targetWeight: 60, targetDays: 90 });
  const [cheatItems, setCheatItems] = useLS('wp_cheatItems', []);

  const today = todayStr();

  const bmr = useMemo(() => calcBMR(profile), [profile]);
  const tdeeNoEx = useMemo(() => calcTDEE(bmr, routine.activityLevel, [], profile.weight), [bmr, routine.activityLevel, profile.weight]);
  const tdee = useMemo(() => calcTDEE(bmr, routine.activityLevel, routine.exercises, profile.weight), [bmr, routine.activityLevel, routine.exercises, profile.weight]);
  const exerciseBonus = tdee - tdeeNoEx;

  const todayMeals = useMemo(() => meals.filter(m => m.date === today), [meals, today]);
  const todayIntake = useMemo(() => todayMeals.reduce((s, m) => s + m.calories, 0), [todayMeals]);
  const todayBalance = todayIntake - tdee;
  const nextWeekWeight = useMemo(() => parseFloat((profile.weight + (todayBalance * 7) / KCAL_PER_KG).toFixed(2)), [profile.weight, todayBalance]);

  const avgIntake = useMemo(() => {
    const recent = getRecentDates(7);
    const totals = recent.map(d => meals.filter(m => m.date === d).reduce((s, m) => s + m.calories, 0));
    const nonZero = totals.filter(v => v > 0);
    return nonZero.length ? Math.round(nonZero.reduce((s, v) => s + v, 0) / nonZero.length) : tdee;
  }, [meals, tdee]);

  const personalization = useMemo(() => computePersonalization({ weightLog, avgIntake, tdee }), [weightLog, avgIntake, tdee]);

  const suggestions = useMemo(() => {
    const secondary = [];
    const todayHasSodium = todayMeals.some(m => m.sodiumHigh);
    if (todayHasSodium) secondary.push('sugWaterRetention');
    if (routine.exercises.length === 0) secondary.push('sugAddWorkout');
    let primary = 'sugApproxLogging';
    if (todayBalance > 300) primary = 'sugLighterDinner';
    else if (meals.length > 7) primary = 'sugSteadyPattern';
    return { primary, secondary };
  }, [todayMeals, todayBalance, routine.exercises, meals]);

  return (
    <div style={{ minHeight: '100vh', background: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px 0' }}>
      {/* Phone frame on desktop, full width on mobile */}
      <div style={{
        width: '100%', maxWidth: 430,
        background: C.bg, borderRadius: 0,
        position: 'relative', overflow: 'hidden',
        minHeight: '100vh',
        display: 'flex', flexDirection: 'column',
      }}>
        {/* Header */}
        <div style={{ padding: '52px 16px 0', background: C.bg, flexShrink: 0 }}>
          <div style={{ fontSize: 22, fontWeight: 900, color: C.text, letterSpacing: '-0.02em', marginBottom: 2 }}>체중 예측 시뮬레이터</div>
          <div style={{ fontSize: 12, color: C.text3, marginBottom: 16 }}>{today}</div>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: 'auto', paddingTop: 8 }}>
          {tab === 'home' && (
            <HomeTab
              profile={profile} setProfile={setProfile}
              routine={routine} setRoutine={setRoutine}
              bmr={bmr} tdee={tdee}
              todayIntake={todayIntake} todayBalance={todayBalance}
              nextWeekWeight={nextWeekWeight} exerciseBonus={exerciseBonus}
              suggestions={suggestions} personalization={personalization}
              onNavigate={setTab}
            />
          )}
          {tab === 'record' && (
            <RecordTab
              todayDate={today} tdee={tdee}
              profile={profile} setProfile={setProfile}
              routine={routine}
              meals={meals} setMeals={setMeals}
              weightLog={weightLog} setWeightLog={setWeightLog}
              dailyRecords={dailyRecords} setDailyRecords={setDailyRecords}
            />
          )}
          {tab === 'predict' && (
            <PredictTab
              profile={profile} tdee={tdee} tdeeNoEx={tdeeNoEx}
              avgIntake={avgIntake} goal={goal} setGoal={setGoal}
              personalization={personalization}
            />
          )}
          {tab === 'sim' && (
            <SimTab
              profile={profile} tdee={tdee} avgIntake={avgIntake}
              cheatItems={cheatItems} setCheatItems={setCheatItems}
              personalization={personalization}
            />
          )}
          {tab === 'analysis' && (
            <AnalysisTab
              weightLog={weightLog} meals={meals}
              dailyRecords={dailyRecords} tdee={tdee}
              avgIntake={avgIntake} personalization={personalization}
            />
          )}
        </div>

        {/* Bottom tab bar */}
        <div style={{
          flexShrink: 0,
          display: 'flex', background: C.surface,
          borderTop: `1px solid ${C.border}`,
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        }}>
          {TABS.map(t => {
            const active = tab === t.key;
            return (
              <button key={t.key} onClick={() => setTab(t.key)} style={{
                flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                padding: '10px 0 8px', background: 'none', border: 'none', cursor: 'pointer',
                color: active ? C.lime : C.text3, fontFamily: 'inherit', gap: 3,
                transition: 'color 0.15s',
              }}>
                {TAB_ICONS[t.key]}
                <span style={{ fontSize: 10, fontWeight: active ? 700 : 500 }}>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
