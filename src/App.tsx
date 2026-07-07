/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { GameState, GameStats } from './types';
import GameIntro from './components/GameIntro';
import GameBoard from './components/GameBoard';
import GameSummary from './components/GameSummary';
import SoundSettings from './components/SoundSettings';
import { Landmark, ShieldCheck } from 'lucide-react';

export default function App() {
  const [gameState, setGameState] = useState<GameState>(GameState.INTRO);
  const [stats, setStats] = useState<GameStats>({
    score: 0,
    slicedCount: {},
    totalGoodSliced: 0,
    totalBadSliced: 0,
    totalBombsHit: 0,
    maxCombo: 0,
    reachedFrenzyCount: 0
  });

  const handleStartGame = () => {
    setGameState(GameState.PLAYING);
  };

  const handleGameOver = (finalStats: GameStats) => {
    setStats(finalStats);
    setGameState(GameState.GAMEOVER);
  };

  const handleRestart = () => {
    setGameState(GameState.PLAYING);
  };

  return (
    <div 
      id="app-root-container" 
      className="h-screen h-[100dvh] w-screen max-w-full overflow-hidden bg-gradient-to-b from-cyan-50 via-blue-50 to-white text-cyan-900 flex flex-col font-sans transition-all duration-300 select-none"
    >
      {/* 簡約精緻的頂部導覽列 / 標題列：遊戲進行中完全隱藏，留出最大高度 */}
      {gameState !== GameState.PLAYING && (
        <header id="app-header" className="w-full max-w-7xl mx-auto px-4 py-3 md:px-6 md:py-4 flex items-center justify-center bg-white/85 backdrop-blur-md border-b-4 border-cyan-200 shadow-md rounded-2xl mb-2 md:mb-4 mt-2 relative">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2 md:gap-3 text-center">
            <div className="p-2 bg-cyan-100 border-b-4 border-cyan-300 text-cyan-700 rounded-xl shadow-md shrink-0">
              <Landmark className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 animate-pulse" />
            </div>
            <div className="text-center sm:text-left">
              <h1 className="font-black text-sm sm:text-xl md:text-3xl tracking-tight text-cyan-800 text-center sm:text-left">
                手速大考驗！<span className="text-amber-500">地價稅千分之二節稅戰</span>
              </h1>
              <p className="text-[9px] sm:text-xs md:text-sm text-cyan-600 font-bold uppercase tracking-wider text-center sm:text-left">Land Value Tax Challenge</p>
            </div>
          </div>

          {/* 右側：靜音按鈕（絕對定位在右方，保持標題完美居中） */}
          <div className="absolute right-4 md:right-6 flex items-center">
            <SoundSettings />
          </div>
        </header>
      )}

      {/* 遊戲主要舞台區 */}
      <main 
        id="app-main-stage" 
        className={`flex-1 w-full flex items-center justify-center relative overflow-hidden ${
          gameState === GameState.PLAYING 
            ? 'px-0 py-0 max-w-full h-full' 
            : 'max-w-7xl mx-auto px-4 pb-4 min-h-0'
        }`}
      >
        {gameState === GameState.INTRO && (
          <GameIntro onStartGame={handleStartGame} />
        )}

        {gameState === GameState.PLAYING && (
          <GameBoard 
            onGameOver={handleGameOver} 
            isMuted={false} 
            onBackToIntro={() => setGameState(GameState.INTRO)} 
          />
        )}

        {gameState === GameState.GAMEOVER && (
          <GameSummary stats={stats} onRestart={handleRestart} />
        )}
      </main>

      {/* 頁尾：遊戲進行中完全隱藏，留出最大高度 */}
      {gameState !== GameState.PLAYING && (
        <footer id="app-footer" className="w-full text-center py-1 md:py-2 select-none bg-white/40 border-t border-cyan-100/50 backdrop-blur-sm shrink-0 flex items-center justify-center">
          <img 
            id="footer-logo"
            src="/LOGO-02.png" 
            alt="Logo" 
            className="max-h-6 sm:max-h-8 md:max-h-10 w-auto object-contain mx-auto"
            referrerPolicy="no-referrer"
          />
        </footer>
      )}
    </div>
  );
}
