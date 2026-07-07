/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

class SoundManager {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private bgmInterval: number | null = null;
  private bgmTempo: number = 130; // BPM
  private bgmStep: number = 0;
  private isBgmPlaying: boolean = false;
  private isFrenzyActive: boolean = false;

  constructor() {
    // Lazy initialization on first user interaction
  }

  private init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setMute(muted: boolean) {
    this.isMuted = muted;
    if (muted) {
      this.stopBgm();
    } else {
      if (this.isBgmPlaying) {
        this.startBgm();
      }
    }
  }

  public toggleMute(): boolean {
    this.setMute(!this.isMuted);
    return this.isMuted;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  // 1. 金幣叮噹聲 (叮～) - 用於一般加分物件
  public playCoin() {
    this.init();
    if (this.isMuted || !this.ctx) return;

    const now = this.ctx.currentTime;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(880, now); // A5
    osc1.frequency.exponentialRampToValueAtTime(1200, now + 0.15);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(1046.5, now); // C6
    osc2.frequency.exponentialRampToValueAtTime(1500, now + 0.15);

    gainNode.gain.setValueAtTime(0.2, now);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc1.connect(gainNode);
    osc2.connect(gainNode);
    gainNode.connect(this.ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.3);
    osc2.stop(now + 0.3);
  }

  // 2. 蓋章咚！ (Dong!) - 用於大加分、日曆、小巷子
  public playStamp() {
    this.init();
    if (this.isMuted || !this.ctx) return;

    const now = this.ctx.currentTime;
    
    // 低音鼓 (咚)
    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.2);

    gainNode.gain.setValueAtTime(0.4, now);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    osc.connect(gainNode);
    gainNode.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.25);

    // 高頻摩擦/金屬蓋章回饋聲
    const clickOsc = this.ctx.createOscillator();
    const clickGain = this.ctx.createGain();
    clickOsc.type = 'sine';
    clickOsc.frequency.setValueAtTime(1200, now);
    clickOsc.frequency.exponentialRampToValueAtTime(300, now + 0.05);

    clickGain.gain.setValueAtTime(0.1, now);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    clickOsc.connect(clickGain);
    clickGain.connect(this.ctx.destination);

    clickOsc.start(now);
    clickOsc.stop(now + 0.05);
  }

  // 3. 嗶嗶！ (Beep Beep) - 扣分物件
  public playBeep() {
    this.init();
    if (this.isMuted || !this.ctx) return;

    const now = this.ctx.currentTime;
    
    const playSingleBeep = (delay: number) => {
      if (!this.ctx) return;
      const t = now + delay;
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(523.25, t); // C5
      
      gainNode.gain.setValueAtTime(0.15, t);
      gainNode.gain.setValueAtTime(0.15, t + 0.08);
      gainNode.gain.exponentialRampToValueAtTime(0.001, t + 0.1);

      osc.connect(gainNode);
      gainNode.connect(this.ctx.destination);

      osc.start(t);
      osc.stop(t + 0.1);
    };

    playSingleBeep(0);
    playSingleBeep(0.12);
  }

  // 4. 玻璃破碎/炸彈爆炸聲
  public playExplosion() {
    this.init();
    if (this.isMuted || !this.ctx) return;

    const now = this.ctx.currentTime;
    const duration = 0.8;
    const bufferSize = this.ctx.sampleRate * duration;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // 填充白雜訊
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noiseNode = this.ctx.createBufferSource();
    noiseNode.buffer = buffer;

    // 濾波器：讓聲音有爆炸的厚重感
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, now);
    filter.frequency.exponentialRampToValueAtTime(10, now + duration);

    const gainNode = this.ctx.createGain();
    gainNode.gain.setValueAtTime(0.5, now);
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + duration);

    noiseNode.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(this.ctx.destination);

    noiseNode.start(now);
    noiseNode.stop(now + duration);

    // 同時加一個超低頻的正弦波，做出震地感
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(80, now);
    subOsc.frequency.exponentialRampToValueAtTime(10, now + 0.4);

    subGain.gain.setValueAtTime(0.6, now);
    subGain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);

    subOsc.connect(subGain);
    subGain.connect(this.ctx.destination);

    subOsc.start(now);
    subOsc.stop(now + 0.4);
  }

  // 5. 狂暴模式啟動音 (Upward Sweep)
  public playFrenzyStart() {
    this.init();
    if (this.isMuted || !this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(1200, now + 0.6);

    gainNode.gain.setValueAtTime(0.01, now);
    gainNode.gain.linearRampToValueAtTime(0.15, now + 0.2);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

    // 加上簡單的 Filter 讓聲音更有電子感
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(5, now);
    filter.frequency.setValueAtTime(300, now);
    filter.frequency.exponentialRampToValueAtTime(1500, now + 0.6);

    osc.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.6);
  }

  // 6. 倒數滴答聲
  public playTick() {
    this.init();
    if (this.isMuted || !this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1600, now);
    
    gainNode.gain.setValueAtTime(0.08, now);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(gainNode);
    gainNode.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.05);
  }

  // 7. 切開水果時的劃過聲 (Slash)
  public playSlash() {
    this.init();
    if (this.isMuted || !this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(150, now + 0.12);

    gainNode.gain.setValueAtTime(0.15, now);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    osc.connect(gainNode);
    gainNode.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.12);
  }

  // 🎵 背景音樂 (BGM) 系統
  // 透過簡單的合成器循環播放輕快節奏
  public startBgm() {
    this.init();
    this.isBgmPlaying = true;
    if (this.isMuted) return;

    this.stopBgm();

    const bpm = this.isFrenzyActive ? this.bgmTempo * 1.35 : this.bgmTempo;
    const intervalTime = (60 / bpm) / 2; // 八分音符

    // 旋律音符（C大調/A小調）
    // 0: 空, 其它為頻率
    const melodyNormal = [
      440, 0, 488, 523, 0, 587, 659, 0,
      587, 0, 523, 488, 0, 440, 392, 440,
      523, 0, 587, 659, 0, 698, 784, 0,
      698, 784, 880, 587, 0, 523, 488, 392
    ];

    const melodyFrenzy = [
      880, 880, 1046, 880, 1174, 880, 1318, 1046,
      1174, 1174, 1318, 1174, 1396, 1174, 1568, 1318,
      1760, 0, 1568, 0, 1396, 0, 1318, 0,
      1174, 1318, 1174, 1046, 880, 784, 880, 976
    ];

    const melody = this.isFrenzyActive ? melodyFrenzy : melodyNormal;

    const playStep = () => {
      if (!this.ctx || this.isMuted) return;
      
      const now = this.ctx.currentTime;
      const note = melody[this.bgmStep % melody.length];
      
      if (note > 0) {
        // 播放旋律音符
        const osc = this.ctx.createOscillator();
        const gainNode = this.ctx.createGain();
        
        osc.type = this.isFrenzyActive ? 'sawtooth' : 'sine';
        osc.frequency.setValueAtTime(note, now);
        
        // 狂暴模式下音色稍微過濾一下，避免太刺耳
        let filter: BiquadFilterNode | null = null;
        if (this.isFrenzyActive) {
          filter = this.ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(2000, now);
          osc.connect(filter);
        }

        const volume = this.isFrenzyActive ? 0.04 : 0.05;
        gainNode.gain.setValueAtTime(volume, now);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, now + intervalTime * 0.9);
        
        if (filter) {
          filter.connect(gainNode);
        } else {
          osc.connect(gainNode);
        }
        gainNode.connect(this.ctx.destination);
        
        osc.start(now);
        osc.stop(now + intervalTime);
      }

      // 每四拍加一個簡單的低音伴奏
      if (this.bgmStep % 4 === 0) {
        const bassOsc = this.ctx.createOscillator();
        const bassGain = this.ctx.createGain();
        
        bassOsc.type = 'triangle';
        const bassNotes = [110, 130, 146, 165]; // A2, C3, D3, E3
        const bassNote = bassNotes[Math.floor(this.bgmStep / 8) % bassNotes.length];
        
        bassOsc.frequency.setValueAtTime(bassNote, now);
        
        bassGain.gain.setValueAtTime(0.09, now);
        bassGain.gain.exponentialRampToValueAtTime(0.0001, now + intervalTime * 1.8);
        
        bassOsc.connect(bassGain);
        bassGain.connect(this.ctx.destination);
        
        bassOsc.start(now);
        bassOsc.stop(now + intervalTime * 2);
      }

      // 每拍加一個小軍鼓/沙沙聲 (輕微高頻雜訊模擬節奏)
      if (this.bgmStep % 2 === 1) {
        const snareOsc = this.ctx.createOscillator();
        const snareGain = this.ctx.createGain();
        snareOsc.type = 'triangle';
        snareOsc.frequency.setValueAtTime(2000, now);
        
        snareGain.gain.setValueAtTime(0.008, now);
        snareGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
        
        snareOsc.connect(snareGain);
        snareGain.connect(this.ctx.destination);
        
        snareOsc.start(now);
        snareOsc.stop(now + 0.05);
      }

      this.bgmStep++;
    };

    // 使用 window.setInterval 播放旋律，能精確控制時間
    this.bgmInterval = window.setInterval(playStep, intervalTime * 1000);
  }

  public stopBgm() {
    if (this.bgmInterval) {
      clearInterval(this.bgmInterval);
      this.bgmInterval = null;
    }
  }

  public setFrenzy(active: boolean) {
    if (this.isFrenzyActive !== active) {
      this.isFrenzyActive = active;
      if (active) {
        this.playFrenzyStart();
      }
      if (this.isBgmPlaying && !this.isMuted) {
        // 重開 BGM 來切換旋律速度與音色
        this.startBgm();
      }
    }
  }
}

export const audio = new SoundManager();
