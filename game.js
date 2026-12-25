// 운빨이 많이 필요한 게임 - 메인 게임 로직

const SAVE_KEY = 'luck_needed_game_save_v1';
const GROUND_Y = 378;
const keys = { left: false, right: false, attack: false };

// 간단한 Web Audio 효과음 생성기
const Sound = {
  ctx: null,
  enabled: true,
  init() {
    if (!this.ctx && (window.AudioContext || window.webkitAudioContext)) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
  },
  play(type) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.ctx.destination);

    if (type === 'hit') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(90, now + 0.08);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.start(now);
      osc.stop(now + 0.09);
    } else if (type === 'chainsaw') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.linearRampToValueAtTime(175, now + 0.06);
      osc.frequency.linearRampToValueAtTime(95, now + 0.11);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.start(now);
      osc.stop(now + 0.13);
    } else if (type === 'crit') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.12);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.start(now);
      osc.stop(now + 0.15);
    } else if (type === 'ult') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(660, now + 0.25);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.start(now);
      osc.stop(now + 0.36);
    } else if (type === 'levelup') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.setValueAtTime(660, now + 0.07);
      osc.frequency.setValueAtTime(880, now + 0.14);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.start(now);
      osc.stop(now + 0.3);
    } else if (type === 'chest') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523, now);
      osc.frequency.setValueAtTime(659, now + 0.09);
      osc.frequency.setValueAtTime(784, now + 0.18);
      osc.frequency.setValueAtTime(1046, now + 0.27);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
      osc.start(now);
      osc.stop(now + 0.5);
    }
  }
};

// 스테이지별 긴장감 넘치는 16-bit BGM 생성기 (Web Audio)
const BGM = {
  timer: null,
  step: 0,
  started: false,
  themes: {
    // 1. 정글: 긴박한 모험 비트
    jungle:  { bpm: 138, wave: 'square',   melody: [330,0,392,440, 392,330,294,330, 349,0,440,494, 440,392,330,0], bass: [110,110,165,110, 110,110,147,165] },
    // 2. 사막: 신비롭고 긴장되는 이국적 단조
    desert:  { bpm: 132, wave: 'sawtooth', melody: [294,311,370,392, 370,311,294,0, 392,440,466,440, 392,370,311,294], bass: [147,0,147,220, 147,0,156,220] },
    // 3. 화산: 빠르고 강렬한 용암 배틀
    volcano: { bpm: 152, wave: 'sawtooth', melody: [220,220,262,294, 330,294,262,247, 220,220,330,349, 392,349,330,294], bass: [110,110,110,131, 110,110,147,131] },
    // 4. 공허: 코난 OST 감성의 스릴 넘치는 추리·긴장 리드!
    void:    { bpm: 146, wave: 'sawtooth', melody: [330,349,392,0, 440,392,349,330, 294,330,349,392, 415,392,330,0], bass: [110,220,110,220, 104,208,98,196] },
    // 5. 설원: 차갑고 긴박한 얼음 신전
    snow:    { bpm: 140, wave: 'triangle', melody: [523,0,494,440, 392,440,494,523, 587,0,523,494, 440,392,349,330], bass: [131,196,131,196, 110,165,123,185] },
    // 6. 천공 성역: 웅장하고 빠른 최종 결전
    sky:     { bpm: 158, wave: 'square',   melody: [440,523,587,659, 587,523,440,392, 440,523,659,784, 659,587,523,440], bass: [110,110,165,165, 147,147,196,196] },
    // 7. 엔드: 최강 악마 기사 최종 결전!
    end:     { bpm: 168, wave: 'sawtooth', melody: [220,0,262,311, 330,311,262,220, 196,220,262,330, 392,349,330,294], bass: [98,98,147,98, 87,87,131,147] }
  },
  ensureStart() {
    if (!Sound.enabled) return;
    Sound.init();
    if (!Sound.ctx) return;
    if (Sound.ctx.state === 'suspended') Sound.ctx.resume();
    if (!this.started) {
      this.started = true;
      this.playLoop();
    }
  },
  stop() {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    this.started = false;
  },
  playNote(freq, dur, type, vol) {
    if (!freq || !Sound.ctx || !Sound.enabled) return;
    const now = Sound.ctx.currentTime;
    const osc = Sound.ctx.createOscillator();
    const gain = Sound.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(Sound.ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.01);
  },
  playLoop() {
    if (!Sound.enabled) {
      this.started = false;
      return;
    }
    const stage = STAGES[state.currentStage] || STAGES[0];
    const theme = this.themes[stage.theme] || this.themes.jungle;
    const bpm = state.bossActive ? theme.bpm * 1.15 : theme.bpm;
    const stepMs = (60 / bpm / 2) * 1000;

    if (!state.pausedForModal) {
      const mFreq = theme.melody[this.step % theme.melody.length];
      const bFreq = theme.bass[this.step % theme.bass.length];
      this.playNote(mFreq, stepMs / 1000 * 0.85, theme.wave, 0.045);
      this.playNote(bFreq, stepMs / 1000 * 0.9, 'triangle', 0.055);
      this.step += 1;
    }
    this.timer = setTimeout(() => this.playLoop(), stepMs);
  }
};

const state = {
  gold: 100,
  mode: 'stage', // 'stage' | 'town' | 'practice'
  currentStage: 0,
  unlockedStage: 0,
  wave: 1,
  waveKills: 0,
  bossActive: false,
  bossWaitingChallenge: false,
  chestOpens: 0,
  ultGauge: 0,
  shieldBuffTimer: 0,
  invisibleTimer: 0,
  disguiseTimer: 0,
  poisonZones: [],
  houseNpcs: [],
  isNight: false,
  dayNightTimer: 35,
  totalKills: 0,
  guildRankIdx: 0,
  questStats: { kills: 0, nightKills: 0, ults: 0, bosses: 0 },
  foodInventory: {},
  foodBuff: { atkBonus: 0, critBonus: 0, timer: 0 },
  activeCharId: 'warrior',
  ownedIds: ['warrior'],
  charStates: {},
  ownedSwords: ['basic_sword'],
  equippedSwordId: 'basic_sword',
  luckBuff: LUCK_BUFFS[0],
  hero: null,
  monsters: [],
  projectiles: [],
  enemyProjectiles: [],
  effects: [],
  floaters: [],
  coins: [],
  ultBanner: null,
  shakeTime: 0,
  shakeIntensity: 0,
  spawnTimer: 0,
  pausedForModal: false,
  pendingChestGuaranteedMin: null,
  returnToJungleAfterChest: false
};

// 캐릭터 스탯 계산
function getEquippedSword() {
  return SWORDS.find(s => s.id === state.equippedSwordId) || SWORDS[0];
}

function getExpNeeded(level) {
  return Math.round(35 * Math.pow(1.25, level - 1));
}

function getCharStats(id) {
  const def = CHARACTERS.find(c => c.id === id);
  const cs = state.charStates[id] || { level: 1, stars: 1, exp: 0 };
  const rarity = RARITIES[def.rarity];
  const lvMult = 1 + (cs.level - 1) * 0.22;
  const starMult = 1 + (cs.stars - 1) * rarity.starAtkBonus;
  const atkMult = state.luckBuff ? state.luckBuff.atkMult : 1;
  const guildMult = 1 + (GUILD_RANKS[state.guildRankIdx]?.atkPct || 0);
  const foodAtkMult = 1 + (state.foodBuff.timer > 0 ? state.foodBuff.atkBonus : 0);
  const foodCrit = state.foodBuff.timer > 0 ? state.foodBuff.critBonus : 0;
  const isNightBoosted = Boolean(state.isNight && def.nightBoost);
  const nightAtkMult = isNightBoosted ? 1.4 : 1.0;
  const nightCrit = isNightBoosted ? 0.15 : 0;
  const swordBonus = getEquippedSword().atkBonus;

  const maxHp = Math.round(def.baseHp * lvMult * starMult);
  const atk = Math.round((def.baseAtk * lvMult * starMult + swordBonus) * atkMult * guildMult * foodAtkMult * nightAtkMult);
  const critChance = Math.min(0.95, def.critChance + (state.luckBuff ? state.luckBuff.critBonus : 0) + foodCrit + nightCrit);
  const lvUpCost = Math.round(25 * Math.pow(1.22, cs.level - 1));
  const expNeeded = getExpNeeded(cs.level);
  return { def, cs, maxHp, atk, critChance, lvUpCost, expNeeded, isNightBoosted };
}

function initCharState(id) {
  if (!state.charStates[id]) {
    const def = CHARACTERS.find(c => c.id === id);
    state.charStates[id] = { level: 1, stars: 1, hp: def.baseHp, exp: 0 };
  }
  if (state.charStates[id].exp == null) state.charStates[id].exp = 0;
}

function grantExp(id, amount) {
  initCharState(id);
  const cs = state.charStates[id];
  cs.exp += amount;
  let leveled = false;
  while (cs.exp >= getExpNeeded(cs.level)) {
    cs.exp -= getExpNeeded(cs.level);
    cs.level += 1;
    leveled = true;
  }
  if (leveled) {
    const stats = getCharStats(id);
    cs.hp = stats.maxHp;
    Sound.play('levelup');
    if (state.hero && state.hero.id === id) {
      addFloater(state.hero.x, state.hero.y - 84, `✨ 자동 레벨업! Lv.${cs.level}`, '#69f0ae', true);
    }
    showToast(`🎉 ${stats.def.name} 경험치 가득! Lv.${cs.level} 자동 레벨업!`);
    renderHouseRoster();
  }
}

function saveGame() {
  const savedActiveId = state.ownedIds.includes(state.activeCharId)
    ? state.activeCharId
    : state.ownedIds[0];
  const payload = {
    gold: state.gold,
    currentStage: state.currentStage,
    unlockedStage: state.unlockedStage,
    chestOpens: state.chestOpens,
    activeCharId: savedActiveId,
    ownedIds: state.ownedIds,
    charStates: state.charStates,
    ownedSwords: state.ownedSwords,
    equippedSwordId: state.equippedSwordId,
    totalKills: state.totalKills,
    guildRankIdx: state.guildRankIdx,
    questStats: state.questStats,
    foodInventory: state.foodInventory
  };
  localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
}

function loadGame() {
  const raw = localStorage.getItem(SAVE_KEY);
  if (raw) {
    try {
      const data = JSON.parse(raw);
      state.gold = data.gold ?? 100;
      state.currentStage = data.currentStage ?? 0;
      state.unlockedStage = data.unlockedStage ?? 0;
      state.chestOpens = data.chestOpens ?? 0;
      state.activeCharId = data.activeCharId || 'warrior';
      state.ownedIds = Array.isArray(data.ownedIds) && data.ownedIds.length ? data.ownedIds : ['warrior'];
      state.charStates = data.charStates || {};
      state.ownedSwords = Array.isArray(data.ownedSwords) && data.ownedSwords.length ? data.ownedSwords : ['basic_sword'];
      state.equippedSwordId = data.equippedSwordId || 'basic_sword';
      state.totalKills = data.totalKills ?? 0;
      state.guildRankIdx = data.guildRankIdx ?? 0;
      if (data.questStats) state.questStats = { ...state.questStats, ...data.questStats };
      if (data.foodInventory) state.foodInventory = data.foodInventory;
    } catch (e) {
      console.warn('Save load failed', e);
    }
  }
  for (const id of state.ownedIds) {
    initCharState(id);
    const stats = getCharStats(id);
    if (state.charStates[id].hp == null || state.charStates[id].hp <= 0) {
      state.charStates[id].hp = stats.maxHp;
    }
  }
}

function rollLuckBuff() {
  const idx = Math.floor(Math.random() * LUCK_BUFFS.length);
  state.luckBuff = LUCK_BUFFS[idx];
  document.getElementById('luck-buff-pill').textContent = state.luckBuff.label;
}

function spawnHero(charId, fromHouse = true) {
  state.activeCharId = charId;
  initCharState(charId);
  const stats = getCharStats(charId);
  const cs = state.charStates[charId];
  cs.hp = Math.min(stats.maxHp, Math.max(1, cs.hp));
  state.hero = {
    id: charId,
    def: stats.def,
    x: fromHouse ? 130 : 250,
    y: GROUND_Y,
    vy: 0,
    onGround: true,
    jumpsLeft: 2,
    facing: 1,
    dropThroughTimer: 0,
    atkCooldown: 0.2,
    skillCooldown: 0,
    swingTimer: 0,
    hitFlash: 0,
    walking: false
  };
  renderHouseRoster();
  updateHUD();
}

// X 키 보조 스킬! (어둠의 기사: 다크 빔 / 시간의 마왕: 분초 난타)
function triggerSkillX() {
  if (!state.hero || state.pausedForModal) return;
  const hero = state.hero;
  if (hero.skillCooldown > 0) {
    showToast(`⏳ 스킬 쿨타임 중! (${hero.skillCooldown.toFixed(1)}초)`);
    return;
  }

  const stats = getCharStats(hero.id);
  const def = stats.def;
  const skill = def.skillX;
  hero.skillCooldown = skill ? skill.cooldown : 3.0;
  hero.swingTimer = 0.24;

  const isCrit = Math.random() < stats.critChance;
  const baseDmg = stats.atk * (skill ? skill.mult : 1.8) * (isCrit ? 2.4 : 1.0);

  if (skill && skill.type === 'dark_beam') {
    Sound.play('ult');
    addFloater(hero.x, hero.y - 78, '🖤 다크 빔!', '#e040fb', true);
    state.projectiles.push({
      type: 'dark_beam',
      color: '#aa00ff',
      x: hero.x + 28 * hero.facing,
      y: hero.y - 36,
      speed: 740 * hero.facing,
      vy: 0,
      maxDist: 380,
      traveled: 0,
      dmg: baseDmg,
      isCrit
    });
  } else if (skill && skill.type === 'clock_hands') {
    Sound.play('crit');
    addFloater(hero.x, hero.y - 78, '⏳ 분초 난타!', '#00e5ff', true);
    for (const vy of [-85, 0, 85]) {
      state.projectiles.push({
        type: 'clock_hand',
        color: '#00e5ff',
        x: hero.x + 24 * hero.facing,
        y: hero.y - 36,
        speed: 620 * hero.facing,
        vy,
        maxDist: 360,
        traveled: 0,
        dmg: baseDmg,
        isCrit
      });
    }
  } else if (skill && skill.type === 'report') {
    Sound.play('crit');
    addFloater(hero.x, hero.y - 78, '📄 보고서 발사!', '#ffffff', true);
    state.projectiles.push({
      type: 'report',
      color: '#ffffff',
      x: hero.x + 24 * hero.facing,
      y: hero.y - 36,
      speed: 580 * hero.facing,
      vy: 0,
      maxDist: 340,
      traveled: 0,
      dmg: baseDmg,
      isCrit
    });
  } else if (skill && skill.type === 'textbook') {
    Sound.play('crit');
    addFloater(hero.x, hero.y - 78, '📚 교과서 투척!', '#42a5f5', true);
    state.projectiles.push({
      type: 'textbook',
      color: '#1e88e5',
      x: hero.x + 24 * hero.facing,
      y: hero.y - 36,
      speed: 560 * hero.facing,
      vy: 0,
      maxDist: 340,
      traveled: 0,
      dmg: baseDmg,
      isCrit
    });
  } else if (skill && skill.type === 'poison_gas') {
    Sound.play('crit');
    const gx = hero.x + 120 * hero.facing;
    const gy = hero.y - 30;
    addFloater(hero.x, hero.y - 78, '☠️ 독가스 (2초)!', '#00e676', true);
    addEffect('poison_gas', gx, gy, 72, '#00e676', 2.0);
    state.poisonZones.push({ x: gx, y: gy, radius: 95, dmg: baseDmg, timer: 2.0, tick: 0 });
  } else if (skill && skill.type === 'space_twist') {
    Sound.play('ult');
    addFloater(hero.x, hero.y - 78, '🌀 공간 비틀기!', '#b388ff', true);
    for (const m of [...state.monsters]) {
      addEffect('space_twist', m.x, (m.y ?? GROUND_Y) - 30, 48, '#b388ff', 0.4);
      dealDamageToMonster(m, baseDmg, isCrit);
    }
  } else if (skill && skill.type === 'clock_hammer_slam') {
    Sound.play('ult');
    addFloater(hero.x, hero.y - 78, '🔨 시계 해머!', '#ffd54f', true);
    state.shakeTime = 0.2;
    state.shakeIntensity = 9;
    for (const m of [...state.monsters]) {
      if (Math.abs(m.x - hero.x) <= 220) {
        addEffect('boom', m.x, (m.y ?? GROUND_Y) - 30, 52, '#ffd54f', 0.3);
        dealDamageToMonster(m, baseDmg, isCrit);
      }
    }
  } else if (skill && skill.type === 'space_wipe') {
    Sound.play('ult');
    state.shakeTime = 0.35;
    state.shakeIntensity = 15;
    addFloater(hero.x, hero.y - 78, '🌌 공간 독! 화면 소멸!', '#ff00ff', true);
    for (const m of [...state.monsters]) {
      addEffect('bigbang_crack', m.x, (m.y ?? GROUND_Y) - 30, 80, '#ff00ff', 0.45);
      dealDamageToMonster(m, m.isBoss ? baseDmg : m.hp + 9999, true);
    }
  } else {
    Sound.play('crit');
    addFloater(hero.x, hero.y - 74, '💥 강타!', '#ffca28', true);
    state.projectiles.push({
      type: def.projectile || 'fireball',
      color: def.colors.accent,
      x: hero.x + 22 * hero.facing,
      y: hero.y - 36,
      speed: 580 * hero.facing,
      vy: 0,
      maxDist: 340,
      traveled: 0,
      dmg: baseDmg,
      isCrit
    });
  }
}

function ensureNonPreviewHero() {
  if (!state.ownedIds.includes(state.activeCharId)) {
    state.activeCharId = state.ownedIds[0];
  }
}

function startStage(stageIdx) {
  ensureNonPreviewHero();
  state.mode = 'stage';
  state.currentStage = stageIdx;
  state.wave = 1;
  state.waveKills = 0;
  state.bossActive = false;
  state.bossWaitingChallenge = false;
  state.monsters = [];
  state.projectiles = [];
  state.enemyProjectiles = [];
  state.effects = [];
  state.spawnTimer = 0.4;
  rollLuckBuff();
  spawnHero(state.activeCharId, true);
  updateStageTabs();
  updateHUD();
}

function startTown() {
  ensureNonPreviewHero();
  state.mode = 'town';
  state.bossActive = false;
  state.bossWaitingChallenge = false;
  state.monsters = [];
  state.projectiles = [];
  state.enemyProjectiles = [];
  state.effects = [];
  spawnHero(state.activeCharId, true);
  updateStageTabs();
  updateHUD();
  showToast('🏠 평화로운 마을! 집·합성실·상점을 클릭해 보세요!');
}

function enterHouse() {
  ensureNonPreviewHero();
  state.mode = 'house';
  state.bossActive = false;
  state.bossWaitingChallenge = false;
  state.monsters = [];
  state.projectiles = [];
  state.enemyProjectiles = [];
  state.effects = [];

  const chats = ['따뜻하다~', '모닥불 최고!', '졸려... Zzz', '상자 또 열자!', '침대 폭신해!', '오늘 운빨 대박!'];
  state.houseNpcs = state.ownedIds
    .filter(id => id !== state.activeCharId)
    .map((id, idx) => ({
      id,
      def: CHARACTERS.find(c => c.id === id),
      x: 220 + ((idx * 130) % 680),
      vx: (idx % 2 === 0 ? 1 : -1) * (40 + (idx % 3) * 15),
      moveTimer: 1.5 + Math.random() * 2,
      chat: chats[idx % chats.length],
      chatTimer: 2.0 + Math.random() * 3
    }));

  spawnHero(state.activeCharId, true);
  updateStageTabs();
  updateHUD();
  showToast('🛋️ 집 안에 들어왔어요! 침대와 모닥불을 클릭해 보세요!');
}

function startPractice() {
  state.mode = 'practice';
  state.bossActive = false;
  state.bossWaitingChallenge = false;
  state.monsters = [];
  state.projectiles = [];
  state.enemyProjectiles = [];
  state.effects = [];
  state.spawnTimer = 0.2;
  spawnHero(state.activeCharId, true);
  updateStageTabs();
  updateHUD();
  showToast('🎯 슬라임 연습장! 다치지 않고 마음껏 때리며 경험치와 골드를 모아보세요.');
}

function spawnWaveMonster() {
  if (state.mode === 'town') return;
  if (state.mode === 'practice') {
    const onPlatform = Math.random() < 0.45;
    const plat = onPlatform ? PLATFORMS[Math.floor(Math.random() * PLATFORMS.length)] : null;
    state.monsters.push({
      name: '연습용 슬라임',
      hp: 110 + state.currentStage * 60,
      maxHp: 110 + state.currentStage * 60,
      atk: 0,
      gold: 4 + state.currentStage * 3,
      exp: 6 + state.currentStage * 3,
      color: '#81c784',
      size: 30,
      style: 'slime',
      isBoss: false,
      x: plat ? plat.x + plat.w - 30 : 980,
      y: plat ? plat.y : GROUND_Y,
      plat,
      patrolDir: -1,
      atkCooldown: 99,
      hitFlash: 0
    });
    return;
  }

  const stage = STAGES[state.currentStage];
  const tpl = stage.monsters[Math.floor(Math.random() * stage.monsters.length)];
  const waveScale = 1 + (state.wave - 1) * 0.22;

  // 약 50% 확률로 상단 플랫폼에서 악당 등장!
  const onPlatform = Math.random() < 0.5;
  const plat = onPlatform ? PLATFORMS[Math.floor(Math.random() * PLATFORMS.length)] : null;
  const spawnX = plat ? plat.x + plat.w - 30 : 1050;
  const spawnY = plat ? plat.y : GROUND_Y;

  state.monsters.push({
    name: tpl.name,
    hp: Math.round(tpl.hp * 0.9 * waveScale),
    maxHp: Math.round(tpl.hp * 0.9 * waveScale),
    atk: Math.round(tpl.atk * 1.25 * waveScale),
    gold: Math.round(tpl.gold * waveScale),
    color: tpl.color,
    size: tpl.size,
    style: tpl.style,
    isBoss: false,
    x: spawnX,
    y: spawnY,
    plat,
    patrolDir: -1,
    atkCooldown: 0.8,
    hitFlash: 0
  });
}

function spawnBoss() {
  const stage = STAGES[state.currentStage];
  const b = stage.boss;
  state.bossActive = true;
  state.bossWaitingChallenge = false;
  state.monsters = [{
    name: b.name,
    emoji: b.emoji,
    hp: b.hp,
    maxHp: b.hp,
    atk: b.atk,
    gold: b.gold,
    color: b.color,
    accent: b.accent,
    size: b.size,
    style: b.style,
    isBoss: true,
    x: 920,
    y: GROUND_Y,
    plat: null,
    atkCooldown: 1.0,
    specialTimer: 2.5,
    slamState: null,
    slamTimer: 0,
    nextPattern: 'ranged',
    hitFlash: 0
  }];
  showToast(`⚠️ 보스 등장! [${b.name}]`);
  updateHUD();
}

function addFloater(x, y, text, color = '#ffffff', isLucky = false) {
  state.floaters.push({ x, y, text, color, isLucky, timer: 0.75 });
}

function addEffect(kind, x, y, radius, color, maxTimer = 0.25) {
  state.effects.push({ kind, x, y, radius, color, timer: maxTimer, maxTimer });
}

function dealDamageToMonster(m, rawDmg, isCrit = false) {
  if (!m || m.hp <= 0) return;
  const dmg = Math.max(1, Math.round(rawDmg));
  m.hp -= dmg;
  m.hitFlash = 0.1;

  const fy = (m.y ?? GROUND_Y) - m.size - 26;
  if (isCrit) {
    Sound.play('crit');
    addFloater(m.x, fy, `🍀 대박! ${dmg}`, '#ffea00', true);
    state.shakeTime = 0.14;
    state.shakeIntensity = 6;
  } else {
    Sound.play('hit');
    addFloater(m.x + (Math.random() - 0.5) * 20, fy + 10, `${dmg}`, '#ffffff', false);
  }

  // 성기사 적중 시 회복
  const heroDef = state.hero.def;
  if (heroDef.healOnHit) {
    const cs = state.charStates[heroDef.id];
    const stats = getCharStats(heroDef.id);
    cs.hp = Math.min(stats.maxHp, cs.hp + heroDef.healOnHit);
  }

  // 필살기 게이지 충전
  const ultMult = state.luckBuff ? state.luckBuff.ultMult : 1;
  state.ultGauge = Math.min(100, state.ultGauge + 12 * ultMult);

  if (m.hp <= 0) {
    onMonsterDefeated(m);
  }
}

function onMonsterDefeated(m) {
  const goldMult = state.luckBuff ? state.luckBuff.goldMult : 1;
  const gained = Math.round(m.gold * goldMult);
  state.gold += gained;

  for (let i = 0; i < (m.isBoss ? 8 : 3); i++) {
    state.coins.push({
      x: m.x + (Math.random() - 0.5) * 30,
      y: 350 - Math.random() * 20,
      vx: -140 - Math.random() * 80,
      vy: -120 - Math.random() * 80,
      timer: 0.65
    });
  }
  addFloater(m.x, (m.y ?? GROUND_Y) - 65, `+${gained}🪙`, '#ffd54f', false);

  // 길드 처치 수 & 퀘스트 진행도 누적!
  if (state.mode !== 'practice') {
    state.totalKills += 1;
    state.questStats.kills += 1;
    if (state.isNight) state.questStats.nightKills += 1;
    if (m.isBoss) state.questStats.bosses += 1;
  }

  // 경험치 획득 & 자동 레벨업!
  const expGain = m.exp || (m.isBoss ? 70 + state.currentStage * 40 : 14 + state.currentStage * 10);
  if (state.hero) {
    grantExp(state.hero.id, expGain);
  }

  if (m.isBoss) {
    state.bossActive = false;
    state.monsters = [];
    // 홈페이지 랭킹에 지금까지 처치한 몬스터 수를 알린다
    dispatchEvent(new CustomEvent('teogames:score', { detail: { board: 'kills', value: state.totalKills } }));
    const stage = STAGES[state.currentStage];
    if (state.currentStage >= state.unlockedStage && state.currentStage < STAGES.length - 1) {
      state.unlockedStage = state.currentStage + 1;
      updateStageTabs();
    }
    if (state.currentStage === STAGES.length - 1) {
      showToast(`🏆 ${stage.boss.name} 격파! 상자를 열면 다시 1. 정글부터 시작합니다!`);
      state.pendingChestGuaranteedMin = 'hero';
      state.returnToJungleAfterChest = true;
    } else {
      showToast(`🎉 ${stage.name} 클리어! 보물 상자가 도착했어요!`);
      state.pendingChestGuaranteedMin = null;
      state.returnToJungleAfterChest = false;
    }
    saveGame();
    openChestModal(`${stage.name} 클리어 상자!`, `${stage.boss.name}을(를) 물리쳤어요!`, true);
  } else {
    const idx = state.monsters.indexOf(m);
    if (idx !== -1) state.monsters.splice(idx, 1);

    if (state.mode === 'practice') {
      saveGame();
      updateHUD();
      return;
    }

    state.waveKills += 1;
    const stage = STAGES[state.currentStage];
    if (!state.bossWaitingChallenge && state.waveKills >= stage.monstersPerWave) {
      if (state.wave < stage.waves) {
        state.wave += 1;
        state.waveKills = 0;
        showToast(`🌊 웨이브 ${state.wave} / ${stage.waves} 시작!`);
      } else {
        spawnBoss();
      }
    }
  }
  saveGame();
  updateHUD();
}

// 스페이스바 필살기 발동!
function triggerUltimate() {
  if (state.ultGauge < 100 || !state.hero || state.pausedForModal) return;
  state.ultGauge = 0;
  state.questStats.ults += 1;
  Sound.play('ult');
  state.shakeTime = 0.25;
  state.shakeIntensity = 14;

  const stats = getCharStats(state.hero.id);
  const def = stats.def;
  state.ultBanner = { text: `${def.name} - ${def.ultName}!`, timer: 1.35 };

  // 탱커/성기사/천사/빛의 기사/에테론 기사 특수 효과
  if (def.id === 'tanker') {
    state.shieldBuffTimer = 4.5;
    addFloater(state.hero.x, state.hero.y - 80, '🛡️ 무적 방패!', '#00e5ff', true);
  } else if (def.id === 'paladin' || def.id === 'angel' || def.id === 'light_knight') {
    const cs = state.charStates[def.id];
    cs.hp = Math.min(stats.maxHp, cs.hp + Math.round(stats.maxHp * 0.4));
    addFloater(state.hero.x, state.hero.y - 80, '💚 대폭 회복!', '#69f0ae', true);
  } else if (def.id === 'etheron_knight') {
    state.shieldBuffTimer = 5.5;
    const cs = state.charStates[def.id];
    cs.hp = Math.min(stats.maxHp, cs.hp + Math.round(stats.maxHp * 0.55));
    addFloater(state.hero.x, state.hero.y - 80, '⚔️ 에테론 무적 & 회복!', '#ffea00', true);
  } else if (def.id === 'dragon_knight') {
    addEffect('flame_dragon', Math.max(80, state.hero.x - 40), state.hero.y - 70, 90, '#ff6d00', 0.95);
  } else if (def.id === 'white_shadow') {
    state.invisibleTimer = 6.0;
    addFloater(state.hero.x, state.hero.y - 84, '👻 투명화 (무적 6초)!', '#00e676', true);
  } else if (def.id === 'spy') {
    state.disguiseTimer = 6.0;
    addFloater(state.hero.x, state.hero.y - 84, '🎭 하얀 가면 위장! (우리 편인 척 6초!)', '#ffffff', true);
  } else if (def.id === 'space_keeper') {
    addFloater(state.hero.x, state.hero.y - 84, '🌊 공간 출렁임!', '#00e5ff', true);
    for (const m of state.monsters) {
      m.x = Math.min(m.plat ? m.plat.x + m.plat.w - 24 : 1030, m.x + 110);
    }
  } else if (def.id === 'time_keeper') {
    addFloater(state.hero.x, state.hero.y - 84, '🕰️ 시계 떨어뜨리기!', '#ffd54f', true);
    for (const m of state.monsters) {
      addEffect('falling_clock', m.x, (m.y ?? GROUND_Y) - 35, 50, '#ffd54f', 0.45);
    }
  } else if (def.id === 'teacher') {
    addFloater(state.hero.x, state.hero.y - 84, '📢 잔소리 폭격!!', '#ff5252', true);
  } else if (def.id === 'spacetime_lord') {
    addEffect('serpent_ghost', 80, 200, 90, '#00e5ff', 0.95);
    addFloater(state.hero.x, state.hero.y - 84, '🐍 공간과 시간 뱀 몰기!', '#ff00ff', true);
  }

  // 모든 화면 적에게 강력한 필살기 타격
  const targets = [...state.monsters];
  const mult = def.rarity === 'eternal' ? 12.0
    : def.id === 'etheron_knight' ? 9.0
    : def.rarity === 'transcendent' ? 8.0
    : def.rarity === 'secret' ? 6.5
    : def.rarity === 'mythic' ? 5.2
    : 4.0;
  for (const m of targets) {
    const my = m.y ?? GROUND_Y;
    addEffect('pillar', m.x, my, 50, def.colors.accent, 0.42);
    addEffect('boom', m.x, my - 35, 72, def.colors.accent, 0.38);
    const dmg = stats.atk * mult * (0.95 + Math.random() * 0.25);
    dealDamageToMonster(m, dmg, true);
  }
  updateHUD();
}

function fuseSpacetimeLord() {
  const canFuse =
    state.ownedIds.includes('space_keeper') &&
    state.ownedIds.includes('time_keeper') &&
    !state.ownedIds.includes('spacetime_lord');
  if (!canFuse) return;

  state.ownedIds.push('spacetime_lord');
  initCharState('spacetime_lord');
  const st = getCharStats('spacetime_lord');
  state.charStates['spacetime_lord'].hp = st.maxHp;

  Sound.play('chest');
  Sound.play('ult');
  state.shakeTime = 0.4;
  state.shakeIntensity = 16;
  spawnHero('spacetime_lord', true);
  showToast('🐍✨ 합성 대성공! 영원 등급 [시공간을 뛰어넘은 자] 탄생!');
  saveGame();
  renderHouseRoster();
  updateHUD();
}

function previewEtheronKnight() {
  if (state.mode !== 'practice') {
    showToast('🎯 에테론 기사 체험은 연습장에서만 할 수 있어요!');
    return;
  }
  initCharState('etheron_knight');
  const st = getCharStats('etheron_knight');
  state.charStates['etheron_knight'].hp = st.maxHp;
  state.ultGauge = 100; // 바로 필살기도 써볼 수 있게 100% 충전!
  Sound.play('ult');
  spawnHero('etheron_knight', true);
  showToast('⚔️ [체험 모드] 에테론 기사 등장! Space바로 필살기도 써보세요!');
}

// 전투 중 집에서 캐릭터 교체 (연습장에서는 모든 캐릭터 체험 가능!)
function switchCharacter(id) {
  const isPractice = state.mode === 'practice';
  if (!isPractice && !state.ownedIds.includes(id)) return;
  if (id === state.activeCharId) return;
  initCharState(id);
  const cs = state.charStates[id];
  if (isPractice && !state.ownedIds.includes(id)) {
    cs.hp = getCharStats(id).maxHp;
    state.ultGauge = 100; // 체험 시 필살기도 바로 써볼 수 있게!
  }
  if (cs.hp <= 0) {
    showToast('💤 이 친구는 집에서 아직 회복 중이에요!');
    return;
  }
  spawnHero(id, true);
  const name = CHARACTERS.find(c => c.id === id).name;
  showToast(isPractice && !state.ownedIds.includes(id) ? `👁️ [체험] ${name} 출동! (Space 필살기 충전!)` : `🏠 ${name} 출동!`);
}

// 레벨업
function levelUpActiveHero() {
  const id = state.activeCharId;
  const stats = getCharStats(id);
  if (state.gold < stats.lvUpCost) {
    showToast('🪙 골드가 부족해요!');
    return;
  }
  state.gold -= stats.lvUpCost;
  state.charStates[id].level += 1;
  const newStats = getCharStats(id);
  state.charStates[id].hp = newStats.maxHp; // 레벨업 시 풀회복 보너스!
  Sound.play('levelup');
  addFloater(state.hero.x, 270, `⬆️ LEVEL UP! Lv.${state.charStates[id].level}`, '#69f0ae', true);
  saveGame();
  renderHouseRoster();
  updateHUD();
}

// 상자 가격 계산 (최대 500골드 상한!)
function getChestCost() {
  return Math.min(500, 100 + state.chestOpens * 20);
}

// 상자 뽑기 로직 (중복 완화 + 미보유 우선 보정)
function rollChestCharacter(minRarityKey = null) {
  const order = ['common', 'uncommon', 'rare', 'hero', 'legend', 'mythic', 'transcendent', 'secret'];
  const minIdx = minRarityKey ? order.indexOf(minRarityKey) : 0;
  const allowed = order.slice(minIdx).map(k => RARITIES[k]);
  const totalWeight = allowed.reduce((sum, r) => sum + r.weight, 0);

  let roll = Math.random() * totalWeight;
  let chosenRarity = allowed[0].key;
  for (const r of allowed) {
    roll -= r.weight;
    if (roll <= 0) {
      chosenRarity = r.key;
      break;
    }
  }

  let pool = CHARACTERS.filter(c => c.rarity === chosenRarity && !c.fusionOnly);
  let unowned = pool.filter(c => !state.ownedIds.includes(c.id));

  // 해당 등급을 다 모았으면 60% 확률로 아직 못 모은 다른 등급으로 재추첨!
  if (unowned.length === 0 && Math.random() < 0.6) {
    const allUnowned = CHARACTERS.filter(c => !c.fusionOnly && !state.ownedIds.includes(c.id) && order.indexOf(c.rarity) >= minIdx);
    if (allUnowned.length > 0) {
      return allUnowned[Math.floor(Math.random() * allUnowned.length)];
    }
  }

  // 같은 등급 내에서도 80% 확률로 안 가진 캐릭터 우선!
  if (unowned.length > 0 && Math.random() < 0.8) {
    pool = unowned;
  }
  if (pool.length === 0) {
    return CHARACTERS.find(c => c.id === 'time_lord');
  }
  return pool[Math.floor(Math.random() * pool.length)];
}

function fuseEtheronKnight() {
  const canFuse =
    state.ownedIds.includes('dark_knight') &&
    state.ownedIds.includes('light_knight') &&
    !state.ownedIds.includes('etheron_knight');
  if (!canFuse) return;

  state.ownedIds.push('etheron_knight');
  initCharState('etheron_knight');
  const st = getCharStats('etheron_knight');
  state.charStates['etheron_knight'].hp = st.maxHp;

  Sound.play('chest');
  Sound.play('ult');
  state.shakeTime = 0.35;
  state.shakeIntensity = 14;
  spawnHero('etheron_knight', true);
  showToast('⚔️✨ 합성 대성공! 초월 영웅 [에테론 기사] 탄생!');
  saveGame();
  renderHouseRoster();
  updateHUD();
}

function openChestModal(title, subtitle, isFreeStageChest = false) {
  state.pausedForModal = true;
  const modal = document.getElementById('chest-modal');
  document.getElementById('chest-modal-title').textContent = title;
  document.getElementById('chest-modal-subtitle').textContent = subtitle;
  document.getElementById('chest-icon').textContent = '🧰';
  document.getElementById('chest-icon').className = 'chest-bounce';
  document.getElementById('chest-rays').classList.add('hidden');
  document.getElementById('chest-result').classList.add('hidden');
  document.getElementById('btn-open-chest').classList.remove('hidden');
  document.getElementById('btn-close-chest').classList.add('hidden');
  modal.dataset.free = isFreeStageChest ? '1' : '0';
  modal.classList.remove('hidden');
}

function handleOpenChestClick() {
  const btnOpen = document.getElementById('btn-open-chest');
  btnOpen.classList.add('hidden');
  const icon = document.getElementById('chest-icon');
  icon.className = 'chest-shake';

  setTimeout(() => {
    const picked = rollChestCharacter(state.pendingChestGuaranteedMin);
    state.pendingChestGuaranteedMin = null;
    const rarity = RARITIES[picked.rarity];

    icon.className = '';
    icon.textContent = picked.emoji;
    document.getElementById('chest-rays').classList.remove('hidden');

    const resBox = document.getElementById('chest-result');
    resBox.classList.remove('hidden');
    const badge = document.getElementById('result-rarity-badge');
    badge.className = `rarity-tag ${rarity.css}`;
    badge.textContent = rarity.name;

    document.getElementById('result-char-name').textContent = picked.name;
    document.getElementById('result-char-desc').textContent = picked.desc;

    const isNew = !state.ownedIds.includes(picked.id);
    if (isNew) {
      state.ownedIds.push(picked.id);
      initCharState(picked.id);
      const st = getCharStats(picked.id);
      state.charStates[picked.id].hp = st.maxHp;
      document.getElementById('result-bonus-text').textContent = '✨ 새로운 동료가 집에 들어왔어요!';
    } else {
      state.charStates[picked.id].stars += 1;
      document.getElementById('result-bonus-text').textContent =
        `⭐ 중복! 각성해서 ★${state.charStates[picked.id].stars}로 더 강해졌어요!`;
    }

    Sound.play('chest');
    saveGame();
    renderHouseRoster();
    updateHUD();
    document.getElementById('btn-close-chest').classList.remove('hidden');
  }, 650);
}

// 메인 업데이트 루프
let lastTime = performance.now();
function gameLoop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  if (!state.pausedForModal) {
    updateBattle(dt);
  }

  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  Renderer.draw(ctx, state, now / 1000);

  requestAnimationFrame(gameLoop);
}

function updateBattle(dt) {
  if (state.shakeTime > 0) state.shakeTime = Math.max(0, state.shakeTime - dt);
  if (state.shieldBuffTimer > 0) state.shieldBuffTimer = Math.max(0, state.shieldBuffTimer - dt);
  if (state.invisibleTimer > 0) state.invisibleTimer = Math.max(0, state.invisibleTimer - dt);
  if (state.disguiseTimer > 0) state.disguiseTimer = Math.max(0, state.disguiseTimer - dt);
  if (state.foodBuff.timer > 0) {
    state.foodBuff.timer = Math.max(0, state.foodBuff.timer - dt);
    if (state.foodBuff.timer === 0) {
      state.foodBuff.atkBonus = 0;
      state.foodBuff.critBonus = 0;
    }
  }
  if (state.ultBanner) {
    state.ultBanner.timer -= dt;
    if (state.ultBanner.timer <= 0) state.ultBanner = null;
  }

  // 2초 지속 독가스 구름 데미지 처리
  for (let i = state.poisonZones.length - 1; i >= 0; i--) {
    const pz = state.poisonZones[i];
    pz.timer -= dt;
    pz.tick -= dt;
    if (pz.tick <= 0) {
      pz.tick = 0.4;
      for (const m of [...state.monsters]) {
        if (Math.hypot(m.x - pz.x, (m.y ?? GROUND_Y) - pz.y) <= pz.radius + m.size) {
          dealDamageToMonster(m, pz.dmg, false);
        }
      }
    }
    if (pz.timer <= 0) state.poisonZones.splice(i, 1);
  }

  // 집 안에서 돌아다니는 동료들 AI + 마을/집 고속 회복
  if (state.mode === 'house') {
    for (const npc of state.houseNpcs) {
      npc.moveTimer -= dt;
      if (npc.moveTimer <= 0) {
        npc.moveTimer = 1.5 + Math.random() * 2.5;
        const r = Math.random();
        npc.vx = r < 0.35 ? 0 : (r < 0.68 ? 1 : -1) * (40 + Math.random() * 35);
      }
      npc.x = Math.max(130, Math.min(980, npc.x + npc.vx * dt));
      if (npc.x <= 132) npc.vx = Math.abs(npc.vx);
      if (npc.x >= 978) npc.vx = -Math.abs(npc.vx);
      npc.chatTimer -= dt;
      if (npc.chatTimer <= -2.5) {
        const chats = ['따뜻하다~', '모닥불 최고!', '졸려... Zzz', '상자 또 열자!', '침대 폭신해!', '운빨 가즈아!'];
        npc.chat = chats[Math.floor(Math.random() * chats.length)];
        npc.chatTimer = 2.5;
      }
    }
  }

  // 집에서 쉬는 동료들 체력 회복 (마을/집에서는 모두 초고속 회복!)
  const hasAngel = state.ownedIds.includes('angel');
  const inSafeZone = state.mode === 'town' || state.mode === 'house';
  const regenRate = inSafeZone ? 0.28 : hasAngel ? 0.14 : 0.08;
  for (const id of state.ownedIds) {
    if (id === state.activeCharId && !inSafeZone) continue;
    const stats = getCharStats(id);
    const cs = state.charStates[id];
    if (cs.hp < stats.maxHp) {
      cs.hp = Math.min(stats.maxHp, cs.hp + stats.maxHp * regenRate * dt);
    }
  }

  // 낮과 밤 순환 (35초마다 전환, 밤에는 몬스터 대량 소환!)
  state.dayNightTimer -= dt;
  if (state.dayNightTimer <= 0) {
    state.isNight = !state.isNight;
    state.dayNightTimer = 35;
    renderHouseRoster();
    showToast(state.isNight
      ? '🌙 밤이 되었어요! 몬스터가 늘어나고 어둠 영웅들이 강해집니다!'
      : '☀️ 상쾌한 낮이 되었어요!');
  }

  // 몬스터 스폰 (마을/집에서는 몬스터 없음, 밤에는 7마리까지 빠르게 등장!)
  const maxMonsters = state.isNight ? 7 : 4;
  const spawnDelay = state.isNight ? 0.38 : (state.mode === 'practice' ? 0.55 : 0.75);
  if (!inSafeZone && !state.bossActive && state.monsters.length < maxMonsters) {
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      spawnWaveMonster();
      state.spawnTimer = spawnDelay;
    }
  }

  // 영웅 이동, 점프, 플랫폼 착지 및 공격
  const hero = state.hero;
  if (hero) {
    if (hero.hitFlash > 0) hero.hitFlash -= dt;
    if (hero.swingTimer > 0) hero.swingTimer -= dt;
    if (hero.dropThroughTimer > 0) hero.dropThroughTimer -= dt;

    // 좌우 이동
    const moveSpeed = 270;
    let vx = 0;
    if (keys.left) { vx -= moveSpeed; hero.facing = -1; }
    if (keys.right) { vx += moveSpeed; hero.facing = 1; }
    hero.walking = vx !== 0;
    hero.x = Math.max(45, Math.min(1055, hero.x + vx * dt));

    // 중력 & 플랫폼 착지 (날개 달린 영웅은 공중에서 천천히 활강!)
    const prevY = hero.y;
    const hasWings = ['angel', 'light_knight', 'dark_knight', 'etheron_knight'].includes(hero.id);
    hero.vy += 1380 * dt;
    if (hasWings && hero.vy > 135 && hero.dropThroughTimer <= 0) {
      hero.vy = 135;
    }
    hero.y += hero.vy * dt;
    hero.onGround = false;

    if (hero.vy >= 0 && hero.dropThroughTimer <= 0) {
      for (const plat of PLATFORMS) {
        if (hero.x >= plat.x && hero.x <= plat.x + plat.w && prevY <= plat.y + 4 && hero.y >= plat.y) {
          hero.y = plat.y;
          hero.vy = 0;
          hero.onGround = true;
          hero.jumpsLeft = 2;
          break;
        }
      }
    }

    if (hero.y >= GROUND_Y) {
      hero.y = GROUND_Y;
      hero.vy = 0;
      hero.onGround = true;
      hero.jumpsLeft = 2;
    }

    const stats = getCharStats(hero.id);
    hero.atkCooldown = Math.max(0, hero.atkCooldown - dt);
    hero.skillCooldown = Math.max(0, hero.skillCooldown - dt);

    // Z 키를 눌러서 직접 공격!
    if (keys.attack && hero.atkCooldown <= 0) {
      hero.atkCooldown = stats.def.atkInterval;
      hero.swingTimer = 0.22;

      const isCrit = Math.random() < stats.critChance;
      const dmg = stats.atk * (isCrit ? 2.6 + Math.random() * 0.9 : 0.9 + Math.random() * 0.2);

      if (stats.def.weapon === 'bigbang_crash') {
        // 시공의 지배자 일반 공격: 빅뱅 크래시 (화면 전체 균열!)
        state.shakeTime = 0.16;
        state.shakeIntensity = 8;
        addEffect('bigbang_crack', hero.x + 80 * hero.facing, hero.y - 30, 120, '#ff00ff', 0.28);
        let hitAny = false;
        for (const m of [...state.monsters]) {
          if (Math.abs(m.x - hero.x) <= stats.def.range) {
            dealDamageToMonster(m, dmg, isCrit);
            hitAny = true;
          }
        }
        if (!hitAny) Sound.play('hit');
      } else if (stats.def.projectile) {
        state.projectiles.push({
          type: stats.def.projectile,
          color: stats.def.colors.accent,
          x: hero.x + 22 * hero.facing,
          y: hero.y - 36,
          speed: 540 * hero.facing,
          vy: 0,
          maxDist: Math.min(340, stats.def.range + 30),
          traveled: 0,
          dmg,
          isCrit
        });
      } else {
        // 근접 공격: 같은 높이에서 사거리 안의 가장 가까운 적 타격 (적이 없어도 휘두르기!)
        const target = state.monsters.reduce((best, m) => {
          const dist = Math.abs(m.x - hero.x);
          const dy = Math.abs((m.y ?? GROUND_Y) - hero.y);
          if (dist <= stats.def.range && dy <= 78) {
            if (!best || dist < Math.abs(best.x - hero.x)) return m;
          }
          return best;
        }, null);

        const slashX = target ? target.x - 12 * hero.facing : hero.x + 36 * hero.facing;
        const slashY = target ? (target.y ?? GROUND_Y) - 28 : hero.y - 28;
        addEffect('slash', slashX, slashY, 34, stats.def.colors.accent, 0.18);

        if (target) {
          dealDamageToMonster(target, dmg, isCrit);
        } else {
          Sound.play(hero.id === 'poppy' ? 'chainsaw' : 'hit');
        }
      }
    }
  }

  // 투사체 업데이트 (중거리 사거리 제한)
  for (let i = state.projectiles.length - 1; i >= 0; i--) {
    const p = state.projectiles[i];
    const dx = p.speed * dt;
    const dy = (p.vy || 0) * dt;
    p.x += dx;
    p.y += dy;
    p.traveled = (p.traveled || 0) + Math.hypot(dx, dy);

    const hit = state.monsters.find(m =>
      Math.abs(m.x - p.x) < m.size * 0.75 &&
      Math.abs(((m.y ?? GROUND_Y) - m.size * 0.5) - p.y) < 55
    );
    if (hit) {
      addEffect('boom', p.x, p.y, 22, p.color, 0.18);
      dealDamageToMonster(hit, p.dmg, p.isCrit);
      state.projectiles.splice(i, 1);
    } else if (p.traveled >= (p.maxDist || 340) || p.x > 1120 || p.x < -20) {
      state.projectiles.splice(i, 1);
    }
  }

  // 보스 원거리 투사체 업데이트
  for (let i = state.enemyProjectiles.length - 1; i >= 0; i--) {
    const ep = state.enemyProjectiles[i];
    ep.x += ep.vx * dt;
    ep.y += ep.vy * dt;
    if (
      hero &&
      state.invisibleTimer <= 0 &&
      state.disguiseTimer <= 0 &&
      Math.abs(ep.x - hero.x) < 26 &&
      Math.abs(ep.y - (hero.y - 32)) < 36
    ) {
      const heroStats = getCharStats(hero.id);
      let incoming = ep.dmg * (1 - heroStats.def.damageReduce);
      if (state.shieldBuffTimer > 0) incoming *= 0.15;
      incoming = Math.max(1, Math.round(incoming));
      const cs = state.charStates[hero.id];
      cs.hp = Math.max(0, cs.hp - incoming);
      hero.hitFlash = 0.12;
      state.ultGauge = Math.min(100, state.ultGauge + 6);
      addFloater(hero.x, hero.y - 68, `-${incoming}`, '#ff5252', false);
      addEffect('boom', ep.x, ep.y, 24, ep.color, 0.2);
      state.enemyProjectiles.splice(i, 1);
      if (cs.hp <= 0) {
        handleHeroFainted();
        break;
      }
    } else if (ep.x < -30 || ep.x > 1130 || ep.y > GROUND_Y + 30) {
      state.enemyProjectiles.splice(i, 1);
    }
  }

  // 몬스터 이동 및 영웅 공격 (보스 내려찍기 & 원거리 공격 포함!)
  for (const m of state.monsters) {
    if (m.hitFlash > 0) m.hitFlash -= dt;

    if (m.isBoss) {
      // 보스 특수 패턴 상태 머신
      if (m.slamState === 'rising') {
        m.y -= 420 * dt;
        const targetX = hero ? hero.x : 300;
        m.x += Math.sign(targetX - m.x) * Math.min(Math.abs(targetX - m.x), 260 * dt);
        if (m.y <= 135) {
          m.y = 135;
          m.slamState = 'hover';
          m.slamTimer = 0.55;
        }
        continue;
      } else if (m.slamState === 'hover') {
        m.slamTimer -= dt;
        if (m.slamTimer <= 0) {
          m.slamState = 'slamming';
        }
        continue;
      } else if (m.slamState === 'slamming') {
        m.y += 980 * dt;
        if (m.y >= GROUND_Y) {
          m.y = GROUND_Y;
          m.slamState = null;
          Sound.play('ult');
          state.shakeTime = 0.26;
          state.shakeIntensity = 12;
          addEffect('boom', m.x, GROUND_Y - 12, 85, m.accent || '#ff5252', 0.35);
          if (hero && state.invisibleTimer <= 0 && state.disguiseTimer <= 0 && Math.abs(hero.x - m.x) <= 95 && hero.y >= GROUND_Y - 50) {
            const heroStats = getCharStats(hero.id);
            let incoming = m.atk * 1.45 * (1 - heroStats.def.damageReduce);
            if (state.shieldBuffTimer > 0) incoming *= 0.15;
            incoming = Math.max(1, Math.round(incoming));
            const cs = state.charStates[hero.id];
            cs.hp = Math.max(0, cs.hp - incoming);
            hero.hitFlash = 0.15;
            addFloater(hero.x, hero.y - 75, `💥 -${incoming}`, '#ff1744', true);
            if (cs.hp <= 0) {
              handleHeroFainted();
              break;
            }
          }
        }
        continue;
      }

      // 보스 원거리 / 내려찍기 / 악마 기사 블랙홀 & 빔 패턴 타이머
      m.specialTimer = (m.specialTimer ?? 2.8) - dt;
      if (m.specialTimer <= 0 && hero) {
        m.specialTimer = m.style === 'demon_knight_boss' ? 2.4 : 3.2;
        if (m.style === 'demon_knight_boss') {
          if (m.nextPattern === 'ranged') {
            m.nextPattern = 'blackhole';
            const dir = hero.x >= m.x ? 1 : -1;
            state.enemyProjectiles.push({
              kind: 'demon_beam',
              x: m.x,
              y: m.y - 45,
              vx: 520 * dir,
              vy: 0,
              dmg: Math.round(m.atk * 1.1),
              color: '#ff1744'
            });
            addFloater(m.x, m.y - m.size - 30, '⚡ 악마 빔 발사!', '#ff1744', true);
          } else if (m.nextPattern === 'blackhole') {
            m.nextPattern = 'slam';
            for (const bx of [hero.x - 90, hero.x + 90]) {
              state.enemyProjectiles.push({
                kind: 'blackhole',
                x: Math.max(80, Math.min(1020, bx)),
                y: 20,
                vx: 0,
                vy: 230,
                dmg: Math.round(m.atk * 1.2),
                color: '#d500f9'
              });
            }
            addFloater(m.x, m.y - m.size - 30, '🕳️ 하늘에서 블랙홀!', '#d500f9', true);
          } else {
            m.nextPattern = 'ranged';
            m.slamState = 'rising';
            addFloater(m.x, m.y - m.size - 30, '🔱 창으로 내려찍기!', '#ff1744', true);
          }
        } else if (m.nextPattern === 'ranged') {
          m.nextPattern = 'slam';
          const dx = hero.x - m.x;
          const dy = (hero.y - 32) - (m.y - 45);
          const len = Math.max(1, Math.hypot(dx, dy));
          const spd = 360;
          state.enemyProjectiles.push({
            x: m.x,
            y: m.y - 45,
            vx: (dx / len) * spd,
            vy: (dy / len) * spd,
            dmg: Math.round(m.atk * 0.9),
            color: m.accent || '#ff5252'
          });
          addFloater(m.x, m.y - m.size - 30, '🔥 원거리 공격!', m.accent || '#ff5252', false);
        } else {
          m.nextPattern = 'ranged';
          m.slamState = 'rising';
          addFloater(m.x, m.y - m.size - 30, '⬆️ 하늘 내려찍기!', '#ff1744', true);
        }
      }
    }
    const my = m.y ?? GROUND_Y;
    const sameLevel = hero && Math.abs(my - hero.y) < 65;

    if (m.plat) {
      // 플랫폼 위 몬스터: 플랫폼 안에서 이동/추적
      if (sameLevel) {
        const dir = hero.x < m.x ? -1 : 1;
        if (Math.abs(hero.x - m.x) > 46) {
          m.x = Math.max(m.plat.x + 20, Math.min(m.plat.x + m.plat.w - 20, m.x + dir * 75 * dt));
        }
      } else {
        m.x += m.patrolDir * 55 * dt;
        if (m.x <= m.plat.x + 22) m.patrolDir = 1;
        if (m.x >= m.plat.x + m.plat.w - 22) m.patrolDir = -1;
      }
    } else {
      const targetX = hero ? hero.x : 250;
      const dist = m.x - targetX;
      const stopDist = 48 + m.size * 0.4;
      if (Math.abs(dist) > stopDist) {
        m.x -= Math.sign(dist) * (m.isBoss ? 55 : 85) * dt;
      }
    }

    if (hero && sameLevel && Math.abs(m.x - hero.x) <= 55 + m.size * 0.4 && m.atk > 0 && state.invisibleTimer <= 0 && state.disguiseTimer <= 0) {
      m.atkCooldown -= dt;
      if (m.atkCooldown <= 0) {
        m.atkCooldown = m.isBoss ? 0.95 : 1.2;
        const heroStats = getCharStats(hero.id);
        let incoming = m.atk * (1 - heroStats.def.damageReduce);
        if (state.shieldBuffTimer > 0) incoming *= 0.15;
        incoming = Math.max(1, Math.round(incoming));

        const cs = state.charStates[hero.id];
        cs.hp = Math.max(0, cs.hp - incoming);
        hero.hitFlash = 0.12;
        state.ultGauge = Math.min(100, state.ultGauge + 6);
        addFloater(hero.x, hero.y - 68, `-${incoming}`, '#ff5252', false);

        if (cs.hp <= 0) {
          handleHeroFainted();
          break;
        }
      }
    }
  }

  // 이펙트/코인/플로터 업데이트
  for (let i = state.effects.length - 1; i >= 0; i--) {
    state.effects[i].timer -= dt;
    if (state.effects[i].timer <= 0) state.effects.splice(i, 1);
  }
  for (let i = state.floaters.length - 1; i >= 0; i--) {
    state.floaters[i].y -= 42 * dt;
    state.floaters[i].timer -= dt;
    if (state.floaters[i].timer <= 0) state.floaters.splice(i, 1);
  }
  for (let i = state.coins.length - 1; i >= 0; i--) {
    const c = state.coins[i];
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    c.vy += 380 * dt;
    c.timer -= dt;
    if (c.timer <= 0) state.coins.splice(i, 1);
  }

  updateHUD();
  renderHouseCardsHP();
}

function handleHeroFainted() {
  const nextReady = state.ownedIds.find(id => id !== state.activeCharId && state.charStates[id].hp > 0);
  if (nextReady) {
    spawnHero(nextReady, true);
    showToast(`💫 ${CHARACTERS.find(c => c.id === nextReady).name}이(가) 급히 교대했어요!`);
    return;
  }

  // 전원 기절 시 -> 회복 후 파밍 모드
  for (const id of state.ownedIds) {
    const st = getCharStats(id);
    state.charStates[id].hp = Math.round(st.maxHp * 0.7);
  }
  if (state.bossActive) {
    state.bossActive = false;
    state.bossWaitingChallenge = true;
    state.monsters = [];
    showToast('💦 보스가 너무 강해요! 골드를 모아 레벨업하고 [보스 도전!]을 눌러주세요.');
  } else {
    state.monsters = [];
    showToast('🏠 집에서 체력을 회복하고 다시 출발합니다!');
  }
  spawnHero(state.activeCharId, true);
}

// UI 업데이트
function updateHUD() {
  const stage = STAGES[state.currentStage];
  if (state.mode === 'house') {
    document.getElementById('stage-name').textContent = '🛋️ 아늑한 집 안';
    document.getElementById('wave-text').textContent = '침대 & 모닥불';
  } else if (state.mode === 'town') {
    document.getElementById('stage-name').textContent = '🏠 평화로운 마을';
    document.getElementById('wave-text').textContent = '휴식 & 상점';
  } else if (state.mode === 'practice') {
    document.getElementById('stage-name').textContent = '🎯 슬라임 연습장';
    document.getElementById('wave-text').textContent = '무한 연습';
  } else {
    document.getElementById('stage-name').textContent = stage.name;
    document.getElementById('wave-text').textContent = state.bossActive
      ? '👑 BOSS!'
      : state.bossWaitingChallenge
        ? '💪 파밍 중'
        : `웨이브 ${state.wave} / ${stage.waves}`;
  }

  const bossBox = document.getElementById('boss-hp-container');
  const waveBox = document.getElementById('wave-progress-container');
  const bossBtn = document.getElementById('btn-boss-challenge');

  if (state.bossActive && state.monsters[0]?.isBoss) {
    const b = state.monsters[0];
    bossBox.classList.remove('hidden');
    waveBox.classList.add('hidden');
    bossBtn.classList.add('hidden');
    document.getElementById('boss-name-label').textContent = `${b.emoji} ${b.name}`;
    document.getElementById('boss-hp-text').textContent = `${Math.max(0, b.hp)} / ${b.maxHp}`;
    document.getElementById('boss-hp-fill').style.width = `${Math.max(0, (b.hp / b.maxHp) * 100)}%`;
  } else {
    bossBox.classList.add('hidden');
    waveBox.classList.remove('hidden');
    bossBtn.classList.toggle('hidden', !state.bossWaitingChallenge);
    const pct = Math.min(100, (state.waveKills / stage.monstersPerWave) * 100);
    document.getElementById('wave-progress-text').textContent = state.bossWaitingChallenge
      ? '레벨업 후 [보스 도전!]을 눌러주세요!'
      : `몬스터 처치: ${state.waveKills} / ${stage.monstersPerWave}`;
    document.getElementById('wave-progress-fill').style.width = `${pct}%`;
  }

  document.getElementById('gold-amount').textContent = state.gold.toLocaleString();
  const chestCost = getChestCost();
  document.getElementById('chest-cost-text').textContent = chestCost;
  document.getElementById('btn-lucky-chest').disabled = state.gold < chestCost;

  // 액티브 영웅 패널
  const stats = getCharStats(state.activeCharId);
  const cs = state.charStates[state.activeCharId];
  const rarity = RARITIES[stats.def.rarity];

  const badge = document.getElementById('active-hero-badge');
  badge.className = `rarity-tag ${rarity.css}`;
  badge.textContent = rarity.name;

  document.getElementById('active-hero-name').textContent = `${stats.def.emoji} ${stats.def.name}${stats.isNightBoosted ? ' 🌙' : ''}`;
  document.getElementById('active-hero-lv').textContent = `Lv.${cs.level}`;
  document.getElementById('active-hero-star').textContent = `★${cs.stars}`;
  document.getElementById('hero-hp-fill').style.width = `${Math.max(0, (cs.hp / stats.maxHp) * 100)}%`;
  document.getElementById('hero-hp-text').textContent = `${Math.ceil(cs.hp)} / ${stats.maxHp}`;
  document.getElementById('hero-exp-fill').style.width = `${Math.min(100, (cs.exp / stats.expNeeded) * 100)}%`;
  document.getElementById('hero-exp-text').textContent = `EXP ${cs.exp} / ${stats.expNeeded}`;
  document.getElementById('active-hero-atk').textContent = stats.atk;
  document.getElementById('active-hero-crit').textContent = `${Math.round(stats.critChance * 100)}%`;
  document.getElementById('equipped-sword-name').textContent = getEquippedSword().name;
  document.getElementById('lvup-cost').textContent = stats.lvUpCost;
  document.getElementById('btn-levelup').disabled = state.gold < stats.lvUpCost;

  // 필살기 게이지
  const ultBtn = document.getElementById('btn-ultimate');
  const ultPct = Math.floor(state.ultGauge);
  document.getElementById('ult-gauge-fill').style.width = `${ultPct}%`;
  if (ultPct >= 100) {
    ultBtn.disabled = false;
    ultBtn.classList.add('ready');
    document.getElementById('ult-label').textContent = `${stats.def.ultName} 발사!!`;
  } else {
    ultBtn.disabled = true;
    ultBtn.classList.remove('ready');
    document.getElementById('ult-label').textContent = `필살기 충전 중... ${ultPct}%`;
  }

  document.getElementById('collected-count').textContent = state.ownedIds.length;
  document.getElementById('total-char-count').textContent = CHARACTERS.length;

  const canFuse =
    state.ownedIds.includes('dark_knight') &&
    state.ownedIds.includes('light_knight') &&
    !state.ownedIds.includes('etheron_knight');
  document.getElementById('btn-fusion-etheron').classList.toggle('hidden', !canFuse);

  const canFuseSpacetime =
    state.ownedIds.includes('space_keeper') &&
    state.ownedIds.includes('time_keeper') &&
    !state.ownedIds.includes('spacetime_lord');
  document.getElementById('btn-fusion-spacetime').classList.toggle('hidden', !canFuseSpacetime);

  document.getElementById('btn-fusion-room').classList.toggle('ready', canFuse || canFuseSpacetime);
  document.getElementById('btn-preview-etheron').classList.toggle('hidden', state.mode !== 'practice');

  // 낮/밤 & 길드 계급 & 퀘스트 알림 표시
  const timePill = document.getElementById('time-of-day-pill');
  timePill.textContent = state.isNight ? `🌙 밤 (${Math.ceil(state.dayNightTimer)}s)` : `☀️ 낮 (${Math.ceil(state.dayNightTimer)}s)`;
  timePill.className = `time-pill ${state.isNight ? 'night' : 'day'}`;

  const curRank = GUILD_RANKS[state.guildRankIdx] || GUILD_RANKS[0];
  const nextRank = GUILD_RANKS[state.guildRankIdx + 1];
  document.getElementById('guild-rank-pill').textContent = `${curRank.icon} ${curRank.name}`;
  document.getElementById('btn-guild').classList.toggle('ready', Boolean(nextRank && state.totalKills >= nextRank.kills));

  const hasReadyQuest = QUEST_DEFS.some(q => (state.questStats[q.stat] || 0) >= q.target);
  document.getElementById('btn-quests').classList.toggle('ready', hasReadyQuest);

  const totalFood = Object.values(state.foodInventory).reduce((s, n) => s + n, 0);
  document.getElementById('food-count-text').textContent = totalFood;
}

function updateStageTabs() {
  document.getElementById('tab-town').classList.toggle('active', state.mode === 'town');
  const houseTab = document.getElementById('tab-house');
  houseTab.classList.toggle('hidden', state.mode !== 'town' && state.mode !== 'house');
  houseTab.classList.toggle('active', state.mode === 'house');
  document.getElementById('tab-practice').classList.toggle('active', state.mode === 'practice');
  document.querySelectorAll('.stage-tab[data-stage]').forEach(tab => {
    const idx = Number(tab.dataset.stage);
    const stage = STAGES[idx];
    const unlocked = idx <= state.unlockedStage;
    tab.classList.toggle('active', state.mode === 'stage' && idx === state.currentStage);
    tab.classList.toggle('locked', !unlocked);
    const icons = ['🌴', '🏜️', '🌋', '🕳️', '❄️', '☀️', '😈'];
    const label = stage.name.replace(/^\d+\.\s*/, '');
    tab.textContent = unlocked ? `${icons[idx]} ${label}` : `${icons[idx]} ${label} 🔒`;
  });
}

function openShopModal() {
  state.pausedForModal = true;
  renderShopModal();
  document.getElementById('shop-modal').classList.remove('hidden');
}

function openFoodShopModal(kind) {
  state.pausedForModal = true;
  renderFoodShopModal(kind);
  document.getElementById('food-shop-modal').classList.remove('hidden');
}

function renderFoodShopModal(kind) {
  const isConv = kind === 'convenience';
  document.getElementById('food-shop-title').textContent = isConv ? '🏪 한국 편의점 24시' : '🛍️ 푸드 마트';
  document.getElementById('food-shop-subtitle').textContent = isConv
    ? '한국 편의점의 맛있는 간식을 사서 집에서 먹어 보세요!'
    : '신선하고 든든한 음식들이 가득한 대형 마트예요!';

  const items = isConv ? CONVENIENCE_ITEMS : MART_ITEMS;
  const list = document.getElementById('food-shop-list');
  list.innerHTML = '';
  for (const f of items) {
    const ownedCount = state.foodInventory[f.id] || 0;
    const item = document.createElement('div');
    item.className = 'shop-sword-item';
    item.innerHTML = `
      <div>
        <strong>${f.emoji} ${f.name}</strong> <span style="color:#6c4a2a">(보유: ${ownedCount}개)</span>
        <div style="font-size:12px;color:#5b3b1e">${f.desc}</div>
      </div>
    `;
    const btn = document.createElement('button');
    btn.className = 'action-btn chest-btn';
    btn.textContent = `구매 (${f.cost}🪙)`;
    btn.disabled = state.gold < f.cost;
    btn.onclick = () => {
      if (state.gold < f.cost) return;
      state.gold -= f.cost;
      state.foodInventory[f.id] = (state.foodInventory[f.id] || 0) + 1;
      Sound.play('levelup');
      showToast(`${f.emoji} [${f.name}] 구매 완료! 집 식탁에서 먹을 수 있어요.`);
      saveGame();
      renderFoodShopModal(kind);
      updateHUD();
    };
    item.appendChild(btn);
    list.appendChild(item);
  }
}

function openFridgeModal() {
  state.pausedForModal = true;
  renderFridgeModal();
  document.getElementById('fridge-modal').classList.remove('hidden');
}

function renderFridgeModal() {
  const list = document.getElementById('fridge-list');
  list.innerHTML = '';
  const ownedFoods = ALL_FOODS.filter(f => (state.foodInventory[f.id] || 0) > 0);
  if (ownedFoods.length === 0) {
    list.innerHTML = '<div style="text-align:center;padding:18px;color:#6c4a2a">냉장고가 비어 있어요! 마을의 🏪 편의점이나 🛍️ 마트에서 음식을 사 오세요.</div>';
    return;
  }
  for (const f of ownedFoods) {
    const count = state.foodInventory[f.id];
    const item = document.createElement('div');
    item.className = 'shop-sword-item';
    item.innerHTML = `
      <div>
        <strong>${f.emoji} ${f.name}</strong> <span style="color:#d84315">(x${count})</span>
        <div style="font-size:12px;color:#5b3b1e">${f.desc}</div>
      </div>
    `;
    const btn = document.createElement('button');
    btn.className = 'action-btn lvup-btn';
    btn.textContent = '😋 먹기!';
    btn.onclick = () => eatFoodItem(f);
    item.appendChild(btn);
    list.appendChild(item);
  }
}

function eatFoodItem(f) {
  if ((state.foodInventory[f.id] || 0) <= 0) return;
  state.foodInventory[f.id] -= 1;

  if (f.healPct > 0) {
    for (const id of state.ownedIds) {
      const st = getCharStats(id);
      state.charStates[id].hp = Math.min(st.maxHp, state.charStates[id].hp + Math.round(st.maxHp * f.healPct));
    }
  }
  if (f.ultAdd > 0) {
    state.ultGauge = Math.min(100, state.ultGauge + f.ultAdd);
  }
  if (f.atkBuff > 0 || f.critBuff > 0) {
    state.foodBuff.atkBonus = Math.max(state.foodBuff.atkBonus, f.atkBuff);
    state.foodBuff.critBonus = Math.max(state.foodBuff.critBonus, f.critBuff);
    state.foodBuff.timer = 40;
  }

  Sound.play('chest');
  if (state.hero) {
    addFloater(state.hero.x, state.hero.y - 78, `${f.emoji} 냠냠! 맛있어!`, '#ffeb3b', true);
  }
  showToast(`${f.emoji} [${f.name}]을(를) 맛있게 먹었어요!`);
  saveGame();
  renderFridgeModal();
  renderHouseCardsHP();
  updateHUD();
}

function openFusionModal() {
  state.pausedForModal = true;
  renderFusionModal();
  document.getElementById('fusion-modal').classList.remove('hidden');
}

function openQuestModal() {
  state.pausedForModal = true;
  renderQuestModal();
  document.getElementById('quest-modal').classList.remove('hidden');
}

function renderQuestModal() {
  const list = document.getElementById('quest-list');
  list.innerHTML = '';
  for (const q of QUEST_DEFS) {
    const cur = state.questStats[q.stat] || 0;
    const done = cur >= q.target;
    const item = document.createElement('div');
    item.className = `shop-sword-item ${done ? 'equipped' : ''}`;
    item.innerHTML = `
      <div>
        <strong>📜 ${q.title}</strong>
        <div style="font-size:12px;color:#5b3b1e">진행도: ${Math.min(cur, q.target)} / ${q.target} · 보상: <b>${q.rewardGold}🪙</b></div>
      </div>
    `;
    const btn = document.createElement('button');
    btn.className = 'action-btn ' + (done ? 'open-chest-btn' : 'lvup-btn');
    btn.textContent = done ? '🎁 보상 받기!' : '진행 중';
    btn.disabled = !done;
    btn.onclick = () => {
      if ((state.questStats[q.stat] || 0) < q.target) return;
      state.questStats[q.stat] -= q.target;
      state.gold += q.rewardGold;
      Sound.play('chest');
      showToast(`🎉 퀘스트 완료! +${q.rewardGold}🪙 획득!`);
      saveGame();
      renderQuestModal();
      updateHUD();
    };
    item.appendChild(btn);
    list.appendChild(item);
  }
}

function openGuildModal() {
  state.pausedForModal = true;
  renderGuildModal();
  document.getElementById('guild-modal').classList.remove('hidden');
}

function renderGuildModal() {
  const cur = GUILD_RANKS[state.guildRankIdx] || GUILD_RANKS[0];
  const next = GUILD_RANKS[state.guildRankIdx + 1];
  const box = document.getElementById('guild-status-box');
  box.innerHTML = `
    <div>현재 계급: <strong>${cur.icon} ${cur.name}</strong> (전체 공격력 <b>+${Math.round(cur.atkPct * 100)}%</b>)</div>
    <div style="margin-top:4px">누적 몬스터 처치: <b>${state.totalKills}마리</b> ${next ? `→ 다음 계급(${next.icon} ${next.name}) 필요: <b>${next.kills}마리</b>` : '👑 최고 계급 달성!'}</div>
  `;

  const promoBtn = document.getElementById('btn-promote-rank');
  if (next && state.totalKills >= next.kills) {
    promoBtn.disabled = false;
    promoBtn.textContent = `🎖️ ${next.name}(으)로 승급하기!`;
  } else if (next) {
    promoBtn.disabled = true;
    promoBtn.textContent = `승급까지 ${next.kills - state.totalKills}마리 남음`;
  } else {
    promoBtn.disabled = true;
    promoBtn.textContent = '최고 계급 (장군)';
  }

  const list = document.getElementById('guild-rank-list');
  list.innerHTML = '';
  GUILD_RANKS.forEach((r, idx) => {
    const item = document.createElement('div');
    item.className = `shop-sword-item ${idx === state.guildRankIdx ? 'equipped' : ''}`;
    item.innerHTML = `
      <div>
        <strong>${r.icon} ${r.name}</strong> <span style="color:#d84315">(공격력 +${Math.round(r.atkPct * 100)}%)</span>
        <div style="font-size:12px;color:#6c4a2a">필요 처치 수: ${r.kills}마리</div>
      </div>
      <span>${idx < state.guildRankIdx ? '✅ 달성' : idx === state.guildRankIdx ? '⭐ 현재' : '🔒'}</span>
    `;
    list.appendChild(item);
  });
}

function promoteGuildRank() {
  const next = GUILD_RANKS[state.guildRankIdx + 1];
  if (!next || state.totalKills < next.kills) return;
  state.guildRankIdx += 1;
  Sound.play('chest');
  Sound.play('levelup');
  showToast(`🎖️ 승급 축하합니다! [${next.icon} ${next.name}]이(가) 되었어요! (공격력 +${Math.round(next.atkPct * 100)}%)`);
  saveGame();
  renderGuildModal();
  renderHouseRoster();
  updateHUD();
}

function renderFusionModal() {
  const list = document.getElementById('fusion-recipe-list');
  list.innerHTML = '';

  const recipes = [
    {
      a: 'light_knight',
      b: 'dark_knight',
      result: 'etheron_knight',
      fn: fuseEtheronKnight
    },
    {
      a: 'space_keeper',
      b: 'time_keeper',
      result: 'spacetime_lord',
      fn: fuseSpacetimeLord
    }
  ];

  for (const r of recipes) {
    const defA = CHARACTERS.find(c => c.id === r.a);
    const defB = CHARACTERS.find(c => c.id === r.b);
    const defRes = CHARACTERS.find(c => c.id === r.result);
    const hasA = state.ownedIds.includes(r.a);
    const hasB = state.ownedIds.includes(r.b);
    const done = state.ownedIds.includes(r.result);

    const item = document.createElement('div');
    item.className = `shop-sword-item ${done ? 'equipped' : ''}`;
    item.innerHTML = `
      <div>
        <strong>${defRes.emoji} ${defRes.name}</strong>
        <div style="font-size:12px;color:#5b3b1e">
          ${hasA ? '✅' : '🔒'} ${defA.emoji} ${defA.name} +
          ${hasB ? '✅' : '🔒'} ${defB.emoji} ${defB.name}
        </div>
        <div style="font-size:11px;color:#7a5a3a">${defRes.desc}</div>
      </div>
    `;
    const btn = document.createElement('button');
    btn.className = 'action-btn ' + (done ? 'close-modal-btn' : (hasA && hasB) ? 'fusion-btn' : 'lvup-btn');
    if (done) {
      btn.textContent = '합성 완료';
      btn.disabled = true;
    } else if (hasA && hasB) {
      btn.textContent = '✨ 합성하기!';
      btn.onclick = () => {
        r.fn();
        renderFusionModal();
      };
    } else {
      btn.textContent = '재료 부족';
      btn.disabled = true;
    }
    item.appendChild(btn);
    list.appendChild(item);
  }
}

function renderShopModal() {
  const list = document.getElementById('shop-sword-list');
  list.innerHTML = '';
  for (const sword of SWORDS) {
    const owned = state.ownedSwords.includes(sword.id);
    const equipped = state.equippedSwordId === sword.id;
    const item = document.createElement('div');
    item.className = `shop-sword-item ${equipped ? 'equipped' : ''}`;
    item.innerHTML = `
      <div>
        <strong>🗡️ ${sword.name}</strong> <span style="color:#d84315">(공격력 +${sword.atkBonus})</span>
        <div style="font-size:12px;color:#6c4a2a">${sword.desc}</div>
      </div>
    `;
    const btn = document.createElement('button');
    btn.className = 'action-btn ' + (equipped ? 'close-modal-btn' : owned ? 'lvup-btn' : 'chest-btn');
    if (equipped) {
      btn.textContent = '장착 중';
      btn.disabled = true;
    } else if (owned) {
      btn.textContent = '장착하기';
      btn.onclick = () => {
        state.equippedSwordId = sword.id;
        saveGame();
        renderShopModal();
        renderHouseRoster();
        updateHUD();
      };
    } else {
      btn.textContent = `구매 (${sword.cost}🪙)`;
      btn.disabled = state.gold < sword.cost;
      btn.onclick = () => {
        if (state.gold < sword.cost) return;
        state.gold -= sword.cost;
        state.ownedSwords.push(sword.id);
        state.equippedSwordId = sword.id;
        Sound.play('levelup');
        showToast(`🗡️ [${sword.name}] 구매 및 장착 완료!`);
        saveGame();
        renderShopModal();
        renderHouseRoster();
        updateHUD();
      };
    }
    item.appendChild(btn);
    list.appendChild(item);
  }
}

function renderHouseRoster() {
  const container = document.getElementById('house-roster');
  container.innerHTML = '';
  let hotkey = 1;
  const isPractice = state.mode === 'practice';

  for (const def of CHARACTERS) {
    const owned = state.ownedIds.includes(def.id);
    const canPick = owned || isPractice;
    const rarity = RARITIES[def.rarity];
    const card = document.createElement('div');
    card.className = 'char-card';
    if (!canPick) card.classList.add('locked-card');
    if (def.id === state.activeCharId) card.classList.add('active-card');

    if (canPick) {
      initCharState(def.id);
      const stats = getCharStats(def.id);
      const cs = state.charStates[def.id];
      if (cs.hp <= 0) card.classList.add('fainted-card');
      const keyLabel = hotkey <= 9 ? hotkey : '-';
      card.dataset.charId = def.id;
      card.innerHTML = `
        <div class="card-top">
          <span class="rarity-tag ${rarity.css}">${rarity.name}</span>
          <span class="card-hotkey">${owned ? keyLabel : '👁️'}</span>
        </div>
        <div class="card-name-row">
          <span>${def.emoji}</span>
          <strong>${def.name}</strong>
        </div>
        <div class="card-hp-mini"><div style="width:${Math.round((cs.hp / stats.maxHp) * 100)}%"></div></div>
        <div class="card-meta">
          <span>${owned ? `Lv.${cs.level} ★${cs.stars}` : '체험 가능!'}</span>
          <span>⚔️${stats.atk}</span>
        </div>
      `;
      card.addEventListener('click', () => switchCharacter(def.id));
      hotkey += 1;
    } else {
      card.innerHTML = `
        <div class="card-top">
          <span class="rarity-tag ${rarity.css}">${rarity.name}</span>
          <span>🔒</span>
        </div>
        <div class="card-name-row">
          <span>❓</span>
          <strong>${def.name}</strong>
        </div>
        <div class="card-meta">
          <span>상자에서 획득!</span>
        </div>
      `;
    }
    container.appendChild(card);
  }
}

function renderHouseCardsHP() {
  document.querySelectorAll('.char-card[data-char-id]').forEach(card => {
    const id = card.dataset.charId;
    const stats = getCharStats(id);
    const cs = state.charStates[id];
    const fill = card.querySelector('.card-hp-mini > div');
    if (fill) fill.style.width = `${Math.max(0, (cs.hp / stats.maxHp) * 100)}%`;
    card.classList.toggle('fainted-card', cs.hp <= 0);
  });
}

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast-banner');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
}

// 이벤트 연결
window.addEventListener('DOMContentLoaded', () => {
  loadGame();
  startStage(state.currentStage);
  renderHouseRoster();

  document.getElementById('btn-ultimate').addEventListener('click', triggerUltimate);
  document.getElementById('btn-levelup').addEventListener('click', levelUpActiveHero);
  document.getElementById('btn-fusion-etheron').addEventListener('click', fuseEtheronKnight);
  document.getElementById('btn-fusion-spacetime').addEventListener('click', fuseSpacetimeLord);
  document.getElementById('btn-preview-etheron').addEventListener('click', previewEtheronKnight);
  document.getElementById('btn-boss-challenge').addEventListener('click', () => {
    if (!state.bossActive) spawnBoss();
  });

  document.getElementById('btn-lucky-chest').addEventListener('click', () => {
    const cost = getChestCost();
    if (state.gold < cost) return;
    state.gold -= cost;
    state.chestOpens += 1;
    saveGame();
    updateHUD();
    openChestModal('🎲 운빨 상자!', '대박 캐릭터가 나올까요?!', false);
  });

  document.getElementById('btn-open-chest').addEventListener('click', handleOpenChestClick);
  document.getElementById('btn-close-chest').addEventListener('click', () => {
    document.getElementById('chest-modal').classList.add('hidden');
    state.pausedForModal = false;
    if (state.returnToJungleAfterChest) {
      state.returnToJungleAfterChest = false;
      startStage(0);
      showToast('🌴 새로운 모험! 1. 정글부터 다시 출발합니다!');
    }
  });

  document.getElementById('btn-shop').addEventListener('click', openShopModal);
  document.getElementById('btn-close-shop').addEventListener('click', () => {
    document.getElementById('shop-modal').classList.add('hidden');
    state.pausedForModal = false;
  });

  document.getElementById('btn-fusion-room').addEventListener('click', openFusionModal);
  document.getElementById('btn-close-fusion').addEventListener('click', () => {
    document.getElementById('fusion-modal').classList.add('hidden');
    state.pausedForModal = false;
  });

  document.getElementById('btn-quests').addEventListener('click', openQuestModal);
  document.getElementById('btn-close-quests').addEventListener('click', () => {
    document.getElementById('quest-modal').classList.add('hidden');
    state.pausedForModal = false;
  });

  document.getElementById('btn-guild').addEventListener('click', openGuildModal);
  document.getElementById('btn-promote-rank').addEventListener('click', promoteGuildRank);
  document.getElementById('btn-close-guild').addEventListener('click', () => {
    document.getElementById('guild-modal').classList.add('hidden');
    state.pausedForModal = false;
  });

  document.getElementById('btn-convenience').addEventListener('click', () => openFoodShopModal('convenience'));
  document.getElementById('btn-mart').addEventListener('click', () => openFoodShopModal('mart'));
  document.getElementById('btn-close-food-shop').addEventListener('click', () => {
    document.getElementById('food-shop-modal').classList.add('hidden');
    state.pausedForModal = false;
  });

  document.getElementById('btn-fridge').addEventListener('click', openFridgeModal);
  document.getElementById('btn-close-fridge').addEventListener('click', () => {
    document.getElementById('fridge-modal').classList.add('hidden');
    state.pausedForModal = false;
  });

  // 마을 / 집 안 오브젝트 클릭 상호작용!
  document.getElementById('game-canvas').addEventListener('click', e => {
    if (state.pausedForModal) return;
    const rect = e.target.getBoundingClientRect();
    const cx = ((e.clientX - rect.left) / rect.width) * 1100;

    if (state.mode === 'town') {
      if (cx >= 15 && cx <= 140) {
        enterHouse();
      } else if (cx >= 190 && cx <= 325) {
        openFusionModal();
      } else if (cx >= 370 && cx <= 510) {
        openShopModal();
      } else if (cx >= 560 && cx <= 725) {
        openFoodShopModal('convenience');
      } else if (cx >= 770 && cx <= 960) {
        openFoodShopModal('mart');
      }
    } else if (state.mode === 'house') {
      if (cx >= 30 && cx <= 110) {
        startTown();
      } else if (cx >= 170 && cx <= 315) {
        // 침대 잠자기: 전원 100% 회복 + 밤이면 아침(낮)으로 전환!
        for (const id of state.ownedIds) {
          state.charStates[id].hp = getCharStats(id).maxHp;
        }
        Sound.play('levelup');
        if (state.isNight) {
          state.isNight = false;
          state.dayNightTimer = 35;
          addFloater(242, 290, '☀️ 상쾌한 아침! 전원 풀회복!', '#ffea00', true);
          showToast('🛏️ 밤새 푹 자고 일어나니 상쾌한 아침이 되었어요! (전원 100% 회복)');
        } else {
          addFloater(242, 290, '💤 꿀잠! 전원 풀회복!', '#69f0ae', true);
          showToast('🛏️ 폭신한 침대에서 푹 자고 전원 체력을 100% 회복했어요!');
        }
        renderHouseCardsHP();
        updateHUD();
      } else if (cx >= 430 && cx <= 550) {
        openFridgeModal();
      } else if (cx >= 640 && cx <= 740) {
        // 모닥불 엔터테인먼트: 마시멜로 & 버프!
        Sound.play('crit');
        state.ultGauge = Math.min(100, state.ultGauge + 35);
        addFloater(690, 270, '🍡 마시멜로 냠냠! 필살기 +35%', '#ffab00', true);
        showToast('🔥 모닥불 앞에서 마시멜로를 구워 먹었어요! (필살기 게이지 충전!)');
      }
    }
  });

  document.getElementById('tab-town').addEventListener('click', startTown);
  document.getElementById('tab-house').addEventListener('click', enterHouse);
  document.getElementById('tab-practice').addEventListener('click', startPractice);

  document.querySelectorAll('.stage-tab[data-stage]').forEach(tab => {
    tab.addEventListener('click', () => {
      const idx = Number(tab.dataset.stage);
      if (idx <= state.unlockedStage) {
        startStage(idx);
      }
    });
  });

  document.getElementById('btn-sound').addEventListener('click', e => {
    Sound.enabled = !Sound.enabled;
    e.target.textContent = Sound.enabled ? '🔊' : '🔇';
    if (Sound.enabled) {
      BGM.ensureStart();
    } else {
      BGM.stop();
    }
  });

  document.getElementById('btn-reset').addEventListener('click', () => {
    if (confirm('처음부터 새로 시작할까요?')) {
      localStorage.removeItem(SAVE_KEY);
      location.reload();
    }
  });

  window.addEventListener('pointerdown', () => BGM.ensureStart(), { passive: true });

  window.addEventListener('keydown', e => {
    BGM.ensureStart();
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = true;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = true;
    if (e.code === 'KeyZ' || e.code === 'KeyG') {
      keys.attack = true;
      if (!e.repeat && state.hero && state.hero.id === 'poppy') {
        state.hero.atkCooldown = Math.min(state.hero.atkCooldown, 0.03);
      }
    }
    if (e.code === 'KeyX') {
      e.preventDefault();
      triggerSkillX();
    }

    if ((e.code === 'ArrowUp' || e.code === 'KeyW') && state.hero && !state.pausedForModal) {
      e.preventDefault();
      if (state.hero.jumpsLeft > 0) {
        state.hero.vy = -560;
        state.hero.onGround = false;
        state.hero.jumpsLeft -= 1;
      }
    }

    if ((e.code === 'ArrowDown' || e.code === 'KeyS') && state.hero && state.hero.y < GROUND_Y) {
      e.preventDefault();
      state.hero.dropThroughTimer = 0.25;
      state.hero.onGround = false;
    }

    if (e.code === 'Space') {
      e.preventDefault();
      triggerUltimate();
    } else if (e.key >= '1' && e.key <= '9') {
      const idx = Number(e.key) - 1;
      const cards = Array.from(document.querySelectorAll('.char-card[data-char-id]'));
      if (cards[idx]) switchCharacter(cards[idx].dataset.charId);
    }
  });

  window.addEventListener('keyup', e => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
    if (e.code === 'KeyZ' || e.code === 'KeyG') keys.attack = false;
  });

  requestAnimationFrame(gameLoop);
});
