/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { audio } from '../utils/audio';

interface SoundSettingsProps {
  className?: string;
}

export default function SoundSettings({ className = '' }: SoundSettingsProps) {
  const [isMuted, setIsMuted] = useState(audio.getMuted());

  const handleToggle = () => {
    const nextMute = audio.toggleMute();
    setIsMuted(nextMute);
  };

  // 同步初始化與全域狀態
  useEffect(() => {
    setIsMuted(audio.getMuted());
  }, []);

  return (
    <button
      id="sound-toggle-btn"
      onClick={handleToggle}
      className={`p-3 bg-slate-800/80 hover:bg-slate-700 text-white rounded-full backdrop-blur-md shadow-lg transition-all border border-slate-700/50 hover:scale-110 active:scale-95 ${className}`}
      title={isMuted ? '開啟聲音' : '關閉聲音'}
    >
      {isMuted ? (
        <VolumeX className="w-5 h-5 text-rose-400 animate-pulse" />
      ) : (
        <Volume2 className="w-5 h-5 text-emerald-400" />
      )}
    </button>
  );
}
