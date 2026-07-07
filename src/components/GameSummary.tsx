/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Award, RefreshCw, Star, BarChart3, Info, Landmark, 
  CheckCircle2, AlertTriangle, Bomb, Zap, ChevronRight
} from 'lucide-react';
import { GameStats, ObjectType } from '../types';
import { OBJECT_CONFIGS } from '../utils/gameData';
import { ObjectIcon } from './GameIntro';
import { audio } from '../utils/audio';

interface GameSummaryProps {
  stats: GameStats;
  onRestart: () => void;
}

export default function GameSummary({ stats, onRestart }: GameSummaryProps) {
  const { score, totalGoodSliced, totalBadSliced, totalBombsHit, maxCombo, reachedFrenzyCount } = stats;

  // 決定稱號與描述
  let title = '';
  let badgeColor = '';
  let description = '';
  let emoji = '🐑';

  if (score < 500) {
    title = '糊塗繳稅小肥羊';
    badgeColor = 'from-rose-500 to-orange-600 shadow-rose-500/30';
    description = '哎呀！地主的自用住宅被課了一般稅率，多繳了大筆血汗錢！記得在 9/22 申請截止日前，辦理好戶籍登記並提出申請啊！';
    emoji = '🐑';
  } else if (score < 900) {
    title = '精明省稅見習地主';
    badgeColor = 'from-blue-500 to-indigo-600 shadow-blue-500/30';
    description = '不錯喔！你已經掌握了大部分的自用住宅節稅知識，幫地主節省不少地價稅了。再多練習幾次，你也能成為省稅達人！';
    emoji = '🏡';
  } else {
    title = '精明省稅土地公';
    badgeColor = 'from-amber-400 via-yellow-500 to-amber-600 shadow-yellow-500/40';
    description = '太厲害了！你對地價稅自住規定瞭若指掌，出手快、狠、準，完美幫地主將稅率降至千分之二！';
    emoji = '👑';
  }

  const handleRestart = () => {
    audio.playStamp();
    onRestart();
  };

  return (
    <div id="game-summary-screen" className="relative w-full max-w-3xl mx-auto my-2 md:my-4 bg-white/95 rounded-3xl p-6 md:p-8 border-4 border-cyan-200 text-cyan-900 shadow-2xl overflow-y-auto max-h-[98%] md:max-h-[92vh] backdrop-blur-md">
      {/* 炫麗裝飾光暈 */}
      <div className="absolute top-0 right-1/4 w-72 h-72 bg-amber-300/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-1/4 w-80 h-80 bg-emerald-300/20 rounded-full blur-3xl pointer-events-none" />

      {/* 結算頂部 */}
      <div className="text-center relative z-10 mb-6">
        <Award className="w-16 h-16 mx-auto text-amber-500 mb-2 animate-bounce" />
        <h1 className="text-3xl md:text-4xl font-black tracking-tight text-cyan-800">
          挑戰結算
        </h1>
        <p className="text-cyan-600 text-sm mt-1 font-bold">恭喜完成 45 秒自用住宅節稅手速考驗！</p>
      </div>

      {/* 得分與稱號 */}
      <div className="bg-cyan-50/70 rounded-2xl p-6 border-4 border-cyan-200 text-center mb-6 relative z-10 shadow-lg">
        <p className="text-xs text-cyan-700/80 tracking-widest uppercase font-extrabold mb-1">最終挑戰得分</p>
        <div className="text-5xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-600 tracking-tight mb-4">
          {score.toLocaleString()} 分
        </div>

        {/* 稱號 Badge */}
        <div className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r ${badgeColor} text-white font-black text-lg md:text-xl shadow-lg border-2 border-white/40 mb-4`}>
          <span>{emoji}</span>
          <span>稱號：【{title}】</span>
        </div>

        <p className="text-cyan-700 text-sm max-w-xl mx-auto leading-relaxed px-2 font-bold">
          {description}
        </p>
      </div>

      {/* 數據統計與明細 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6 relative z-10">
        {/* 左側：核心數據 */}
        <div className="bg-emerald-50/50 rounded-2xl p-5 border-4 border-emerald-200 shadow-md">
          <h2 className="text-emerald-800 font-extrabold mb-4 flex items-center gap-2 text-sm md:text-base border-b border-emerald-200 pb-2">
            <BarChart3 className="w-4 h-4 text-emerald-600" /> 節稅成果統計
          </h2>
          <div className="space-y-3">
            <div className="flex justify-between items-center text-sm py-1">
              <span className="text-cyan-800/90 font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" /> 切中節稅物件
              </span>
              <span className="font-black text-emerald-600">{totalGoodSliced} 次</span>
            </div>
            <div className="flex justify-between items-center text-sm py-1">
              <span className="text-cyan-800/90 font-bold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-500" /> 誤切一般/增稅陷阱
              </span>
              <span className="font-black text-rose-500">{totalBadSliced} 次</span>
            </div>
            <div className="flex justify-between items-center text-sm py-1">
              <span className="text-cyan-800/90 font-bold flex items-center gap-2">
                <Bomb className="w-4 h-4 text-purple-600" /> 觸發囤房稅炸彈
              </span>
              <span className="font-black text-purple-600">{totalBombsHit} 次</span>
            </div>
            <div className="flex justify-between items-center text-sm py-1 border-t-2 border-emerald-100 pt-2">
              <span className="text-cyan-800/90 font-bold flex items-center gap-2">
                <Star className="w-4 h-4 text-amber-500" /> 最高連續 Combo
              </span>
              <span className="font-black text-amber-500">{maxCombo} 連斬！</span>
            </div>
            <div className="flex justify-between items-center text-sm py-1">
              <span className="text-cyan-800/90 font-bold flex items-center gap-2">
                <Zap className="w-4 h-4 text-yellow-500 animate-pulse" /> 進入公益出租人優惠時段
              </span>
              <span className="font-black text-yellow-500">{reachedFrenzyCount} 次</span>
            </div>
          </div>
        </div>

        {/* 右側：明細細項 */}
        <div className="bg-cyan-50/50 rounded-2xl p-5 border-4 border-cyan-200 shadow-md overflow-y-auto max-h-[220px] scrollbar-thin">
          <h2 className="text-cyan-800 font-extrabold mb-3 flex items-center gap-2 text-sm md:text-base border-b border-cyan-200 pb-2">
            📊 物件切除明細
          </h2>
          <div className="space-y-2">
            {Object.keys(OBJECT_CONFIGS).map((key) => {
              const type = key as ObjectType;
              const cfg = OBJECT_CONFIGS[type];
              const count = stats.slicedCount[type] || 0;
              if (count === 0 && cfg.isSpecial) return null; // 沒切過的特殊物件就不顯示
              
              return (
                <div key={type} className="flex justify-between items-center text-xs p-1.5 rounded bg-white border border-cyan-100">
                  <div className="flex items-center gap-2">
                    <span className={`p-1 rounded bg-gradient-to-br ${cfg.isGood ? 'from-emerald-500/20 to-teal-500/20 text-emerald-600' : 'from-rose-500/20 to-red-500/20 text-rose-600'} border ${cfg.isGood ? 'border-emerald-300' : 'border-rose-300'}`}>
                      <ObjectIcon name={cfg.iconName} className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-cyan-800 font-bold">{cfg.name}</span>
                  </div>
                  <span className="font-black text-cyan-900">{count} 個</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 地價稅節稅超重要小知識卡 */}
      <div className="bg-gradient-to-r from-cyan-100/60 via-blue-50/80 to-emerald-50/80 rounded-2xl p-5 border-4 border-cyan-200 mb-8 relative z-10 shadow-lg">
        <h2 className="text-cyan-800 font-black mb-3 flex items-center gap-2 text-sm md:text-base">
          <Info className="w-4 h-4 text-cyan-700" /> 💡 租稅法規科普：地價稅自用住宅用地
        </h2>
        <ul className="text-xs text-cyan-700 font-bold space-y-2.5 leading-relaxed list-none pl-1">
          <li className="flex gap-2 items-start">
            <ChevronRight className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
            <span>
              <strong>稅率差 5 倍：</strong>自用住宅用地稅率為 <span className="text-emerald-600 font-black">千分之二</span>，而一般用地稅率為 <span className="text-amber-600 font-black">10‰ 至 55‰</span> 累進課徵，節稅效果高達 5 倍以上！
            </span>
          </li>
          <li className="flex gap-2 items-start">
            <ChevronRight className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
            <span>
              <strong>關鍵期限 9/22：</strong>地價稅每年 11 月開徵。若要當年適用優惠，必須在 <span className="text-amber-600 font-black">9 月 22 日前</span> 提出申請。若逾期申請，則只能自「隔年」起適用。
            </span>
          </li>
          <li className="flex gap-2 items-start">
            <ChevronRight className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
            <span>
              <strong>核心三大條件：</strong>(1) <strong>「無出租、無營業」</strong>之住宅用房地；(2) 土地所有權人、配偶或直系親屬<strong>「辦竣戶籍登記」</strong>；(3) 面積限制（都市土地300平方公尺、非都市土地700平方公尺以內）。
            </span>
          </li>
        </ul>
      </div>

      {/* 底部按鈕 */}
      <div className="text-center pt-4 relative z-10 border-t-2 border-cyan-100 flex flex-col md:flex-row items-center justify-center gap-4">
        <button
          id="btn-restart-game"
          onClick={handleRestart}
          className="w-full md:w-auto px-10 py-4 bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 rounded-xl font-black text-cyan-950 transition-all shadow-lg border-b-4 border-amber-600 hover:scale-105 active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
        >
          <RefreshCw className="w-5 h-5 animate-spin-slow" />
          再戰一次，衝高分數！
        </button>
        <div className="text-xs text-cyan-700 font-black mt-2 md:mt-0 flex items-center gap-1.5 bg-cyan-100/60 px-4 py-2 rounded-full border border-cyan-200/50 shadow-sm">
          <Landmark className="w-3.5 h-3.5 text-cyan-800" />
          千分之二 優惠稅率，地主守護者就是你！
        </div>
      </div>
    </div>
  );
}
