/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';
import { 
  Info, 
  TrendingDown, 
  Eye, 
  ShieldCheck, 
  AlertCircle,
  BookOpen,
  ExternalLink,
  CheckCircle2,
  Users
} from 'lucide-react';
import { motion } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Utility for tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface DataPoint {
  age: number;
  standard: number;
  controlled: number;
}

const REFERENCES = [
  {
    title: "MiYOSMART (D.I.M.S. 기술)",
    study: "Lam et al. (2020) - 2년 임상 연구",
    result: "근시 진행 59% 억제, 안축장 성장 60% 억제",
    description: "• 대한민국 식품의약품안전처(MFDS) 의료기기 허가 완료\n• 주변부 탈초점 기술을 이용한 비침습적 근시 관리 솔루션",
    link: "https://pubmed.ncbi.nlm.nih.gov/31142465/"
  },
  {
    title: "Stellest (H.A.L.T. 기술)",
    study: "Bao et al. (2021) - 2년 임상 연구",
    result: "매일 12시간 착용 시 근시 진행 평균 67% 억제",
    description: "• 대한민국 식품의약품안전처(MFDS) 의료기기 허가 완료\n• 고비구면 렌즈렛 기술을 통한 근시 진행 억제 효과 입증",
    link: "https://pubmed.ncbi.nlm.nih.gov/33714243/"
  },
  {
    title: "유전적 요인 (Parental Myopia)",
    study: "Jones et al. (2007) - CLEERE Study",
    result: "부모 모두 근시일 경우 자녀 근시 위험 약 5배 증가",
    link: "https://pubmed.ncbi.nlm.nih.gov/17652732/"
  },
  {
    title: "연간 예상 진행도 분류 기준",
    study: "소아 안과 임상 지침 및 COMET 연구 기반",
    result: "연령 및 환경 요인에 따른 4단계 분류",
    description: "• 낮음(0.5D): 안정화 단계, 유전적 위험이 낮고 야외 활동이 풍부한 경우\n• 보통(0.75D): 초등(6~12세) 표준 진행 속도, 임상 시험 대조군 평균치\n• 높음(1.0D): 빠른 진행군(Fast Progressor), 부모 근시/근거리 작업 영향\n• 매우 높음(1.25D): 급격한 진행, 10세 미만 조기 발병 또는 강한 유전 요인",
    link: "https://pubmed.ncbi.nlm.nih.gov/11328631/"
  }
];

export default function App() {
  const [startAge, setStartAge] = useState<number>(8);
  const [currentDiopters, setCurrentDiopters] = useState<number>(-2.0);
  const [progressionRate, setProgressionRate] = useState<number>(0.75); // Base Diopters per year
  const [parentalMyopia, setParentalMyopia] = useState<'none' | 'one' | 'both'>('none');

  // Calculate projected progression based on clinical averages and genetic factors
  const data = useMemo(() => {
    const points: DataPoint[] = [];
    const endAge = 18;
    const controlEffectiveness = 0.60; 

    // Genetic multiplier based on Jones et al. (2007) and Mutti et al. (2002)
    // Children with myopic parents tend to have faster progression and earlier onset.
    const geneticMultiplier = {
      none: 1.0,
      one: 1.2,
      both: 1.4
    }[parentalMyopia];

    let currentStandard = currentDiopters;
    let currentControlled = currentDiopters;

    for (let age = startAge; age <= endAge; age++) {
      points.push({
        age,
        standard: Math.round(currentStandard * 100) / 100,
        controlled: Math.round(currentControlled * 100) / 100,
      });

      // Natural slowing of progression with age (Grosvenor et al.)
      const ageFactor = age < 12 ? 1.0 : age < 15 ? 0.7 : 0.3;
      const baseYearlyProgression = progressionRate * ageFactor * geneticMultiplier;

      currentStandard -= baseYearlyProgression;
      currentControlled -= baseYearlyProgression * (1 - controlEffectiveness);
    }

    return points;
  }, [startAge, currentDiopters, progressionRate, parentalMyopia]);

  const finalStandard = data[data.length - 1]?.standard || 0;
  const finalControlled = data[data.length - 1]?.controlled || 0;
  const difference = Math.abs(finalStandard - finalControlled);

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-slate-900 font-sans selection:bg-indigo-100 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-1.5 rounded-lg">
              <Eye className="text-white w-5 h-5" />
            </div>
            <h1 className="font-semibold text-lg tracking-tight">근시억제 안경렌즈 시뮬레이터 <span className="text-xs font-normal text-slate-400 ml-2">v2.2 (식약처 허가 반영)</span></h1>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-sm text-slate-500">
            <span className="flex items-center gap-1"><ShieldCheck className="w-4 h-4 text-emerald-500" /> MiYOSMART (식약처 허가)</span>
            <span className="flex items-center gap-1"><ShieldCheck className="w-4 h-4 text-emerald-500" /> Stellest (식약처 허가)</span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Controls Panel */}
          <div className="lg:col-span-4 space-y-6">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                  <Info className="w-4 h-4" /> 시뮬레이션 설정
                </h2>
                <button 
                  onClick={() => {
                    setStartAge(8);
                    setCurrentDiopters(-2.0);
                    setProgressionRate(0.75);
                    setParentalMyopia('none');
                  }}
                  className="text-[10px] font-bold text-indigo-600 hover:text-indigo-700 uppercase tracking-tighter"
                >
                  초기화
                </button>
              </div>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    현재 나이 (만)
                  </label>
                  <input 
                    type="range" 
                    min="5" 
                    max="15" 
                    step="1"
                    value={startAge}
                    onChange={(e) => setStartAge(Number(e.target.value))}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                  />
                  <div className="flex justify-between text-xs text-slate-500 mt-2">
                    <span>5세</span>
                    <span className="font-bold text-indigo-600 text-sm">{startAge}세</span>
                    <span>15세</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    현재 시력 (디옵터)
                  </label>
                  <div className="relative">
                    <input 
                      type="number" 
                      step="0.25"
                      max="0"
                      value={currentDiopters}
                      onChange={(e) => setCurrentDiopters(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-lg font-medium focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 font-medium">D</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                    <Users className="w-4 h-4 text-slate-400" /> 부모님 근시 여부
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['none', 'one', 'both'] as const).map((type) => (
                      <button
                        key={type}
                        onClick={() => setParentalMyopia(type)}
                        className={cn(
                          "py-2 px-1 text-xs font-semibold rounded-xl border transition-all",
                          parentalMyopia === type 
                            ? "bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-100" 
                            : "bg-white border-slate-200 text-slate-500 hover:border-indigo-300"
                        )}
                      >
                        {type === 'none' ? '없음' : type === 'one' ? '한 분' : '두 분'}
                      </button>
                    ))}
                  </div>
                  <p className="text-[10px] text-slate-400 mt-2 leading-relaxed">
                    * 부모가 근시일 경우 자녀의 근시 진행 속도가 더 빠를 수 있습니다.
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    연간 예상 진행도 (기본)
                  </label>
                  <select 
                    value={progressionRate}
                    onChange={(e) => setProgressionRate(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 font-medium focus:ring-2 focus:ring-indigo-500 outline-none appearance-none"
                  >
                    <option value={0.5}>낮음 (0.50D / 년) - 완만한 진행</option>
                    <option value={0.75}>보통 (0.75D / 년) - 평균적 속도</option>
                    <option value={1.0}>높음 (1.00D / 년) - 빠른 진행</option>
                    <option value={1.25}>매우 높음 (1.25D / 년) - 급격한 진행</option>
                  </select>
                  <p className="text-[10px] text-slate-400 mt-2 leading-relaxed">
                    * 만 6~12세 평균 진행도는 약 0.75D/년 입니다.
                  </p>
                </div>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-indigo-900 p-6 rounded-2xl text-white shadow-lg shadow-indigo-200"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="bg-white/20 p-2 rounded-lg">
                    <TrendingDown className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold">임상 기반 예측 결과</h3>
                </div>
                {/* Risk Badge */}
                <div className={cn(
                  "px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider",
                  finalControlled <= -6 ? "bg-red-500 text-white" : 
                  finalControlled <= -3 ? "bg-amber-500 text-white" : "bg-emerald-500 text-white"
                )}>
                  {finalControlled <= -6 ? "고도근시 위험" : finalControlled <= -3 ? "중등도 근시" : "경도 근시"}
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <p className="text-indigo-200 text-xs uppercase tracking-widest mb-1">18세 예상 시력 보존</p>
                  <p className="text-3xl font-bold">+{difference.toFixed(2)}D <span className="text-sm font-normal opacity-70">이득</span></p>
                </div>
                <div className="h-px bg-white/10" />
                <p className="text-sm text-indigo-100 leading-relaxed">
                  {finalStandard <= -6 && finalControlled > -6 
                    ? "억제 렌즈 사용 시 성인이 되었을 때 고도 근시(-6D)로 진행되는 것을 막을 수 있을 것으로 예측됩니다."
                    : "임상 연구에 따르면, 억제 렌즈는 일반 안경 대비 근시 진행을 평균 60% 늦추어 눈 건강을 보호합니다."}
                </p>
              </div>
            </motion.div>
          </div>

          {/* Chart Panel */}
          <div className="lg:col-span-8 space-y-6">
            <motion.div 
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-200 h-full flex flex-col"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-slate-900">시력 변화 예측 그래프</h2>
                  <p className="text-slate-500 text-sm mt-1">임상 데이터 및 유전 요인(Jones et al.) 기반 시뮬레이션</p>
                </div>
                <div className="flex items-center gap-4 text-xs font-semibold">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-slate-300" />
                    <span className="text-slate-500">일반 안경</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-indigo-600" />
                    <span className="text-indigo-600">억제 렌즈</span>
                  </div>
                </div>
              </div>

              <div className="flex-grow min-h-[400px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorControlled" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis 
                      dataKey="age" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#94a3b8', fontSize: 12 }}
                      dy={10}
                      label={{ value: '나이 (세)', position: 'insideBottomRight', offset: -5, fill: '#94a3b8', fontSize: 10 }}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#94a3b8', fontSize: 12 }}
                      domain={['auto', 0]}
                      label={{ value: '디옵터 (D)', angle: -90, position: 'insideLeft', fill: '#94a3b8', fontSize: 10, offset: 10 }}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        borderRadius: '16px', 
                        border: 'none', 
                        boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                        padding: '12px'
                      }}
                      itemStyle={{ fontSize: '13px', fontWeight: 600 }}
                      labelStyle={{ marginBottom: '4px', color: '#64748b', fontWeight: 700 }}
                      formatter={(value: number) => [`${value.toFixed(2)} D`, '']}
                      labelFormatter={(label) => `${label}세`}
                    />
                    {/* High Myopia Threshold Line (-6.0D) */}
                    <Area 
                      type="monotone"
                      dataKey={() => -6.0}
                      stroke="#f87171"
                      strokeWidth={1}
                      strokeDasharray="3 3"
                      fill="transparent"
                      name="고도 근시 기준 (-6.0D)"
                    />
                    <Area 
                      type="monotone" 
                      dataKey="controlled" 
                      stroke="#4f46e5" 
                      strokeWidth={3}
                      fillOpacity={1} 
                      fill="url(#colorControlled)" 
                      name="억제 렌즈 사용 시"
                    />
                    <Area 
                      type="monotone" 
                      dataKey="standard" 
                      stroke="#cbd5e1" 
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      fill="transparent"
                      name="일반 안경 사용 시"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <p className="text-xs text-slate-400 font-bold uppercase mb-1">일반 안경 착용 시 (18세)</p>
                  <p className={cn(
                    "text-xl font-bold",
                    finalStandard <= -6 ? "text-red-500" : "text-slate-600"
                  )}>{finalStandard.toFixed(2)}D</p>
                </div>
                <div className="bg-indigo-50 p-4 rounded-2xl border border-indigo-100">
                  <p className="text-xs text-indigo-400 font-bold uppercase mb-1">억제 렌즈 착용 시 (18세)</p>
                  <p className={cn(
                    "text-xl font-bold",
                    finalControlled <= -6 ? "text-red-500" : "text-indigo-600"
                  )}>{finalControlled.toFixed(2)}D</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Scientific References Section */}
        <section className="mt-12 space-y-6">
          <div className="flex items-center gap-2 mb-2">
            <BookOpen className="w-5 h-5 text-indigo-600" />
            <h3 className="text-xl font-bold">근거 중심 데이터 (Scientific Evidence)</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {REFERENCES.map((ref, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="bg-white p-6 rounded-2xl border border-slate-200 hover:border-indigo-300 transition-colors group"
              >
                <div className="flex justify-between items-start mb-4">
                  <h4 className="font-bold text-lg text-slate-800">{ref.title}</h4>
                  <a href={ref.link} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-indigo-600 transition-colors">
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <span>{ref.study}</span>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <p className="text-sm font-semibold text-indigo-700">{ref.result}</p>
                    {ref.description && (
                      <div className="mt-2 pt-2 border-t border-slate-200/60">
                        <p className="text-[11px] text-slate-500 leading-relaxed whitespace-pre-line">
                          {ref.description}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Risk Analysis */}
        <section className="mt-8 bg-amber-50 border border-amber-100 p-6 rounded-2xl">
          <div className="flex items-start gap-4">
            <div className="bg-amber-100 p-2 rounded-lg">
              <AlertCircle className="text-amber-600 w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-amber-900 mb-1">왜 근시 억제가 중요한가요?</h4>
              <p className="text-sm text-amber-800 leading-relaxed">
                근시가 1디옵터만 낮아져도 근시성 황반변성 위험이 40% 감소하고, 망막 박리 위험이 30% 감소한다는 연구 결과(Bullimore et al., 2019)가 있습니다. 
                단순히 안경 도수를 낮추는 것이 아니라, 아이의 평생 눈 건강을 지키는 예방적 조치입니다.
              </p>
            </div>
          </div>
        </section>

        <footer className="mt-16 pt-8 border-t border-slate-200 text-center text-slate-400 text-xs">
          <p>© 2024 Myopia Control Vision Simulator. 본 시뮬레이션은 Lam et al. (2020) 및 Bao et al. (2021)의 임상 데이터를 바탕으로 한 예측 모델입니다. 실제 결과는 개인의 착용 시간, 생활 환경, 유전적 요인에 따라 다를 수 있습니다.</p>
        </footer>
      </main>
    </div>
  );
}
