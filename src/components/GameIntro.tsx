/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  FileText, CalendarRange, FileEdit, Milestone, 
  CalendarX, Signature, Store, Home, 
  AlarmClock, Bomb, Play, CheckCircle2, AlertTriangle, Zap, Landmark,
  Coins
} from 'lucide-react';
import { OBJECT_CONFIGS } from '../utils/gameData';
import { ObjectType } from '../types';
import { motion } from 'motion/react';
import { audio } from '../utils/audio';

// 圖示映射元件
export function ObjectIcon({ name, className = "w-6 h-6" }: { name: string; className?: string }) {
  switch (name) {
    case 'FileText': return <FileText className={className} />;
    case 'CalendarRange': return <CalendarRange className={className} />;
    case 'FileEdit': return <FileEdit className={className} />;
    case 'Milestone': return <Milestone className={className} />;
    case 'CalendarX': return <CalendarX className={className} />;
    case 'Signature': return <Signature className={className} />;
    case 'Store': return <Store className={className} />;
    case 'Home': return <Home className={className} />;
    case 'AlarmClock': return <AlarmClock className={className} />;
    case 'Coins': return <Coins className={className} />;
    case 'Bomb': return <Bomb className={className} />;
    default: return <FileText className={className} />;
  }
}

interface GameIntroProps {
  onStartGame: () => void;
}

export default function GameIntro({ onStartGame }: GameIntroProps) {
  const goodObjects = [
    ObjectType.HOUSEHOLD_REGISTER,
    ObjectType.CALENDAR_922,
    ObjectType.APPLICATION_FORM,
    ObjectType.PUBLIC_ALLEY
  ];

  const badObjects = [
    ObjectType.CALENDAR_923,
    ObjectType.RENTAL_CONTRACT,
    ObjectType.STORE_SIGNBOARD,
    ObjectType.VACANT_HOUSE
  ];

  const handleStart = () => {
    audio.playStamp();
    onStartGame();
  };

  return (
    <div id="game-intro-screen" className="relative w-full max-w-4xl mx-auto my-1 sm:my-2 bg-white/95 rounded-3xl p-6 md:p-8 border-4 border-cyan-200 text-cyan-900 shadow-2xl overflow-y-auto max-h-[96%] sm:max-h-[98%] md:max-h-full backdrop-blur-md">
      {/* 炫麗裝飾光暈 */}
      <div className="absolute top-0 left-1/4 w-72 h-72 bg-emerald-300/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-80 h-80 bg-amber-300/20 rounded-full blur-3xl pointer-events-none" />

      {/* 標題與地主故事 */}
      <div className="text-center relative z-10 mb-6">
        <h1 className="text-base min-[360px]:text-lg sm:text-2xl md:text-4xl font-black tracking-tight text-cyan-800 drop-shadow-sm mb-4">
          你能幫地主拿到<span className="text-amber-500">千分之二</span>的優惠稅率嗎？
        </h1>
        <p className="text-cyan-700 max-w-3xl sm:max-w-4xl mx-auto text-sm md:text-base leading-relaxed font-bold tracking-wide">
          地主有一筆土地，但被課了高達 <span className="text-emerald-600 font-black">千分之十稅率</span>的「一般用地地價稅」！
          如果能申請到 <span className="text-rose-500 font-black">千分之二優惠稅率</span>，就可以省下大筆稅金！
          請幫助地主在 <span className="text-amber-500 font-black">45 秒內</span>，快速消除所有<span className="text-rose-500 font-black">符合自住優惠稅率</span>的氣球，<span className="text-emerald-600 font-black">避開不符合優惠稅率</span>的氣球!
        </p>
      </div>

      {/* 開始按鈕與操作提示 (移到最上方方便點擊，不需過多滾動) */}
      <div className="text-center relative z-10 mb-8 pb-6 border-b-2 border-cyan-100 flex flex-col items-center">
        <button
          id="btn-start-game"
          onClick={handleStart}
          className="group relative px-12 py-5 bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 rounded-2xl font-black text-xl text-cyan-950 tracking-widest shadow-xl border-b-4 border-amber-600 transition-all duration-300 hover:scale-105 active:scale-95 hover:shadow-amber-400/40 flex items-center gap-3 cursor-pointer mb-4"
        >
          <Play className="w-6 h-6 fill-current animate-pulse text-cyan-950" />
          開始節稅挑戰！
        </button>
        <p className="text-xs text-cyan-700 font-black flex items-center gap-1.5 bg-cyan-100/60 px-5 py-2.5 rounded-full border border-cyan-200/50 shadow-sm max-w-full">
          🎮 <span className="text-cyan-800 shrink-0">玩法提示：</span> 點擊消除氣球！
        </p>
      </div>

      {/* 核心玩法規則說明 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 relative z-10">
        {/* 🟢 加分區 */}
        <div className="bg-emerald-50/70 rounded-2xl p-5 border-4 border-emerald-200 shadow-lg">
          <h2 className="text-emerald-700 font-black text-lg mb-4 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" /> 🟢 符合自住優惠（成功節稅）
          </h2>
          <div className="space-y-4">
            {goodObjects.map((type) => {
              const cfg = OBJECT_CONFIGS[type];
              return (
                <div key={type} className="flex gap-3 items-start p-3 rounded-xl bg-white border-2 border-emerald-100/80 shadow-sm hover:border-emerald-400 hover:shadow-md transition-all">
                  <div className={`p-2.5 rounded-xl bg-gradient-to-br ${cfg.color} text-slate-950 font-bold shrink-0 shadow-md`}>
                    <ObjectIcon name={cfg.iconName} className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-black text-cyan-800 text-sm md:text-base">{cfg.name}</h3>
                      <span className="text-emerald-600 font-black text-xs bg-emerald-100 px-2 py-0.5 rounded border border-emerald-200">+{cfg.score}分</span>
                    </div>
                    <p className="text-cyan-600 text-xs mt-1 font-semibold leading-normal">{cfg.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 🔴 扣分區 */}
        <div className="bg-rose-50/70 rounded-2xl p-5 border-4 border-rose-200 shadow-lg">
          <h2 className="text-rose-700 font-black text-lg mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-rose-600" /> 🔴 不符合自住優惠(無法節稅)
          </h2>
          <div className="space-y-4">
            {badObjects.map((type) => {
              const cfg = OBJECT_CONFIGS[type];
              return (
                <div key={type} className="flex gap-3 items-start p-3 rounded-xl bg-white border-2 border-rose-100/80 shadow-sm hover:border-rose-400 hover:shadow-md transition-all">
                  <div className={`p-2.5 rounded-xl bg-gradient-to-br ${cfg.color} text-white font-bold shrink-0 shadow-md`}>
                    <ObjectIcon name={cfg.iconName} className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-black text-cyan-800 text-sm md:text-base">{cfg.name}</h3>
                      <span className="text-rose-600 font-black text-xs bg-rose-100 px-2 py-0.5 rounded border border-rose-200">{cfg.score}分</span>
                    </div>
                    <p className="text-cyan-600 text-xs mt-1 font-semibold leading-normal">{cfg.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 🚀 特殊道具 */}
      <div className="bg-cyan-50/70 rounded-2xl p-5 border-4 border-cyan-200 mb-8 relative z-10 shadow-lg">
        <h2 className="text-cyan-800 font-black text-lg mb-4 flex items-center gap-2">
          <Zap className="w-5 h-5 text-amber-500 animate-bounce" /> 🚀 狂暴模式與特殊道具
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* 鬧鐘 */}
          <div className="flex gap-3 items-start p-4 rounded-xl bg-white border-2 border-cyan-100/80 shadow-sm hover:shadow-md transition-all">
            <div className="p-3 rounded-xl bg-gradient-to-br from-yellow-400 to-amber-500 text-slate-950 font-bold shrink-0 shadow-lg animate-pulse">
              <Coins className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-black text-amber-600 text-sm md:text-base flex items-center gap-2">
                公益出租人!有優惠! <span className="text-[10px] text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded border border-amber-200 font-black">9連擊觸發</span>
              </h3>
              <p className="text-cyan-700 text-xs mt-1 font-semibold leading-relaxed">
                在普通模式下，點擊加分項目達到 <span className="text-amber-500 font-black">9 連擊 (Combo 9)</span> 時自動啟動 <span className="text-amber-500 font-black">5 秒狂暴節稅時段</span>！此時只會掉落加分物件，背景音樂變快，手速狂飆分數瘋炸！
              </p>
            </div>
          </div>

          {/* 炸彈 */}
          <div className="flex gap-3 items-start p-4 rounded-xl bg-white border-2 border-cyan-100/80 shadow-sm hover:shadow-md transition-all">
            <div className="p-3 rounded-xl bg-gradient-to-br from-purple-800 to-violet-950 text-white font-bold shrink-0 shadow-lg border border-purple-500/30">
              <Bomb className="w-6 h-6 text-purple-400 animate-spin-slow" />
            </div>
            <div>
              <h3 className="font-black text-purple-700 text-sm md:text-base flex items-center gap-2">
                囤房非自住 <span className="text-[10px] text-purple-700 bg-purple-100 px-1.5 py-0.5 rounded border border-purple-200 font-black">禁止觸碰!</span>
              </h3>
              <p className="text-cyan-700 text-xs mt-1 font-semibold leading-relaxed">
                誤點直接 <span className="text-rose-500 font-black">扣除 200 分</span>，並使剩餘遊戲時間 <span className="text-rose-500 font-black">縮短 5 秒</span>！看到千萬要躲開！
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
