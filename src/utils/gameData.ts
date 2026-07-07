/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ObjectType } from '../types';

export interface ObjectConfig {
  type: ObjectType;
  name: string;
  score: number;
  floatingText: string;
  color: string; // Tailwind glow / background color
  textColor: string; // Tailwind text color
  iconName: string; // For rendering
  description: string;
  isGood: boolean;
  isSpecial: boolean;
}

export const OBJECT_CONFIGS: { [key in ObjectType]: ObjectConfig } = {
  [ObjectType.HOUSEHOLD_REGISTER]: {
    type: ObjectType.HOUSEHOLD_REGISTER,
    name: '戶籍登記',
    score: 20,
    floatingText: '所有人、配偶、直系親屬設籍',
    color: 'from-amber-400 to-yellow-500 shadow-yellow-500/50',
    textColor: 'text-yellow-400',
    iconName: 'FileText',
    description: '土地所有權人、配偶或直系親屬已辦竣戶籍登記。',
    isGood: true,
    isSpecial: false
  },
  [ObjectType.CALENDAR_922]: {
    type: ObjectType.CALENDAR_922,
    name: '9/22 前申請自住',
    score: 20,
    floatingText: '趕上優惠稅率申請期限！',
    color: 'from-emerald-400 to-green-500 shadow-green-500/50',
    textColor: 'text-emerald-400',
    iconName: 'CalendarRange',
    description: '在 9 月 22 日前提出申請自住優惠稅率。',
    isGood: true,
    isSpecial: false
  },
  [ObjectType.APPLICATION_FORM]: {
    type: ObjectType.APPLICATION_FORM,
    name: '地上房屋用途限制',
    score: 20,
    floatingText: '無出租及無供營業使用！',
    color: 'from-cyan-400 to-blue-500 shadow-blue-500/50',
    textColor: 'text-cyan-400',
    iconName: 'FileEdit',
    description: '地上房屋無出租及無供營業使用。',
    isGood: true,
    isSpecial: false
  },
  [ObjectType.PUBLIC_ALLEY]: {
    type: ObjectType.PUBLIC_ALLEY,
    name: '一處之限制',
    score: 20,
    floatingText: '所有權人、配偶或未成年子女一處為限 ！',
    color: 'from-teal-400 to-emerald-500 shadow-emerald-500/50',
    textColor: 'text-teal-400',
    iconName: 'Milestone',
    description: '所有權人、配偶或未成年子女有一處之限制 。',
    isGood: true,
    isSpecial: false
  },

  // 🔴 禁點陷阱
  [ObjectType.CALENDAR_923]: {
    type: ObjectType.CALENDAR_923,
    name: '超過9/22申請 ',
    score: -50,
    floatingText: '痛失機會！明年請早',
    color: 'from-red-500 to-rose-600 shadow-rose-600/50 border-red-500',
    textColor: 'text-rose-500',
    iconName: 'CalendarX',
    description: '超過 9 月 22 日才申請，當年無法適用優惠。',
    isGood: false,
    isSpecial: false
  },
  [ObjectType.RENTAL_CONTRACT]: {
    type: ObjectType.RENTAL_CONTRACT,
    name: '房屋出租(非公益出租)',
    score: -50,
    floatingText: '出租中！非公益出租人無法適用優惠稅率!',
    color: 'from-orange-500 to-red-600 shadow-orange-600/50 border-orange-500',
    textColor: 'text-orange-500',
    iconName: 'Signature',
    description: '地上房屋有出租行為(公益出租人除外)，不符合自用住宅。',
    isGood: false,
    isSpecial: false
  },
  [ObjectType.STORE_SIGNBOARD]: {
    type: ObjectType.STORE_SIGNBOARD,
    name: '小吃店營業招牌',
    score: -50,
    floatingText: '營業中，沒有優惠!',
    color: 'from-pink-500 to-red-600 shadow-pink-600/50 border-pink-500',
    textColor: 'text-pink-500',
    iconName: 'Store',
    description: '土地上有營業行為，不符合自用住宅。',
    isGood: false,
    isSpecial: false
  },
  [ObjectType.VACANT_HOUSE]: {
    type: ObjectType.VACANT_HOUSE,
    name: '空屋（無人設籍）',
    score: -50,
    floatingText: '空屋沒設籍，沒有優惠!',
    color: 'from-slate-600 to-zinc-700 shadow-zinc-600/50 border-slate-500',
    textColor: 'text-zinc-400',
    iconName: 'Home',
    description: '雖然是自己的房子，但沒有任何人設戶籍。',
    isGood: false,
    isSpecial: false
  },

  // 🚀 特殊道具
  [ObjectType.FRENZY_CLOCK]: {
    type: ObjectType.FRENZY_CLOCK,
    name: '公益出租人有優惠',
    score: 0,
    floatingText: '公益出租人!有優惠!',
    color: 'from-yellow-400 via-amber-300 to-yellow-500 shadow-yellow-400/80 animate-pulse border-yellow-300',
    textColor: 'text-yellow-300 font-bold',
    iconName: 'Coins',
    description: '公益出租人有優惠！在普通模式點擊加分氣球達到 9 連擊 (Combo 9) 時自動觸發，進入 5 秒狂暴節稅時段，只掉落加分物件，狂飆手速！',
    isGood: true,
    isSpecial: true
  },
  [ObjectType.HOUSING_TAX_BOMB]: {
    type: ObjectType.HOUSING_TAX_BOMB,
    name: '囤房非自住',
    score: -200,
    floatingText: '💥 踩到囤房非自住！-200分 💥',
    color: 'from-purple-800 to-violet-950 shadow-purple-900/80 border-purple-600 animate-bounce',
    textColor: 'text-purple-400 font-extrabold',
    iconName: 'Bomb',
    description: '囤房非自住！點擊直接重扣 200 分，且時間減少 5 秒！千萬別碰！',
    isGood: false,
    isSpecial: true
  }
};
