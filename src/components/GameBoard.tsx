/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  AlarmClock, Bomb, RefreshCw, Star, 
  Flame, CheckCircle, Skull, Zap, Sparkles, Timer, Home
} from 'lucide-react';
import { GameObject, ObjectType, FloatingText, Particle, GameStats, GameState } from '../types';
import { OBJECT_CONFIGS } from '../utils/gameData';
import { ObjectIcon } from './GameIntro';
import { audio } from '../utils/audio';

interface GameBoardProps {
  onGameOver: (finalStats: GameStats) => void;
  isMuted: boolean;
  onBackToIntro: () => void;
}

export default function GameBoard({ onGameOver, onBackToIntro }: GameBoardProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // 遊戲核心狀態
  const [score, setScore] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(45); // 預設 45 秒
  const [isFrenzy, setIsFrenzy] = useState<boolean>(false);
  const [frenzyTimeLeft, setFrenzyTimeLeft] = useState<number>(0);
  const [combo, setCombo] = useState<number>(0);
  const [maxCombo, setMaxCombo] = useState<number>(0);
  const [shakeClass, setShakeClass] = useState<string>('');
  const [, setTick] = useState<number>(0);

  // 用 Refs 同步 React State 供物理迴圈 (Animation Frame) 使用，徹底解決 React re-render 的重啟與卡頓問題
  const scoreRef = useRef<number>(0);
  const comboRef = useRef<number>(0);
  const isFrenzyRef = useRef<boolean>(false);
  const timeLeftRef = useRef<number>(45);

  useEffect(() => { scoreRef.current = score; }, [score]);
  useEffect(() => { isFrenzyRef.current = isFrenzy; }, [isFrenzy]);
  useEffect(() => { timeLeftRef.current = timeLeft; }, [timeLeft]);

  // 氣球底部打結處顏色 Hex 輔助函數
  const getKnotColorHex = (type: ObjectType): string => {
    switch (type) {
      case ObjectType.HOUSEHOLD_REGISTER: return '#10b981'; // 綠色
      case ObjectType.CALENDAR_922: return '#10b981';       // 綠色
      case ObjectType.APPLICATION_FORM: return '#10b981';   // 綠色
      case ObjectType.PUBLIC_ALLEY: return '#06b6d4';       // 青色
      case ObjectType.CALENDAR_923: return '#ef4444';       // 紅色
      case ObjectType.RENTAL_CONTRACT: return '#ef4444';    // 紅色
      case ObjectType.STORE_SIGNBOARD: return '#f43f5e';    // 玫瑰紅
      case ObjectType.VACANT_HOUSE: return '#f59e0b';       // 琥珀橘
      case ObjectType.FRENZY_CLOCK: return '#eab308';       // 黃色
      case ObjectType.HOUSING_TAX_BOMB: return '#8b5cf6';   // 紫色
      default: return '#06b6d4';
    }
  };

  // 高性能 CSS Class 震動觸發器 (避免每幀 setState 導致卡頓)
  const triggerShake = (type: 'heavy' | 'light') => {
    setShakeClass(type === 'heavy' ? 'animate-shake-heavy' : 'animate-shake-light');
    setTimeout(() => {
      setShakeClass('');
    }, 400);
  };

  // 用 Refs 維持高性能物理更新循環（避免 React 頻繁 re-render 導致卡頓）
  const objectsRef = useRef<GameObject[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const floatingTextsRef = useRef<FloatingText[]>([]);
  const trailPointsRef = useRef<{ x: number; y: number; time: number }[]>([]);
  const hasSpawnedInitialRef = useRef<boolean>(false);
  
  // 統計明細
  const statsRef = useRef<GameStats>({
    score: 0,
    slicedCount: {},
    totalGoodSliced: 0,
    totalBadSliced: 0,
    totalBombsHit: 0,
    maxCombo: 0,
    reachedFrenzyCount: 0
  });

  // 袋子系統，用來保證加分與減分項目出現的次數絕對平均 (1:1)
  const spawnBagRef = useRef<boolean[]>([]);

  // 取得下一個是否為加分物件 (自動洗牌)
  const getNextIsGoodFromBag = (): boolean => {
    if (spawnBagRef.current.length === 0) {
      // 放入 4 個加分，4 個減分
      const temp = [true, true, true, true, false, false, false, false];
      // 洗牌
      for (let i = temp.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const itemI = temp[i];
        temp[i] = temp[j];
        temp[j] = itemI;
      }
      spawnBagRef.current = temp;
    }
    return spawnBagRef.current.pop() ?? true;
  };

  // 控制遊戲時鐘與更新
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const lastTimeRef = useRef<number>(0);
  const spawnTimerRef = useRef<number>(0);
  const frenzyEndTimeRef = useRef<number>(0);
  const lastComboTimeRef = useRef<number>(0);

  // 滑鼠/觸控狀態
  const isMouseDownRef = useRef<boolean>(false);
  const containerSizeRef = useRef<{ width: number; height: number }>({ width: 800, height: 600 });

  // 1. 初始化容器尺寸
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        const { clientWidth, clientHeight } = containerRef.current;
        containerSizeRef.current = { width: clientWidth, height: clientHeight };
        
        // 同步 canvas 尺寸
        if (canvasRef.current) {
          canvasRef.current.width = clientWidth;
          canvasRef.current.height = clientHeight;
        }
      }
    };

    // 延遲一下以確保 DOM 已經完全渲染
    const timer = setTimeout(handleResize, 100);
    window.addEventListener('resize', handleResize);

    // 啟動 BGM
    audio.setFrenzy(false);
    audio.startBgm();

    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
      audio.stopBgm();
    };
  }, []);

  // 2. 遊戲時間倒數與狂暴計時 (1秒定時器)
  useEffect(() => {
    if (isPaused) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
      setFrenzyTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [isPaused]);

  // 2.5 監聽遊戲剩餘時間，處理倒數音效與遊戲結束副作用
  useEffect(() => {
    if (timeLeft === 0) {
      triggerGameOver();
    } else if (timeLeft <= 5 && timeLeft > 0) {
      audio.playTick();
    }
  }, [timeLeft]);

  // 2.6 監聽狂暴剩餘時間，處理音樂速度與狂暴狀態重置
  useEffect(() => {
    if (frenzyTimeLeft === 0 && isFrenzy) {
      setIsFrenzy(false);
      audio.setFrenzy(false);
      // 狂暴模式結束後，重新計算連擊數 (Combo 重設為 0)
      setCombo(0);
      comboRef.current = 0;
    }
  }, [frenzyTimeLeft, isFrenzy]);

  // 3. 連擊 (Combo) 判定不再有逾期限制，只要連續點到加分氣球即可計入

  // 4. 遊戲結束觸發
  const triggerGameOver = () => {
    audio.stopBgm();
    audio.playExplosion(); // 結束大爆發聲

    // 彙整最終成績
    const finalStats = { ...statsRef.current, score: scoreRef.current };
    onGameOver(finalStats);
  };

  // 5. 拋出新物件 (Spawn)
  const spawnObjects = (width: number, height: number, forceFrenzyOnly: boolean = false) => {
    const count = forceFrenzyOnly 
      ? Math.floor(Math.random() * 2) + 1  // 狂暴模式每次 1-2 個 (原為 2-3 個，使氣球少一點)
      : 1; // 平常每次只丟 1 個，數量較少、不易手忙腳亂

    const newObjs: GameObject[] = [];

    // 計算可能要拋出的物件池
    const goodTypes = [
      ObjectType.HOUSEHOLD_REGISTER,
      ObjectType.CALENDAR_922,
      ObjectType.APPLICATION_FORM,
      ObjectType.PUBLIC_ALLEY
    ];

    const badTypes = [
      ObjectType.CALENDAR_923,
      ObjectType.RENTAL_CONTRACT,
      ObjectType.STORE_SIGNBOARD,
      ObjectType.VACANT_HOUSE
    ];

    for (let i = 0; i < count; i++) {
      let type: ObjectType;

      if (forceFrenzyOnly) {
        // 狂暴模式下：只有加分物件！
        type = goodTypes[Math.floor(Math.random() * goodTypes.length)];
      } else {
        const rand = Math.random();
        if (rand < 0.10) {
          // 10% 囤房稅炸彈
          type = ObjectType.HOUSING_TAX_BOMB;
        } else {
          // 剩餘 90% 完全平均分配：加分與減分各佔一半 (完美的 1:1 機率)
          const isGood = getNextIsGoodFromBag();
          if (isGood) {
            type = goodTypes[Math.floor(Math.random() * goodTypes.length)];
          } else {
            type = badTypes[Math.floor(Math.random() * badTypes.length)];
          }
        }
      }

      const cfg = OBJECT_CONFIGS[type];
      const radius = width < 640 ? 60 : 68; // 手機版螢幕較窄，半徑微調為 60px，保證文字不溢出且點擊範圍更流暢

      // 決定初始位置：隨機出現在畫面中（X 隨機，Y 隨機分佈在中下半部）
      const spawnX = Math.random() * (width - radius * 2.5) + radius * 1.25;
      const spawnY = Math.random() * (height * 0.5) + (height * 0.45); // 在高度 45% 到 95% 之間隨機出現

      // 沿著直線軌跡直立升起：橫向速度為 0，向上垂直速度為平穩常數 (速度微調慢一些，兼顧遊戲流暢度)
      const vx = 0;
      const vy = -(1.6 + Math.random() * 1.0); // 溫和且穩定的上升速度

      const obj: GameObject = {
        id: Math.random().toString(36).substring(2, 11),
        type,
        name: cfg.name,
        score: cfg.score,
        floatingText: cfg.floatingText,
        color: cfg.color,
        icon: cfg.iconName,
        isGood: cfg.isGood,
        isSpecial: cfg.isSpecial,
        x: spawnX,
        y: spawnY,
        vx,
        vy,
        radius,
        rotation: 0,
        vRotation: 0, // 不進行自轉
        isSliced: false,
        sliceProgress: 0,
        sliceAngle: 0
      };

      newObjs.push(obj);
    }

    objectsRef.current = [...objectsRef.current, ...newObjs];
  };

  // 5.5. 遊戲剛開始時，生成多個初始氣球，讓玩家不需空等
  const spawnInitialObjects = (width: number, height: number) => {
    const newObjs: GameObject[] = [];
    const count = 4; // 一開始生成 4 個，畫面很熱鬧！

    const goodTypes = [
      ObjectType.HOUSEHOLD_REGISTER,
      ObjectType.CALENDAR_922,
      ObjectType.APPLICATION_FORM,
      ObjectType.PUBLIC_ALLEY
    ];

    const badTypes = [
      ObjectType.CALENDAR_923,
      ObjectType.RENTAL_CONTRACT,
      ObjectType.STORE_SIGNBOARD,
      ObjectType.VACANT_HOUSE
    ];

    for (let i = 0; i < count; i++) {
      let type: ObjectType;
      const rand = Math.random();
      if (rand < 0.10) {
        // 10% 囤房稅炸彈
        type = ObjectType.HOUSING_TAX_BOMB;
      } else {
        // 剩餘 90% 完全平均分配：加分與減分各佔一半
        const isGood = getNextIsGoodFromBag();
        if (isGood) {
          type = goodTypes[Math.floor(Math.random() * goodTypes.length)];
        } else {
          type = badTypes[Math.floor(Math.random() * badTypes.length)];
        }
      }

      const cfg = OBJECT_CONFIGS[type];
      const radius = width < 640 ? 60 : 68; // 手機版螢幕較窄，半徑微調為 60px，保證文字不溢出且點擊範圍更流暢

      // 讓 4 個初始氣球水平排開，高低交錯，有視覺節奏感
      const sectionWidth = width / count;
      const spawnX = sectionWidth * i + Math.random() * (sectionWidth - radius * 2.5) + radius * 1.25;
      // 隨機分佈在 45% 到 85% 高度之間，一進去就呈現在畫面上
      const spawnY = height * 0.45 + Math.random() * (height * 0.4);

      const vx = 0;
      const vy = -(1.6 + Math.random() * 1.0); // 溫和且穩定的上升速度

      newObjs.push({
        id: Math.random().toString(36).substring(2, 11),
        type,
        name: cfg.name,
        score: cfg.score,
        floatingText: cfg.floatingText,
        color: cfg.color,
        icon: cfg.iconName,
        isGood: cfg.isGood,
        isSpecial: cfg.isSpecial,
        x: spawnX,
        y: spawnY,
        vx,
        vy,
        radius,
        rotation: 0,
        vRotation: 0,
        isSliced: false,
        sliceProgress: 0,
        sliceAngle: 0
      });
    }

    objectsRef.current = [...objectsRef.current, ...newObjs];
    hasSpawnedInitialRef.current = true;
  };

  // 6. 生成粒子效果 (Splatter / Burst Particles)
  const createParticles = (x: number, y: number, colorClass: string) => {
    // 提取顏色風格 (主要色)
    let fillStyle = '#34d399'; // 預設綠色
    if (colorClass.includes('yellow') || colorClass.includes('amber')) fillStyle = '#fbbf24'; // 黃色
    else if (colorClass.includes('rose') || colorClass.includes('red')) fillStyle = '#f43f5e'; // 紅色
    else if (colorClass.includes('purple')) fillStyle = '#a78bfa'; // 紫色
    else if (colorClass.includes('cyan') || colorClass.includes('blue')) fillStyle = '#22d3ee'; // 青色
    else if (colorClass.includes('zinc') || colorClass.includes('slate')) fillStyle = '#a1a1aa'; // 灰色

    const newParticles: Particle[] = [];
    const count = 12;

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 5 + 3;
      newParticles.push({
        id: Math.random().toString(36).substring(2, 9),
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2, // 稍微往上噴
        color: fillStyle,
        size: Math.random() * 5 + 3,
        life: 1,
        gravity: 0.15
      });
    }

    particlesRef.current = [...particlesRef.current, ...newParticles];
  };

  // 7. 創建浮動文字效果
  const createFloatingText = (x: number, y: number, text: string, score: number, textColorClass: string) => {
    const ft: FloatingText = {
      id: Math.random().toString(36).substring(2, 9),
      x,
      y,
      text,
      color: textColorClass,
      score,
      life: 1
    };
    floatingTextsRef.current = [...floatingTextsRef.current, ft];
  };

  // 8. 劃分碰撞檢測 (線段與圓形碰撞)
  const checkLineCircleCollision = (
    x1: number, y1: number, 
    x2: number, y2: number, 
    cx: number, cy: number, 
    r: number
  ): boolean => {
    // 線段長度
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;

    if (lenSq === 0) {
      // 點與圓碰撞
      const distSq = (cx - x1) * (cx - x1) + (cy - y1) * (cy - y1);
      return distSq <= r * r;
    }

    // 計算投影點 t： projection of circle center onto the line
    let t = ((cx - x1) * dx + (cy - y1) * dy) / lenSq;
    t = Math.max(0, Math.min(1, t)); // 限制在線段區間內

    // 最接近點
    const closestX = x1 + t * dx;
    const closestY = y1 + t * dy;

    // 最接近點到圓心的距離
    const distSq = (cx - closestX) * (cx - closestX) + (cy - closestY) * (cy - closestY);
    return distSq <= r * r;
  };

  // 9. 點中氣球時的行為處理 (Pop Balloon)
  const handleSliceObject = (obj: GameObject, angle: number) => {
    if (obj.isSliced) return;

    obj.isSliced = true;
    obj.sliceAngle = angle;
    obj.sliceProgress = 0;

    const cfg = OBJECT_CONFIGS[obj.type];

    // 更新各別物件被點爆統計
    statsRef.current.slicedCount[obj.type] = (statsRef.current.slicedCount[obj.type] || 0) + 1;

    // 依據物件類型處理加減分與特效
    if (obj.type === ObjectType.HOUSING_TAX_BOMB) {
      // 踩到囤房稅大炸彈！
      statsRef.current.totalBombsHit++;
      comboRef.current = 0; // 同步歸零
      setCombo(0); // Combo 斷
      audio.playExplosion();
      triggerShake('heavy'); // 高性能劇烈震動
      
      setScore((prev) => Math.max(0, prev + obj.score));
      setTimeLeft((prev) => Math.max(0, prev - 5)); // 扣 5 秒
      
      createFloatingText(obj.x, obj.y, cfg.floatingText, obj.score, cfg.textColor);
      createParticles(obj.x, obj.y, obj.color);
    } 
    else if (obj.isGood) {
      // 🟢 成功節稅物件！（包含所有加分物件，以及公益出租人獎勵道具）
      statsRef.current.totalGoodSliced++;
      
      // 連擊 Combo 邏輯：同步更新 comboRef.current，徹底解決同一幀切多個氣球時 state 非同步閉包問題
      comboRef.current = comboRef.current + 1;
      const newCombo = comboRef.current;
      setCombo(newCombo);

      if (newCombo > maxCombo) {
        setMaxCombo(newCombo);
        statsRef.current.maxCombo = newCombo;
      }
      lastComboTimeRef.current = Date.now();

      // Combo 分數加成：超過 3 Combo 開始，每多 1 Combo 加成 10%
      const comboMultiplier = newCombo >= 3 ? 1 + (newCombo - 2) * 0.1 : 1;
      const finalAddScore = Math.floor(obj.score * comboMultiplier);
      
      setScore((prev) => prev + finalAddScore);

      // 播放蓋章、金幣或清脆的氣球爆炸聲
      if (obj.type === ObjectType.CALENDAR_922 || obj.type === ObjectType.APPLICATION_FORM) {
        audio.playStamp(); // 蓋章咚！
      } else {
        audio.playCoin(); // 叮噹金幣聲
      }

      // 💥 點擊加分項目達到 9 連擊，或者直接點中公益出租人（FRENZY_CLOCK），觸發狂暴模式（必須不在狂暴模式中）
      let triggeredFrenzy = false;
      if ((newCombo === 9 || obj.type === ObjectType.FRENZY_CLOCK) && !isFrenzy) {
        statsRef.current.reachedFrenzyCount++;
        audio.setFrenzy(true); // 音樂加速
        setIsFrenzy(true);
        setFrenzyTimeLeft(5);
        triggeredFrenzy = true;
      }

      const comboText = newCombo >= 3 ? ` [${newCombo}連爆！]` : '';
      createFloatingText(
        obj.x, 
        obj.y, 
        `${cfg.floatingText}${comboText}`, 
        finalAddScore, 
        cfg.textColor
      );

      // 如果觸發狂暴模式，另外獨立產生一個醒目的漂浮提示文字
      if (triggeredFrenzy) {
        createFloatingText(
          obj.x,
          obj.y - 45, // 偏上一些，使文字不重疊
          '公益出租人!有優惠!',
          0,
          'text-yellow-400 text-lg font-black animate-pulse'
        );
      }
      createParticles(obj.x, obj.y, obj.color);
    } 
    else {
      // 🔴 點到一般增稅陷阱！
      statsRef.current.totalBadSliced++;
      comboRef.current = 0; // 同步歸零
      setCombo(0); // Combo 中斷
      audio.playBeep(); // 嗶嗶嗶警報
      triggerShake('light'); // 高性能輕微震動

      setScore((prev) => Math.max(0, prev + obj.score)); // 加上負分，就是扣分
      
      createFloatingText(obj.x, obj.y, cfg.floatingText, obj.score, cfg.textColor);
      createParticles(obj.x, obj.y, obj.color);
    }
  };

  // 10. 核心物理與繪圖迴圈 (Animation Frame)
  useEffect(() => {
    let animId: number;

    const gameLoop = (timestamp: number) => {
      if (isPaused) {
        lastTimeRef.current = timestamp;
        animId = requestAnimationFrame(gameLoop);
        return;
      }

      if (!lastTimeRef.current) lastTimeRef.current = timestamp;
      const dt = timestamp - lastTimeRef.current;
      lastTimeRef.current = timestamp;

      const { width, height } = containerSizeRef.current;

      // 依據時間計算速度乘數：剩餘時間 45s 到 0s，速度從 0.65x 緩慢加速至 1.35x
      const maxTime = 45;
      const elapsed = Math.max(0, maxTime - timeLeftRef.current);
      const progress = Math.min(1, elapsed / maxTime);
      const speedMultiplier = 0.65 + progress * 0.7;

      // --- 1. 物件生成邏輯 ---
      // 一開始若無任何物件，且時間是 45 秒，則直接生成 4 個初始氣球
      if (objectsRef.current.length === 0 && timeLeftRef.current === 45 && !hasSpawnedInitialRef.current) {
        spawnInitialObjects(width, height);
      }

      spawnTimerRef.current += dt;
      // 氣球出現頻率加快以使氣球多約 30%：平常生成間隔縮短至 850ms；狂暴模式下則為 360ms 左右
      const currentSpawnInterval = isFrenzyRef.current ? 360 : (850 / speedMultiplier);
      
      if (spawnTimerRef.current >= currentSpawnInterval) {
        spawnTimerRef.current = 0;
        spawnObjects(width, height, isFrenzyRef.current);
      }

      // --- 2. 畫布軌跡與粒子渲染 (Canvas Trail & Particles) ---
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        ctx.clearRect(0, 0, width, height);

        // A. 繪製爆炸粒子 (Particles)
        particlesRef.current.forEach((p) => {
          ctx.save();
          ctx.globalAlpha = p.life;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.shadowBlur = 10;
          ctx.shadowColor = p.color;
          ctx.fill();
          ctx.restore();
        });

        // 移除超過 150ms 的軌跡點
        const trailNow = Date.now();
        trailPointsRef.current = trailPointsRef.current.filter(p => trailNow - p.time < 150);

        // B. 繪製發光刀光
        const pts = trailPointsRef.current;
        if (pts.length >= 2) {
          ctx.beginPath();
          ctx.moveTo(pts[0].x, pts[0].y);
          for (let i = 1; i < pts.length; i++) {
            ctx.lineTo(pts[i].x, pts[i].y);
          }

          // 刀光外層發光
          ctx.strokeStyle = isFrenzyRef.current ? 'rgba(253, 224, 71, 0.4)' : 'rgba(52, 211, 153, 0.4)';
          ctx.lineWidth = 14;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.stroke();

          // 刀光內層核心 (白色)
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 4;
          ctx.stroke();
        }
      }

      // --- 3. 碰撞檢測：刀光與未切除物件 ---
      const pts = trailPointsRef.current;
      if (pts.length >= 2) {
        // 取最新兩點進行線段碰撞檢查
        const p1 = pts[pts.length - 2];
        const p2 = pts[pts.length - 1];
        
        // 算出切角
        const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x);

        objectsRef.current.forEach((obj) => {
          if (!obj.isSliced) {
            const hit = checkLineCircleCollision(p1.x, p1.y, p2.x, p2.y, obj.x, obj.y, obj.radius);
            if (hit) {
              handleSliceObject(obj, angle);
            }
          }
        });
      }

      // --- 4. 物理模擬與淘汰越界 ---

      // A. 直立平穩上升的物件物理
      objectsRef.current = objectsRef.current.map((obj) => {
        if (!obj.isSliced) {
          // 未切：直線平穩勻速上升，不帶橫向位移與重力加速度
          const nextY = obj.y + obj.vy * speedMultiplier;
          return {
            ...obj,
            x: obj.x, // 保持不變
            y: nextY, // 平穩上升
            vy: obj.vy, // 恆定垂直速度
            rotation: 0 // 強制保持水平，絕不旋轉，字體最清晰
          };
        }
        return obj;
      }).filter((obj) => {
        // 過濾越界：因為是向上升，需要過濾超出頂部 (y < -radius * 2.5) 或是落到最底部以下
        return !obj.isSliced && obj.y > -obj.radius * 2.5 && obj.y < height + 200;
      });

      // B. 粒子物理更新
      particlesRef.current = particlesRef.current.map((p) => {
        return {
          ...p,
          x: p.x + p.vx,
          y: p.y + p.vy,
          vy: p.vy + p.gravity,
          life: p.life - 0.025 // 逐漸衰減生命
        };
      }).filter(p => p.life > 0);

      // C. 浮動文字物理更新
      floatingTextsRef.current = floatingTextsRef.current.map((ft) => {
        return {
          ...ft,
          y: ft.y - 0.7, // 緩慢向上移動（調慢讓玩家看更清楚）
          life: ft.life - 0.008 // 逐漸衰減生命（衰減速度調慢，可停留約 2 秒）
        };
      }).filter(ft => ft.life > 0);

      // 驅動 React 重繪畫面並跟上 VSync 幀率
      setTick((t) => t + 1);

      animId = requestAnimationFrame(gameLoop);
    };

    animId = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(animId);
  }, [isPaused]);

  // 11. 滑鼠與觸控事件監聽
  const getMousePos = (e: React.MouseEvent | React.TouchEvent) => {
    if (!containerRef.current) return { x: 0, y: 0 };
    const rect = containerRef.current.getBoundingClientRect();
    
    let clientX = 0;
    let clientY = 0;

    if ('touches' in e) {
      if (e.touches.length === 0) return null;
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  const handlePointerDown = (e: React.MouseEvent | React.TouchEvent) => {
    isMouseDownRef.current = true;
    const pos = getMousePos(e);
    if (pos) {
      trailPointsRef.current = [{ x: pos.x, y: pos.y, time: Date.now() }];

      // 點擊即點爆：對未點爆氣球進行半徑範圍內的圓形碰撞檢測
      objectsRef.current.forEach((obj) => {
        if (!obj.isSliced) {
          const dx = pos.x - obj.x;
          const dy = pos.y - obj.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist <= obj.radius * 1.35) { // 加強版點擊感應範圍，容錯極佳
            const angle = Math.random() * Math.PI * 2;
            handleSliceObject(obj, angle);
          }
        }
      });
    }
  };

  const handlePointerMove = (e: React.MouseEvent | React.TouchEvent) => {
    // 支援按住滑動(劃過)點爆，或觸控滑動點爆
    if (!isMouseDownRef.current && !('touches' in e)) {
      return;
    }

    const pos = getMousePos(e);
    if (pos) {
      trailPointsRef.current = [
        ...trailPointsRef.current,
        { x: pos.x, y: pos.y, time: Date.now() }
      ];

      // 滑動劃過即點爆
      objectsRef.current.forEach((obj) => {
        if (!obj.isSliced) {
          const dx = pos.x - obj.x;
          const dy = pos.y - obj.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist <= obj.radius * 1.35) {
            const angle = Math.random() * Math.PI * 2;
            handleSliceObject(obj, angle);
          }
        }
      });
    }
  };

  const handlePointerUp = () => {
    isMouseDownRef.current = false;
    trailPointsRef.current = [];
  };

  return (
    <div 
      id="game-board-container"
      ref={containerRef}
      onMouseDown={handlePointerDown}
      onMouseMove={handlePointerMove}
      onMouseUp={handlePointerUp}
      onMouseLeave={handlePointerUp}
      onTouchStart={handlePointerDown}
      onTouchMove={handlePointerMove}
      onTouchEnd={handlePointerUp}
      className={`relative w-full h-full md:rounded-3xl overflow-hidden select-none touch-none cursor-crosshair border-0 md:border-4 transition-colors duration-500 ${shakeClass} ${isFrenzy ? 'bg-amber-100/85 md:border-amber-300 shadow-[inset_0_0_80px_rgba(245,158,11,0.25)]' : 'bg-cyan-50/70 md:border-cyan-200 shadow-2xl shadow-cyan-100'}`}
    >
      {/* 狂暴背景霓虹特效 */}
      {isFrenzy && (
        <div className="absolute inset-0 bg-gradient-to-t from-yellow-400/15 via-amber-300/5 to-transparent animate-pulse pointer-events-none z-0" />
      )}

      {/* 網格背景，增加空間感 */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#cbd5e1_1.5px,transparent_1.5px),linear-gradient(to_bottom,#cbd5e1_1.5px,transparent_1.5px)] bg-[size:40px_40px] opacity-40 pointer-events-none z-0" />

      {/* 1. Canvas 刀光軌跡覆蓋層 */}
      <canvas 
        ref={canvasRef}
        className="absolute inset-0 pointer-events-none z-40"
      />

      {/* 2. 遊戲 HUD 資訊欄 */}
      <div className="absolute top-2 sm:top-4 left-2 sm:left-4 right-2 sm:right-4 flex justify-between items-start pointer-events-none z-30">
        {/* 分數 & 連擊 */}
        <div className="flex flex-col gap-1 sm:gap-1.5">
          <div className="flex items-center gap-1.5 sm:gap-3 bg-white/95 backdrop-blur-md px-2.5 sm:px-4 py-1.5 sm:py-2.5 rounded-xl sm:rounded-2xl border-2 border-cyan-200 text-cyan-900 shadow-lg pointer-events-auto">
            <span className="text-[10px] sm:text-xs text-cyan-600 font-extrabold tracking-wider">SCORE</span>
            <span className="text-lg sm:text-2xl font-black text-cyan-800 tracking-tight">{score.toLocaleString()}</span>
          </div>

          {/* 連擊 (Combo) 顯示 */}
          {combo >= 2 && (
            <div className="flex items-center gap-1 bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-extrabold px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-lg sm:rounded-xl shadow-lg border border-emerald-400/30 text-[10px] sm:text-xs tracking-wide animate-bounce pointer-events-auto shrink-0 w-max">
              <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-300 fill-current animate-pulse" />
              <span>{combo} 連爆!</span>
            </div>
          )}
        </div>

        {/* 回主畫面按鈕 */}
        <div className="flex items-center justify-center pointer-events-auto">
          <button
            onClick={onBackToIntro}
            className="flex items-center gap-1 sm:gap-2 bg-white/95 hover:bg-cyan-50 active:scale-95 text-cyan-800 font-black px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl border-2 border-cyan-200 shadow-lg transition-all duration-200 text-[10px] sm:text-xs md:text-sm cursor-pointer"
          >
            <Home className="w-3.5 h-3.5 sm:w-4.5 sm:h-4.5 text-cyan-600 fill-cyan-100/20" />
            <span>回主畫面</span>
          </button>
        </div>

        {/* 倒數計時與狂暴提示 */}
        <div className="flex flex-col items-end gap-1 sm:gap-2">
          <div className={`flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-1.5 sm:py-2.5 rounded-xl sm:rounded-2xl border-2 backdrop-blur-md text-cyan-900 shadow-lg transition-colors duration-300 pointer-events-auto ${timeLeft <= 10 ? 'bg-rose-50 border-rose-400 text-rose-700 animate-pulse font-black' : 'bg-white/95 border-cyan-200'}`}>
            <Timer className={`w-4 h-4 sm:w-5 sm:h-5 ${timeLeft <= 10 ? 'text-rose-500 animate-spin-slow' : 'text-cyan-600'}`} />
            <span className="text-[10px] sm:text-xs text-cyan-600 font-extrabold">TIME</span>
            <span className={`text-lg sm:text-2xl font-black ${timeLeft <= 10 ? 'text-rose-600' : 'text-cyan-800'}`}>{timeLeft}s</span>
          </div>

          {/* 狂暴倒數條 */}
          {isFrenzy && (
            <div className="flex items-center gap-1 bg-amber-400 text-cyan-950 font-black px-2 py-1 sm:px-3.5 sm:py-2 rounded-lg sm:rounded-xl shadow-lg border-2 border-amber-300 animate-pulse text-[10px] sm:text-xs pointer-events-auto">
              <Zap className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current animate-bounce text-cyan-950" />
              <span>公益出租人優惠: {frenzyTimeLeft}s</span>
            </div>
          )}
        </div>
      </div>

      {/* 3. 遊戲物件渲染層 (DOM 渲染 - 精緻 3D 氣球) */}
      <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
        {objectsRef.current.map((obj) => {
          const cfg = OBJECT_CONFIGS[obj.type];
          
          if (!obj.isSliced) {
            // A. 未點爆：精緻圓形氣球，100% 直立平滑上升（無左右擺動，確保字體清晰易讀）
            return (
              <div
                key={obj.id}
                style={{
                  left: obj.x,
                  top: obj.y,
                  transform: 'translate(-50%, -50%)', // 100% 直立，無任何左右位移
                  width: obj.radius * 2,
                  height: obj.radius * 2,
                }}
                className={`absolute rounded-full flex flex-col items-center justify-center p-1 border-2 shadow-xl transition-shadow ${obj.isGood ? 'bg-white border-emerald-300 shadow-emerald-200/40 hover:shadow-emerald-200/60' : 'bg-white border-rose-300 shadow-rose-200/40'} backdrop-blur-sm group`}
              >
                {/* 氣球主體 3D 反光與內發光效果 */}
                <div className={`absolute inset-0 rounded-full bg-gradient-to-b from-white/20 to-transparent opacity-40 -z-10`} />
                <div className={`absolute inset-0 rounded-full bg-gradient-to-r opacity-25 blur-sm -z-10 ${cfg.color}`} />
                
                {/* 3D 氣球亮面高光 */}
                <div className="absolute top-2 left-3.5 w-4 h-6 bg-white/35 rounded-full rotate-[30deg] pointer-events-none" />

                {/* 氣球底部打結口 */}
                <div 
                  className="absolute bottom-[-5px] left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-b-[8px] z-10" 
                  style={{ borderBottomColor: getKnotColorHex(obj.type) }}
                />

                {/* 氣球底部掛線（保持直線不擺動，畫面更乾淨） */}
                <div className="absolute bottom-[-32px] left-1/2 w-[1.5px] h-7 bg-slate-400/50 -translate-x-1/2 pointer-events-none" />

                {/* 氣球內部圖示 */}
                <div className={`p-1 md:p-1.5 rounded-full bg-gradient-to-br ${cfg.color} text-white shadow-md mb-1 flex items-center justify-center shrink-0`}>
                  <ObjectIcon name={obj.icon} className="w-4.5 h-4.5 md:w-5.5 md:h-5.5 text-white animate-pulse" />
                </div>
                {/* 簡短名稱 (字體放大，提升辨識度與防溢出) */}
                <div className="text-[12px] sm:text-sm md:text-base font-black text-cyan-950 text-center leading-tight max-w-full px-1 break-words tracking-tighter z-10">
                  {obj.name}
                </div>
              </div>
            );
          } else {
            // B. 已點爆：直接完全不渲染任何 DOM 分裂碎片，這能提高 2-3 倍的頁面渲染效率，消除任何 Choppiness 
            return null;
          }
        })}

        {/* 5. 浮動加減分文字渲染 (CSS 渲染) */}
        {floatingTextsRef.current.map((ft) => (
          <div
            key={ft.id}
            style={{
              left: ft.x,
              top: ft.y,
              opacity: ft.life,
              transform: `translate(-50%, -50%) scale(${0.8 + ft.life * 0.4})`,
            }}
            className={`absolute font-black tracking-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.15)] select-none text-center pointer-events-none text-sm sm:text-base md:text-lg flex flex-col items-center ${ft.color}`}
          >
            {ft.score !== 0 && (
              <span className="text-xs bg-white/95 px-2.5 py-0.5 rounded-full border-2 border-cyan-100 mb-1 shadow-sm text-cyan-900 font-extrabold">
                {ft.score > 0 ? `+${ft.score}` : `${ft.score}`}
              </span>
            )}
            <span className="whitespace-nowrap px-3 py-1.5 rounded-xl bg-white/95 border-2 border-cyan-200 shadow-md text-cyan-900 font-black">
              {ft.text}
            </span>
          </div>
        ))}
      </div>

      {/* 開始前的玩法提醒、暫停選單 */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-white/95 backdrop-blur-md border border-cyan-200 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-[10px] md:text-xs text-cyan-800 font-black shadow-lg text-center z-30 pointer-events-none max-w-[95%] flex items-center justify-center gap-1 flex-wrap">
        <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse shrink-0" />
        <span className="text-center">切中 <span className="text-emerald-600 font-extrabold">自用、設籍及9/22前日曆</span> 加分！避開 <span className="text-rose-600 font-extrabold">出租、營業及逾期</span> 扣分！</span>
      </div>
    </div>
  );
}
