// 게임 데이터 정의: 등급, 캐릭터 12종, 스테이지 4종(정글/사막/화산/공허) & 보스, 행운 버프

const RARITIES = {
  common:       { key: 'common',       name: '일반', css: 'rarity-common',       color: '#78909c', weight: 24, starAtkBonus: 0.20 },
  uncommon:     { key: 'uncommon',     name: '드문', css: 'rarity-uncommon',     color: '#43a047', weight: 22, starAtkBonus: 0.25 },
  rare:         { key: 'rare',         name: '레어', css: 'rarity-rare',         color: '#00acc1', weight: 18, starAtkBonus: 0.28 },
  hero:         { key: 'hero',         name: '영웅', css: 'rarity-hero',         color: '#5e35b1', weight: 15, starAtkBonus: 0.30 },
  legend:       { key: 'legend',       name: '전설', css: 'rarity-legend',       color: '#ff9800', weight: 9.5, starAtkBonus: 0.35 },
  mythic:       { key: 'mythic',       name: '신화', css: 'rarity-mythic',       color: '#e53935', weight: 6.0, starAtkBonus: 0.45 },
  transcendent: { key: 'transcendent', name: '초월', css: 'rarity-transcendent', color: '#00e5ff', weight: 3.5, starAtkBonus: 0.55 },
  secret:       { key: 'secret',       name: '비밀', css: 'rarity-secret',       color: '#111111', weight: 2.0, starAtkBonus: 0.65 },
  eternal:      { key: 'eternal',      name: '영원', css: 'rarity-eternal',      color: '#ff00ff', weight: 0,   starAtkBonus: 0.90 }
};

const CHARACTERS = [
  // 일반 (Common)
  {
    id: 'warrior',
    name: '일반 용사',
    rarity: 'common',
    emoji: '🗡️',
    weapon: 'wooden_sword',
    desc: '나무검을 든 씩씩한 기본 용사!',
    ultName: '연속 삼단 베기',
    ultDesc: '나무검으로 앞의 적을 3번 강하게 벤다!',
    baseHp: 140,
    baseAtk: 18,
    atkInterval: 0.78,
    range: 95,
    critChance: 0.12,
    damageReduce: 0.05,
    colors: { hair: '#6d4c41', outfit: '#42a5f5', accent: '#ffd54f', skin: '#ffe0bd' }
  },
  {
    id: 'mage',
    name: '일반 마법사',
    rarity: 'common',
    emoji: '🔥',
    weapon: 'wood_staff',
    desc: '파이어볼 같은 간단한 주문을 쓰는 마법사!',
    ultName: '메테오 파이어볼',
    ultDesc: '거대한 불덩이를 떨어뜨려 큰 피해를 준다!',
    baseHp: 105,
    baseAtk: 24,
    atkInterval: 0.95,
    range: 260,
    critChance: 0.15,
    damageReduce: 0.0,
    projectile: 'fireball',
    colors: { hair: '#8e24aa', outfit: '#7e57c2', accent: '#ff7043', skin: '#ffe0bd' }
  },
  {
    id: 'tanker',
    name: '탱커',
    rarity: 'common',
    emoji: '🛡️',
    weapon: 'shield_dagger',
    desc: '튼튼한 방패로 막고 단검으로 찌르는 수호자!',
    ultName: '무적 방패 돌진',
    ultDesc: '방패로 들이받고 4초간 피해가 크게 줄어든다!',
    baseHp: 240,
    baseAtk: 14,
    atkInterval: 0.85,
    range: 85,
    critChance: 0.10,
    damageReduce: 0.45,
    colors: { hair: '#455a64', outfit: '#78909c', accent: '#90caf9', skin: '#ffe0bd' }
  },
  {
    id: 'worker',
    name: '일반 직장인',
    rarity: 'common',
    emoji: '💼',
    weapon: 'briefcase',
    desc: '안경을 쓰고 회사가방을 휘두르며 X키로 보고서를 날리는 직장인!',
    skillX: { name: '보고서 날리기', cooldown: 2.5, mult: 1.9, type: 'report' },
    ultName: '야근 러시',
    ultDesc: '밀린 서류 폭풍으로 모든 적에게 강력한 피해를 준다!',
    baseHp: 145,
    baseAtk: 19,
    atkInterval: 0.78,
    range: 98,
    critChance: 0.14,
    damageReduce: 0.08,
    colors: { hair: '#37474f', outfit: '#455a64', accent: '#ffffff', skin: '#ffe0bd' }
  },

  // 드문 (Uncommon)
  {
    id: 'student',
    name: '학생',
    rarity: 'uncommon',
    emoji: '✏️',
    weapon: 'pencil',
    desc: '드문 등급! 커다란 연필을 휘두르고 X키로 교과서를 던진다!',
    skillX: { name: '교과서 던지기', cooldown: 2.5, mult: 2.1, type: 'textbook' },
    ultName: '벼락치기 폭풍',
    ultDesc: '시험지와 교과서를 퍼부어 모든 적을 쓸어버린다!',
    baseHp: 145,
    baseAtk: 26,
    atkInterval: 0.68,
    range: 105,
    critChance: 0.20,
    damageReduce: 0.08,
    colors: { hair: '#4e342e', outfit: '#1e88e5', accent: '#ffca28', skin: '#ffe0bd' }
  },
  {
    id: 'archer',
    name: '궁수',
    rarity: 'uncommon',
    emoji: '🏹',
    weapon: 'bow',
    desc: '드문 루트로 등장! 빠른 화살로 멀리서 저격한다.',
    ultName: '하늘의 화살비',
    ultDesc: '수많은 화살이 비처럼 쏟아져 적들을 꿰뚫는다!',
    baseHp: 130,
    baseAtk: 26,
    atkInterval: 0.58,
    range: 310,
    critChance: 0.22,
    damageReduce: 0.05,
    projectile: 'arrow',
    colors: { hair: '#2e7d32', outfit: '#66bb6a', accent: '#a1887f', skin: '#ffe0bd' }
  },
  {
    id: 'ninja',
    name: '닌자',
    rarity: 'uncommon',
    emoji: '🥷',
    weapon: 'shuriken',
    nightBoost: true,
    desc: '드문 루트로 등장! 빠른 표창과 치명타가 특기. (🌙 밤에 더 강해짐!)',
    ultName: '분신 수리검 폭풍',
    ultDesc: '거대한 수리검 폭풍을 날려 연속 치명타를 입힌다!',
    baseHp: 135,
    baseAtk: 24,
    atkInterval: 0.45,
    range: 200,
    critChance: 0.32,
    damageReduce: 0.12,
    projectile: 'shuriken',
    colors: { hair: '#212121', outfit: '#37474f', accent: '#ef5350', skin: '#ffe0bd' }
  },

  // 레어 (Rare)
  {
    id: 'mafia',
    name: '마피아',
    rarity: 'rare',
    emoji: '🕶️',
    weapon: 'ak47',
    nightBoost: true,
    desc: '레어 등급! G/Z 키로 AK47을 연사하는 카리스마 마피아! (🌙 밤에 더 강해짐!)',
    ultName: '마피아 총알 세례',
    ultDesc: '사방에서 AK47 탄막을 퍼부어 적들을 제압한다!',
    baseHp: 175,
    baseAtk: 28,
    atkInterval: 0.36,
    range: 310,
    critChance: 0.25,
    damageReduce: 0.12,
    projectile: 'bullet',
    colors: { hair: '#212121', outfit: '#795548', accent: '#5d4037', skin: '#ffe0bd' }
  },
  {
    id: 'superman',
    name: '슈퍼맨',
    rarity: 'rare',
    emoji: '🦸',
    weapon: 'super_punch',
    desc: '레어 등급! 강력한 슈퍼맨 펀치로 적을 날려버린다!',
    ultName: '슈퍼 히트 비전',
    ultDesc: '눈에서 붉은 레이저를 쏘아 모든 적을 불태운다!',
    baseHp: 230,
    baseAtk: 36,
    atkInterval: 0.64,
    range: 120,
    critChance: 0.22,
    damageReduce: 0.25,
    colors: { hair: '#111111', outfit: '#1976d2', accent: '#e53935', skin: '#ffe0bd' }
  },

  // 영웅 (Hero)
  {
    id: 'poppy',
    name: '뽀삐',
    rarity: 'hero',
    emoji: '🐶',
    weapon: 'chainsaw',
    desc: '영웅 등급 특수부대 강아지! 전기톱으로 몬스터를 갈아버린다!',
    ultName: '황금 뼈다귀 전기톱 돌진',
    ultDesc: '거대한 전기톱과 뼈다귀 폭격으로 화면을 휩쓴다!',
    baseHp: 265,
    baseAtk: 34,
    atkInterval: 0.22,
    range: 120,
    critChance: 0.28,
    damageReduce: 0.22,
    colors: { hair: '#ffb300', outfit: '#4e342e', accent: '#ff7043', skin: '#ffcc80' }
  },
  {
    id: 'spy',
    name: '스파이',
    rarity: 'hero',
    emoji: '🎭',
    weapon: 'spy_dagger',
    desc: '영웅 등급! 단검으로 공격하고, 필살기 [하얀 가면 위장]으로 적을 속인다!',
    ultName: '하얀 가면 위장',
    ultDesc: '6초간 하얀 가면을 써서 몬스터들이 자기 편인 줄 알고 공격 못 한다!',
    baseHp: 215,
    baseAtk: 46,
    atkInterval: 0.46,
    range: 105,
    critChance: 0.36,
    damageReduce: 0.14,
    colors: { hair: '#263238', outfit: '#37474f', accent: '#ffffff', skin: '#ffe0bd' }
  },
  {
    id: 'paladin',
    name: '성기사',
    rarity: 'hero',
    emoji: '⚜️',
    weapon: 'holy_sword',
    desc: '빛의 검을 휘두르며 공격할 때마다 체력을 조금 회복!',
    ultName: '심판의 빛 기둥',
    ultDesc: '거대한 빛의 기둥이 떨어지며 체력도 35% 회복한다!',
    baseHp: 280,
    baseAtk: 34,
    atkInterval: 0.72,
    range: 105,
    critChance: 0.18,
    damageReduce: 0.35,
    healOnHit: 5,
    colors: { hair: '#fdd835', outfit: '#fff8e1', accent: '#ffca28', skin: '#ffe0bd' }
  },
  {
    id: 'sniper',
    name: '저격수',
    rarity: 'hero',
    emoji: '🎯',
    weapon: 'rifle',
    desc: '초장거리에서 높은 확률로 대박 치명타를 쏜다!',
    ultName: '관통 레이저 샷',
    ultDesc: '화면을 가로지르는 황금 레이저로 적을 관통한다!',
    baseHp: 155,
    baseAtk: 48,
    atkInterval: 0.92,
    range: 360,
    critChance: 0.40,
    damageReduce: 0.05,
    projectile: 'bullet',
    colors: { hair: '#546e7a', outfit: '#3949ab', accent: '#00e5ff', skin: '#ffe0bd' }
  },

  // 전설 (Legend)
  {
    id: 'archmage',
    name: '대마법사',
    rarity: 'legend',
    emoji: '⚡',
    weapon: 'legend_staff',
    desc: '번개와 화염을 자유롭게 다루는 전설의 마법사!',
    ultName: '아이스 & 메테오',
    ultDesc: '얼음 폭풍과 거대 운석이 동시에 적을 덮친다!',
    baseHp: 210,
    baseAtk: 64,
    atkInterval: 0.72,
    range: 310,
    critChance: 0.28,
    damageReduce: 0.12,
    projectile: 'lightning',
    colors: { hair: '#e1f5fe', outfit: '#ff8f00', accent: '#ffd54f', skin: '#ffe0bd' }
  },
  {
    id: 'dragon_knight',
    name: '드래곤 기사',
    rarity: 'legend',
    emoji: '🐲',
    weapon: 'dragon_lance',
    desc: '용의 힘이 깃든 창으로 적을 불태우는 전설의 기사!',
    ultName: '화염 드래곤 소환',
    ultDesc: '거대한 화염 드래곤이 소환되어 화면을 불태운다!',
    baseHp: 350,
    baseAtk: 58,
    atkInterval: 0.65,
    range: 120,
    critChance: 0.25,
    damageReduce: 0.32,
    colors: { hair: '#d32f2f', outfit: '#b71c1c', accent: '#ffb300', skin: '#ffe0bd' }
  },
  {
    id: 'teacher',
    name: '선생님',
    rarity: 'legend',
    emoji: '👩‍🏫',
    weapon: 'pointer_stick',
    desc: '전설 등급! 회초리로 따끔하게 혼내고 필살기 [잔소리 폭격]을 쓴다!',
    ultName: '잔소리 폭격',
    ultDesc: '끝없는 잔소리 폭격이 쏟아져 모든 몬스터의 멘탈을 흔든다!',
    baseHp: 310,
    baseAtk: 72,
    atkInterval: 0.58,
    range: 135,
    critChance: 0.30,
    damageReduce: 0.20,
    colors: { hair: '#4e342e', outfit: '#5d4037', accent: '#ff5252', skin: '#ffe0bd' }
  },

  // 신화 (Mythic)
  {
    id: 'angel',
    name: '빛의 천사',
    rarity: 'mythic',
    emoji: '👼',
    weapon: 'halo_staff',
    desc: '신성한 빛으로 공격하며 집 안의 동료들도 빠르게 회복시킨다!',
    ultName: '천상의 심판',
    ultDesc: '하늘에서 성스러운 빛이 내려와 적을 심판하고 모두 회복!',
    baseHp: 320,
    baseAtk: 85,
    atkInterval: 0.62,
    range: 290,
    critChance: 0.30,
    damageReduce: 0.25,
    projectile: 'holy_orb',
    houseHealAura: 2.0,
    colors: { hair: '#fff59d', outfit: '#ffffff', accent: '#ff4081', skin: '#ffe8d6' }
  },
  {
    id: 'reaper',
    name: '저승사자',
    rarity: 'mythic',
    emoji: '💀',
    weapon: 'scythe',
    nightBoost: true,
    desc: '거대한 낫으로 엄청난 치명타를 꽂아 넣는 신화 영웅! (🌙 밤에 더 강해짐!)',
    ultName: '영혼 수확',
    ultDesc: '어둠의 낫이 화면을 가르고 영혼을 수확해 폭발시킨다!',
    baseHp: 290,
    baseAtk: 98,
    atkInterval: 0.56,
    range: 130,
    critChance: 0.45,
    damageReduce: 0.20,
    colors: { hair: '#311b92', outfit: '#1a1a2e', accent: '#e91e63', skin: '#e0e0e0' }
  },
  {
    id: 'dark_knight',
    name: '어둠의 기사',
    rarity: 'mythic',
    emoji: '🖤',
    weapon: 'dark_lance',
    nightBoost: true,
    desc: '창을 휘두르며 X키로 원거리 다크 빔을 쏘는 신화 기사! (🌙 밤에 더 강해짐!)',
    skillX: { name: '다크 빔', cooldown: 2.8, mult: 2.3, type: 'dark_beam' },
    ultName: '암흑 파동참',
    ultDesc: '어둠의 검기를 날려 모든 플랫폼의 적을 베어버린다!',
    baseHp: 370,
    baseAtk: 105,
    atkInterval: 0.58,
    range: 145,
    critChance: 0.35,
    damageReduce: 0.30,
    colors: { hair: '#4527a0', outfit: '#5e35b1', accent: '#ce93d8', skin: '#e0e0e0' }
  },
  {
    id: 'light_knight',
    name: '빛의 기사',
    rarity: 'mythic',
    emoji: '🤍',
    weapon: 'light_blade',
    desc: '신화 등급 성광 기사! 어둠의 기사와 합성하면 에테론 기사가 된다!',
    ultName: '성광 일섬',
    ultDesc: '눈부신 빛의 참격으로 적을 무찌르고 체력을 회복한다!',
    baseHp: 390,
    baseAtk: 96,
    atkInterval: 0.60,
    range: 135,
    critChance: 0.32,
    damageReduce: 0.34,
    healOnHit: 8,
    colors: { hair: '#ffee58', outfit: '#ffffff', accent: '#ffd54f', skin: '#ffe8d6' }
  },

  // 초월 (Transcendent: 신화 위, 비밀 아래)
  {
    id: 'white_shadow',
    name: '화이트 섀도우',
    rarity: 'transcendent',
    emoji: '🃏',
    weapon: 'card_gun',
    nightBoost: true,
    desc: '초월 등급! 카드건과 2초 지속 독가스(X), 투명화 필살기! (🌙 밤에 더 강해짐!)',
    skillX: { name: '독가스', cooldown: 4.0, mult: 0.9, type: 'poison_gas' },
    ultName: '투명화',
    ultDesc: '6초간 투명화되어 몬스터가 절대 때릴 수 없고 그림자 폭격을 가한다!',
    baseHp: 560,
    baseAtk: 195,
    atkInterval: 0.40,
    range: 330,
    critChance: 0.55,
    damageReduce: 0.42,
    projectile: 'card',
    colors: { hair: '#4e342e', outfit: '#ffffff', accent: '#29b6f6', skin: '#ffe0bd' }
  },

  // 비밀 (Secret: 초월 위)
  {
    id: 'time_lord',
    name: '시간의 마왕',
    rarity: 'secret',
    emoji: '⏳',
    weapon: 'clock_hammer',
    desc: '시계 망치를 휘두르고 X키 [분초 난타]로 시계 침 3개를 발사한다!',
    skillX: { name: '분초 난타', cooldown: 2.8, mult: 1.4, type: 'clock_hands' },
    ultName: '시간 정지 & 차원 붕괴',
    ultDesc: '적의 시간을 멈추고 차원을 붕괴시켜 초강력 피해를 준다!',
    baseHp: 460,
    baseAtk: 150,
    atkInterval: 0.48,
    range: 145,
    critChance: 0.50,
    damageReduce: 0.38,
    colors: { hair: '#ffffff', outfit: '#111111', accent: '#00e5ff', skin: '#f5f5f5' }
  },
  {
    id: 'space_keeper',
    name: '공간지기',
    rarity: 'secret',
    emoji: '🌌',
    weapon: 'space_blade',
    desc: '비밀 등급! 공간차 칼로 베고 X [공간 비틀기], 필살기 [공간 출렁임] 사용! 시간지기와 합성 가능.',
    skillX: { name: '공간 비틀기', cooldown: 3.0, mult: 2.6, type: 'space_twist' },
    ultName: '공간 출렁임',
    ultDesc: '공간을 출렁이게 해 모든 몬스터를 날려버리며 큰 피해를 준다!',
    baseHp: 450,
    baseAtk: 145,
    atkInterval: 0.52,
    range: 155,
    critChance: 0.42,
    damageReduce: 0.35,
    colors: { hair: '#b388ff', outfit: '#1a0033', accent: '#00e5ff', skin: '#e8eaf6' }
  },
  {
    id: 'time_keeper',
    name: '시간지기',
    rarity: 'secret',
    emoji: '🕰️',
    weapon: 'minute_hand_throw',
    desc: '비밀 등급! G/Z로 분침을 던지고 X [시계 해머], 필살기 [시계 떨어뜨리기] 사용! 공간지기와 합성 가능.',
    skillX: { name: '시계 해머', cooldown: 2.8, mult: 2.7, type: 'clock_hammer_slam' },
    ultName: '시계 떨어뜨리기',
    ultDesc: '하늘에서 거대한 시계를 떨어뜨려 적들을 짓누른다!',
    baseHp: 440,
    baseAtk: 148,
    atkInterval: 0.50,
    range: 310,
    critChance: 0.45,
    damageReduce: 0.32,
    projectile: 'clock_hand',
    colors: { hair: '#ffe082', outfit: '#6d4c41', accent: '#ffd54f', skin: '#fff3e0' }
  },
  {
    id: 'etheron_knight',
    name: '에테론 기사',
    rarity: 'secret',
    emoji: '⚔️',
    weapon: 'etheron_blade',
    fusionOnly: true,
    desc: '어둠의 기사 + 빛의 기사 합성으로 탄생한 영웅! 빛과 어둠의 힘을 모두 쓴다.',
    ultName: '에테론 심판: 빛과 어둠의 대폭발',
    ultDesc: '모든 적에게 초강력 빛·어둠 연쇄 폭발을 일으키고 5초간 무적 + 대폭 회복!',
    baseHp: 680,
    baseAtk: 220,
    atkInterval: 0.42,
    range: 220,
    critChance: 0.55,
    damageReduce: 0.48,
    healOnHit: 16,
    projectile: 'etheron_wave',
    colors: { hair: '#e1f5fe', outfit: '#1e1b4b', accent: '#ffea00', skin: '#fff3e0' }
  },

  // 영원 (Eternal: 비밀 위 최고 등급!)
  {
    id: 'spacetime_lord',
    name: '시공간을 뛰어넘은 자',
    rarity: 'eternal',
    emoji: '🐍',
    weapon: 'bigbang_crash',
    fusionType: 'spacetime',
    fusionOnly: true,
    desc: '영원 등급! 공간지기 + 시간지기 합성! 빅뱅 크래시, 공간 독(X), 공간과 시간 뱀 몰기(Space)!',
    skillX: { name: '공간 독', cooldown: 5.5, mult: 6.0, type: 'space_wipe' },
    ultName: '공간과 시간 뱀 몰기',
    ultDesc: '거대한 뱀 유령이 날아가며 화면의 모든 적을 물어뜯는다!',
    baseHp: 820,
    baseAtk: 280,
    atkInterval: 0.42,
    range: 260,
    critChance: 0.60,
    damageReduce: 0.52,
    healOnHit: 20,
    colors: { hair: '#00e5ff', outfit: '#0d0221', accent: '#ff00ff', skin: '#f3e5f5' }
  }
];

const STAGES = [
  {
    id: 0,
    name: '1. 정글',
    theme: 'jungle',
    waves: 2,
    monstersPerWave: 5,
    bgSkyTop: '#64d8ff',
    bgSkyBottom: '#c8f7c5',
    groundTop: '#4caf50',
    groundBottom: '#5d4037',
    monsters: [
      { name: '정글 슬라임', hp: 55, atk: 6, gold: 14, color: '#66bb6a', size: 28, style: 'slime' },
      { name: '독침 개구리', hp: 75, atk: 9, gold: 18, color: '#9ccc65', size: 30, style: 'frog' },
      { name: '야생 멧돼지', hp: 105, atk: 12, gold: 24, color: '#8d6e63', size: 34, style: 'boar' }
    ],
    boss: {
      name: '원숭이 대마왕',
      emoji: '🐒',
      hp: 580,
      atk: 18,
      gold: 180,
      color: '#6d4c41',
      accent: '#ffd54f',
      size: 68,
      style: 'monkey_king'
    }
  },
  {
    id: 1,
    name: '2. 사막',
    theme: 'desert',
    waves: 2,
    monstersPerWave: 5,
    bgSkyTop: '#ff9e40',
    bgSkyBottom: '#ffe082',
    groundTop: '#fbc02d',
    groundBottom: '#a16818',
    monsters: [
      { name: '미라', hp: 170, atk: 18, gold: 34, color: '#e6dcc3', size: 34, style: 'mummy' },
      { name: '모래 전갈', hp: 160, atk: 17, gold: 32, color: '#ff8f00', size: 30, style: 'scorpion' },
      { name: '가시 선인장', hp: 210, atk: 20, gold: 38, color: '#43a047', size: 34, style: 'cactus' }
    ],
    boss: {
      name: '모래신',
      emoji: '🏜️',
      hp: 1700,
      atk: 32,
      gold: 400,
      color: '#ffb300',
      accent: '#00e5ff',
      size: 74,
      style: 'sand_god'
    }
  },
  {
    id: 2,
    name: '3. 화산',
    theme: 'volcano',
    waves: 2,
    monstersPerWave: 5,
    bgSkyTop: '#4a1212',
    bgSkyBottom: '#bf360c',
    groundTop: '#424242',
    groundBottom: '#212121',
    monsters: [
      { name: '화산재 슬라임', hp: 430, atk: 33, gold: 68, color: '#545454', size: 34, style: 'ash_slime' },
      { name: '불꽃 임프', hp: 500, atk: 38, gold: 78, color: '#ff1744', size: 33, style: 'imp' },
      { name: '용암 골렘', hp: 680, atk: 44, gold: 95, color: '#5d4037', size: 42, style: 'golem' }
    ],
    boss: {
      name: '라바 드래곤',
      emoji: '🐉',
      hp: 4200,
      atk: 52,
      gold: 900,
      color: '#d50000',
      accent: '#ffab00',
      size: 86,
      style: 'lava_dragon'
    }
  },
  {
    id: 3,
    name: '4. 공허',
    theme: 'void',
    waves: 2,
    monstersPerWave: 5,
    bgSkyTop: '#0b0518',
    bgSkyBottom: '#311b92',
    groundTop: '#4527a0',
    groundBottom: '#120826',
    monsters: [
      { name: '악몽 물질 좀비', hp: 1200, atk: 62, gold: 155, color: '#2a0845', size: 36, style: 'nightmare_zombie' },
      { name: '공허 눈알', hp: 1100, atk: 58, gold: 140, color: '#7c4dff', size: 33, style: 'eye' },
      { name: '그림자 유령', hp: 1350, atk: 68, gold: 170, color: '#311b92', size: 36, style: 'ghost' }
    ],
    boss: {
      name: '파괴의 공허신 입자라',
      emoji: '🕳️',
      hp: 10000,
      atk: 82,
      gold: 2600,
      color: '#1a0033',
      accent: '#e040fb',
      size: 94,
      style: 'ipjara'
    }
  },
  {
    id: 4,
    name: '5. 설원',
    theme: 'snow',
    waves: 2,
    monstersPerWave: 5,
    bgSkyTop: '#80deea',
    bgSkyBottom: '#e0f7fa',
    groundTop: '#ffffff',
    groundBottom: '#78909c',
    monsters: [
      { name: '눈덩이 슬라임', hp: 2200, atk: 90, gold: 280, color: '#b2ebf2', size: 34, style: 'slime' },
      { name: '빙하 늑대', hp: 2600, atk: 102, gold: 320, color: '#90a4ae', size: 36, style: 'boar' },
      { name: '서리 골렘', hp: 3200, atk: 115, gold: 380, color: '#4dd0e1', size: 42, style: 'golem' }
    ],
    boss: {
      name: '얼음 거인 킹',
      emoji: '❄️',
      hp: 20000,
      atk: 120,
      gold: 5000,
      color: '#0097a7',
      accent: '#e0f7fa',
      size: 96,
      style: 'ice_king'
    }
  },
  {
    id: 5,
    name: '6. 천공 성역',
    theme: 'sky',
    waves: 2,
    monstersPerWave: 6,
    bgSkyTop: '#3949ab',
    bgSkyBottom: '#ffd54f',
    groundTop: '#fff8e1',
    groundBottom: '#ffb300',
    monsters: [
      { name: '구름 정령', hp: 4200, atk: 135, gold: 520, color: '#fff9c4', size: 34, style: 'slime' },
      { name: '황금 수호병', hp: 5000, atk: 150, gold: 620, color: '#ffca28', size: 38, style: 'golem' },
      { name: '별빛 유령', hp: 5600, atk: 165, gold: 700, color: '#7e57c2', size: 36, style: 'ghost' }
    ],
    boss: {
      name: '태양의 수호신',
      emoji: '☀️',
      hp: 36000,
      atk: 170,
      gold: 9800,
      color: '#ff6f00',
      accent: '#fff59d',
      size: 102,
      style: 'sun_god'
    }
  },
  {
    id: 6,
    name: '7. 엔드',
    theme: 'end',
    waves: 2,
    monstersPerWave: 6,
    bgSkyTop: '#08020d',
    bgSkyBottom: '#3a0a2e',
    groundTop: '#7b1fa2',
    groundBottom: '#14081d',
    monsters: [
      { name: '엔드 망령', hp: 7500, atk: 195, gold: 900, color: '#4a148c', size: 36, style: 'ghost' },
      { name: '악마 파수꾼', hp: 9000, atk: 220, gold: 1050, color: '#b71c1c', size: 38, style: 'imp' },
      { name: '파멸의 기사', hp: 11000, atk: 245, gold: 1250, color: '#212121', size: 42, style: 'nightmare_zombie' }
    ],
    boss: {
      name: '날아다니는 악마 기사',
      emoji: '😈',
      hp: 75000,
      atk: 260,
      gold: 25000,
      color: '#31082b',
      accent: '#ff1744',
      size: 106,
      style: 'demon_knight_boss'
    }
  }
];

const LUCK_BUFFS = [
  { id: 'crit_up',   label: '🍀 대박 기운 (치명타 +20%)', critBonus: 0.20, atkMult: 1.0, goldMult: 1.0, ultMult: 1.0 },
  { id: 'atk_up',    label: '🔥 황금 손길 (공격력 x1.4)', critBonus: 0.0,  atkMult: 1.4, goldMult: 1.0, ultMult: 1.0 },
  { id: 'gold_up',   label: '🪙 돈벼락 (골드 2배!)',       critBonus: 0.0,  atkMult: 1.0, goldMult: 2.0, ultMult: 1.0 },
  { id: 'ult_up',    label: '⚡ 초고속 필살기 (게이지 2배)', critBonus: 0.0, atkMult: 1.0, goldMult: 1.0, ultMult: 2.0 },
  { id: 'jackpot',   label: '🌈 슈퍼 운빨! (올스탯 UP)',   critBonus: 0.15, atkMult: 1.3, goldMult: 1.5, ultMult: 1.5 },
  { id: 'meh',       label: '😅 오늘은 평범한 운...',       critBonus: 0.0,  atkMult: 1.0, goldMult: 1.0, ultMult: 1.0 }
];

// 상단 플랫폼 (점프로 올라가서 몬스터 처치!)
const PLATFORMS = [
  { id: 'plat_mid',  x: 280, y: 268, w: 320 },
  { id: 'plat_high', x: 640, y: 192, w: 340 }
];

// 상점 무기(간지나는 칼 목록!) - 모든 캐릭터 공격력에 영구 합산
const SWORDS = [
  { id: 'basic_sword',       name: '수련생의 철검',       cost: 0,    atkBonus: 0,   desc: '기본으로 주어지는 소박한 검' },
  { id: 'blue_meteor',       name: '푸른 유성검',         cost: 180,  atkBonus: 18,  desc: '별빛이 스며든 푸른 검기' },
  { id: 'crimson_flame',     name: '적혈의 화염검',       cost: 550,  atkBonus: 48,  desc: '불꽃이 타오르는 붉은 대검' },
  { id: 'thunder_judgment',  name: '번개 심판 대검',      cost: 1400, atkBonus: 110, desc: '하늘의 벼락을 부르는 심판의 검' },
  { id: 'abyss_excalibur',   name: '심연의 에테르 성검',  cost: 3500, atkBonus: 260, desc: '빛과 심연이 공명하는 전설의 성검' },
  { id: 'star_doomblade',    name: '파멸의 성좌검',       cost: 8000, atkBonus: 600, desc: '우주의 별자리를 가르는 최강의 검!' }
];

// 길드 군대 계급 (몬스터 처치 수에 따라 승급 + 공격력 보너스!)
const GUILD_RANKS = [
  { id: 'private',   name: '이병', kills: 0,   atkPct: 0.00, icon: '🪖' },
  { id: 'pfc',       name: '일병', kills: 15,  atkPct: 0.05, icon: '🎖️' },
  { id: 'corporal',  name: '상병', kills: 40,  atkPct: 0.12, icon: '🎖️' },
  { id: 'sergeant',  name: '병장', kills: 80,  atkPct: 0.20, icon: '⭐' },
  { id: 'ssgt',      name: '하사', kills: 140, atkPct: 0.30, icon: '🌟' },
  { id: 'lt',        name: '소위', kills: 220, atkPct: 0.42, icon: '⚔️' },
  { id: 'captain',   name: '대위', kills: 320, atkPct: 0.58, icon: '👑' },
  { id: 'general',   name: '장군', kills: 500, atkPct: 0.80, icon: '🦁' }
];

// 반복 퀘스트 목록
const QUEST_DEFS = [
  { id: 'q_kills',      title: '몬스터 15마리 처치',      stat: 'kills',      target: 15, rewardGold: 150 },
  { id: 'q_night_kills',title: '밤에 몬스터 10마리 처치', stat: 'nightKills', target: 10, rewardGold: 240 },
  { id: 'q_ults',       title: '필살기(Space) 3회 사용',  stat: 'ults',       target: 3,  rewardGold: 180 },
  { id: 'q_boss',       title: '보스 1회 처치',           stat: 'bosses',     target: 1,  rewardGold: 420 }
];

// 한국 편의점 음식 목록 (마을 편의점에서 구매 -> 집에서 먹기!)
const CONVENIENCE_ITEMS = [
  { id: 'samgak',  name: '삼각김밥',     emoji: '🍙', cost: 40,  healPct: 0.5,  ultAdd: 0,  atkBuff: 0,    critBuff: 0,    desc: '집에서 먹으면 전원 체력 +50% 회복!' },
  { id: 'cupnoodle',name:'컵라면',      emoji: '🍜', cost: 70,  healPct: 1.0,  ultAdd: 30, atkBuff: 0,    critBuff: 0,    desc: '전원 체력 100% 회복 + 필살기 +30%!' },
  { id: 'banana',  name: '바나나맛 우유', emoji: '🍌', cost: 55,  healPct: 0.25, ultAdd: 0,  atkBuff: 0.15, critBuff: 0,    desc: '공격력 +15% 버프 (35초)!' },
  { id: 'hotbar',  name: '핫바',         emoji: '🌭', cost: 60,  healPct: 0.3,  ultAdd: 0,  atkBuff: 0,    critBuff: 0.15, desc: '치명타 확률 +15% 버프 (35초)!' },
  { id: 'energy',  name: '에너지 드링크', emoji: '🥤', cost: 90,  healPct: 0.1,  ultAdd: 60, atkBuff: 0.10, critBuff: 0,    desc: '필살기 게이지 +60% 즉시 충전!' }
];

// 마트 음식 목록 (음식만 가득 파는 대형 마트!)
const MART_ITEMS = [
  { id: 'apple',   name: '달콤한 사과',   emoji: '🍎', cost: 35,  healPct: 0.4,  ultAdd: 0,  atkBuff: 0,    critBuff: 0,    desc: '전원 체력 +40% 회복!' },
  { id: 'mandu',   name: '따끈한 왕만두', emoji: '🥟', cost: 80,  healPct: 0.7,  ultAdd: 0,  atkBuff: 0.12, critBuff: 0,    desc: '체력 +70% 회복 + 공격력 +12% 버프!' },
  { id: 'dosirak', name: '왕갈비 도시락', emoji: '🍱', cost: 120, healPct: 1.0,  ultAdd: 50, atkBuff: 0,    critBuff: 0,    desc: '전원 풀회복 + 필살기 +50%!' },
  { id: 'chicken', name: '바삭한 치킨',   emoji: '🍗', cost: 140, healPct: 1.0,  ultAdd: 0,  atkBuff: 0.25, critBuff: 0,    desc: '전원 풀회복 + 공격력 +25% (45초)!' },
  { id: 'pizza',   name: '콤비네이션 피자',emoji:'🍕', cost: 160, healPct: 1.0,  ultAdd: 0,  atkBuff: 0,    critBuff: 0.22, desc: '전원 풀회복 + 치명타 +22% (45초)!' },
  { id: 'cake',    name: '딸기 생크림 케이크',emoji:'🍓',cost:180,healPct: 1.0,  ultAdd: 50, atkBuff: 0.25, critBuff: 0.15, desc: '최고급 파티! 풀회복 + 올버프!' }
];

const ALL_FOODS = [...CONVENIENCE_ITEMS, ...MART_ITEMS];
