/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum GameState {
  INTRO = 'INTRO',
  PLAYING = 'PLAYING',
  GAMEOVER = 'GAMEOVER'
}

export enum ObjectType {
  // 🟢 必點物件
  HOUSEHOLD_REGISTER = 'HOUSEHOLD_REGISTER', // 黃金戶籍謄本
  CALENDAR_922 = 'CALENDAR_922',             // 9/22 倒數日曆
  APPLICATION_FORM = 'APPLICATION_FORM',     // 自用住宅申請書
  PUBLIC_ALLEY = 'PUBLIC_ALLEY',             // 無人通行的小巷子

  // 🔴 禁點陷阱
  CALENDAR_923 = 'CALENDAR_923',             // 9/23 哭泣日曆
  RENTAL_CONTRACT = 'RENTAL_CONTRACT',       // 房屋出租合約
  STORE_SIGNBOARD = 'STORE_SIGNBOARD',       // 小吃店營業招牌
  VACANT_HOUSE = 'VACANT_HOUSE',             // 空屋（無人設籍）

  // 🚀 特殊道具
  FRENZY_CLOCK = 'FRENZY_CLOCK',             // 黃金 922 鬧鐘
  HOUSING_TAX_BOMB = 'HOUSING_TAX_BOMB'      // 囤房稅炸彈
}

export interface GameObject {
  id: string;
  type: ObjectType;
  name: string;
  score: number;
  floatingText: string;
  color: string; // Tailwind border/glow color OR visual color
  icon: string;  // Icon name (for rendering)
  isGood: boolean;
  isSpecial: boolean;
  
  // 物理屬性
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  rotation: number;
  vRotation: number;
  
  // 狀態
  isSliced: boolean;
  sliceProgress: number; // 0 to 1 for slice animations
  sliceAngle: number;    // Angle at which it was sliced
  leftHalfVx?: number;   // Sliced half speed
  leftHalfVy?: number;
  rightHalfVx?: number;
  rightHalfVy?: number;
}

export interface FloatingText {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
  score: number;
  life: number; // 0 to 1
}

export interface Particle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number; // 0 to 1
  gravity: number;
}

export interface GameStats {
  score: number;
  slicedCount: { [key in ObjectType]?: number };
  totalGoodSliced: number;
  totalBadSliced: number;
  totalBombsHit: number;
  maxCombo: number;
  reachedFrenzyCount: number;
}
