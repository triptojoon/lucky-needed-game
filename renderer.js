// 메이플 키우기 스타일 2D SD 캔버스 렌더러

const Renderer = {
  draw(ctx, state, time) {
    const W = ctx.canvas.width;
    const H = ctx.canvas.height;
    const groundY = H - 82;

    ctx.save();
    // 화면 흔들림 (필살기/대박 크리티컬)
    if (state.shakeTime > 0) {
      const mag = state.shakeIntensity * (state.shakeTime / 0.25);
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    const stage = STAGES[state.currentStage];
    if (state.mode === 'house') {
      this.drawHouseInterior(ctx, W, H, groundY, state, time);
    } else if (state.mode === 'town') {
      this.drawTownBackground(ctx, W, H, groundY, time);
      this.drawHouse(ctx, groundY, state, time);
      this.drawFusionRoomBuilding(ctx, groundY, time);
      this.drawShopBuilding(ctx, groundY);
      this.drawConvenienceStore(ctx, groundY);
      this.drawMartBuilding(ctx, groundY);
    } else {
      this.drawBackground(ctx, W, H, groundY, stage, time);
      if (state.isNight) {
        this.drawNightOverlay(ctx, W, groundY, time);
      }
      this.drawPlatforms(ctx, stage);
      this.drawHouse(ctx, groundY, state, time);
      if (state.mode === 'practice') {
        this.drawPracticeSign(ctx, groundY);
      }
    }

    // 그림자 & 영웅
    if (state.hero) {
      this.drawHero(ctx, state.hero, groundY, time, state.shieldBuffTimer > 0, state.invisibleTimer > 0, state.disguiseTimer > 0);
    }

    // 몬스터 & 보스
    for (const m of state.monsters) {
      if (m.isBoss && m.slamState === 'hover') {
        // 보스 내려찍기 경고 표시!
        ctx.save();
        ctx.fillStyle = 'rgba(255, 23, 68, 0.35)';
        ctx.strokeStyle = '#ff1744';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(m.x, groundY, 85, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ff1744';
        ctx.font = 'bold 14px Jua, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('⚠️ 내려찍기!', m.x, groundY - 22);
        ctx.restore();
      }
      this.drawMonster(ctx, m, groundY, time);
    }

    // 투사체 (아군 + 보스 원거리 공격)
    for (const p of state.projectiles) {
      this.drawProjectile(ctx, p, time);
    }
    for (const ep of state.enemyProjectiles || []) {
      this.drawEnemyProjectile(ctx, ep, time);
    }

    // 파티클 & 이펙트
    for (const fx of state.effects) {
      this.drawEffect(ctx, fx);
    }

    // 날아가는 코인
    for (const c of state.coins) {
      this.drawCoin(ctx, c, time);
    }

    // 데미지 숫자 (메이플 스타일 팝업)
    for (const f of state.floaters) {
      this.drawFloater(ctx, f);
    }

    // 필살기 컷인 배너
    if (state.ultBanner && state.ultBanner.timer > 0) {
      this.drawUltBanner(ctx, W, H, state.ultBanner);
    }

    ctx.restore();
  },

  drawBackground(ctx, W, H, groundY, stage, time) {
    const sky = ctx.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, stage.bgSkyTop);
    sky.addColorStop(1, stage.bgSkyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, groundY);

    if (stage.theme === 'jungle') {
      // 구름
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      for (let i = 0; i < 4; i++) {
        const cx = ((i * 310 + time * 14) % (W + 160)) - 80;
        const cy = 65 + (i % 2) * 35;
        ctx.beginPath();
        ctx.arc(cx, cy, 26, 0, Math.PI * 2);
        ctx.arc(cx + 24, cy - 8, 30, 0, Math.PI * 2);
        ctx.arc(cx + 50, cy, 24, 0, Math.PI * 2);
        ctx.fill();
      }
      // 먼 정글 산
      ctx.fillStyle = '#5bb360';
      for (let x = 0; x < W + 150; x += 180) {
        ctx.beginPath();
        ctx.arc(x, groundY, 120, Math.PI, 0);
        ctx.fill();
      }
      // 야자수 / 정글 나무
      for (let x = 220; x < W; x += 210) {
        ctx.fillStyle = '#795548';
        ctx.fillRect(x - 8, groundY - 125, 16, 125);
        ctx.fillStyle = '#2e7d32';
        ctx.beginPath();
        ctx.arc(x, groundY - 135, 42, 0, Math.PI * 2);
        ctx.arc(x - 28, groundY - 115, 28, 0, Math.PI * 2);
        ctx.arc(x + 28, groundY - 115, 28, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (stage.theme === 'desert') {
      // 태양
      ctx.fillStyle = '#fff176';
      ctx.beginPath();
      ctx.arc(W - 140, 85, 42, 0, Math.PI * 2);
      ctx.fill();
      // 피라미드
      ctx.fillStyle = '#d49b35';
      this.drawTriangle(ctx, 420, groundY, 220, 140);
      ctx.fillStyle = '#c28624';
      this.drawTriangle(ctx, 760, groundY, 270, 175);
      // 선인장
      ctx.fillStyle = '#2e7d32';
      for (const cx of [270, 610, 960]) {
        ctx.fillRect(cx - 7, groundY - 58, 14, 58);
        ctx.fillRect(cx - 22, groundY - 42, 15, 10);
        ctx.fillRect(cx - 22, groundY - 56, 10, 20);
        ctx.fillRect(cx + 7, groundY - 35, 15, 10);
        ctx.fillRect(cx + 12, groundY - 50, 10, 20);
      }
    } else if (stage.theme === 'volcano') {
      // 화산 실루엣
      ctx.fillStyle = '#3a1a1a';
      this.drawTriangle(ctx, 540, groundY, 340, 210);
      this.drawTriangle(ctx, 900, groundY, 280, 170);
      // 분화구 용암 빛
      ctx.fillStyle = '#ff6d00';
      ctx.beginPath();
      ctx.arc(540, groundY - 205, 22 + Math.sin(time * 6) * 4, 0, Math.PI * 2);
      ctx.fill();
      // 떠오르는 불씨
      ctx.fillStyle = '#ffab00';
      for (let i = 0; i < 18; i++) {
        const ex = (i * 67 + Math.sin(time * 2 + i) * 20) % W;
        const ey = groundY - ((time * 45 + i * 33) % 300);
        ctx.fillRect(ex, ey, 4, 4);
      }
    } else if (stage.theme === 'void') {
      // 별 & 공허 균열
      ctx.fillStyle = '#e1bee7';
      for (let i = 0; i < 35; i++) {
        const sx = (i * 97) % W;
        const sy = (i * 53) % (groundY - 40);
        const r = 1.5 + Math.sin(time * 3 + i) * 1;
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(0.5, r), 0, Math.PI * 2);
        ctx.fill();
      }
      // 떠다니는 공허 크리스탈
      for (const cx of [320, 660, 940]) {
        const cy = 150 + Math.sin(time * 2 + cx) * 14;
        ctx.fillStyle = '#aa00ff';
        ctx.beginPath();
        ctx.moveTo(cx, cy - 28);
        ctx.lineTo(cx + 16, cy);
        ctx.lineTo(cx, cy + 28);
        ctx.lineTo(cx - 16, cy);
        ctx.closePath();
        ctx.fill();
      }
    } else if (stage.theme === 'snow') {
      // 설산 & 내리는 눈
      ctx.fillStyle = '#b2ebf2';
      this.drawTriangle(ctx, 360, groundY, 280, 175);
      this.drawTriangle(ctx, 820, groundY, 320, 200);
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 24; i++) {
        const sx = (i * 53 + Math.sin(time + i) * 15) % W;
        const sy = ((time * 55 + i * 29) % groundY);
        ctx.beginPath();
        ctx.arc(sx, sy, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (stage.theme === 'sky') {
      // 황금 구름 & 천공 기둥
      ctx.fillStyle = 'rgba(255, 248, 225, 0.85)';
      for (let i = 0; i < 5; i++) {
        const cx = ((i * 250 + time * 16) % (W + 140)) - 70;
        const cy = 75 + (i % 2) * 45;
        ctx.beginPath();
        ctx.arc(cx, cy, 28, 0, Math.PI * 2);
        ctx.arc(cx + 28, cy - 6, 32, 0, Math.PI * 2);
        ctx.arc(cx + 56, cy, 24, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (stage.theme === 'end') {
      // 엔드 지역: 붉은 달 & 떠다니는 암흑/붉은 크리스탈
      ctx.fillStyle = '#ff1744';
      ctx.beginPath();
      ctx.arc(W - 150, 88, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d500f9';
      for (const cx of [260, 560, 860]) {
        const cy = 140 + Math.sin(time * 2.5 + cx) * 16;
        ctx.beginPath();
        ctx.moveTo(cx, cy - 30);
        ctx.lineTo(cx + 15, cy);
        ctx.lineTo(cx, cy + 30);
        ctx.lineTo(cx - 15, cy);
        ctx.closePath();
        ctx.fill();
      }
    }

    // 바닥 (메이플 스타일 타일 층)
    ctx.fillStyle = stage.groundBottom;
    ctx.fillRect(0, groundY, W, H - groundY);
    ctx.fillStyle = stage.groundTop;
    ctx.fillRect(0, groundY, W, 16);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(0, groundY + 16, W, 5);
  },

  drawPlatforms(ctx, stage) {
    for (const plat of PLATFORMS) {
      ctx.save();
      ctx.fillStyle = stage.groundBottom;
      ctx.strokeStyle = '#22150c';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(plat.x, plat.y, plat.w, 20, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = stage.groundTop;
      ctx.beginPath();
      ctx.roundRect(plat.x + 2, plat.y + 1, plat.w - 4, 9, 5);
      ctx.fill();
      ctx.restore();
    }
  },

  drawNightOverlay(ctx, W, groundY, time) {
    ctx.save();
    ctx.fillStyle = 'rgba(10, 8, 38, 0.38)';
    ctx.fillRect(0, 0, W, groundY);

    // 밤하늘 별 & 달
    ctx.fillStyle = '#fff9c4';
    for (let i = 0; i < 22; i++) {
      const sx = (i * 83 + 25) % W;
      const sy = 28 + ((i * 47) % (groundY - 120));
      const r = 1.2 + Math.sin(time * 4 + i) * 0.8;
      ctx.beginPath();
      ctx.arc(sx, sy, Math.max(0.5, r), 0, Math.PI * 2);
      ctx.fill();
    }
    // 빛나는 보름달
    ctx.fillStyle = '#ffeb3b';
    ctx.beginPath();
    ctx.arc(W - 95, 68, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  },

  drawTownBackground(ctx, W, H, groundY, time) {
    const sky = ctx.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, '#81d4fa');
    sky.addColorStop(1, '#fff9c4');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, groundY);

    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 300 + time * 12) % (W + 140)) - 70;
      const cy = 70 + (i % 2) * 30;
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.arc(cx + 24, cy - 6, 28, 0, Math.PI * 2);
      ctx.arc(cx + 48, cy, 22, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#8d6e63';
    ctx.fillRect(0, groundY, W, H - groundY);
    ctx.fillStyle = '#66bb6a';
    ctx.fillRect(0, groundY, W, 16);
  },

  drawShopBuilding(ctx, groundY) {
    const sx = 375;
    const sw = 130;
    const sh = 94;
    const sy = groundY - sh;

    ctx.fillStyle = '#e3f2fd';
    ctx.strokeStyle = '#1565c0';
    ctx.lineWidth = 3;
    ctx.fillRect(sx, sy, sw, sh);
    ctx.strokeRect(sx, sy, sw, sh);

    ctx.fillStyle = '#1e88e5';
    ctx.beginPath();
    ctx.moveTo(sx - 10, sy + 6);
    ctx.lineTo(sx + sw / 2, sy - 40);
    ctx.lineTo(sx + sw + 10, sy + 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#8d5524';
    ctx.fillRect(sx + 20, groundY - 48, 30, 48);
    ctx.strokeRect(sx + 20, groundY - 48, 30, 48);
    ctx.fillStyle = '#ffd54f';
    ctx.fillRect(sx + 66, sy + 28, 46, 30);
    ctx.strokeRect(sx + 66, sy + 28, 46, 30);

    ctx.fillStyle = '#0d47a1';
    ctx.font = 'bold 13px Jua, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🗡️ 무기 상점', sx + sw / 2, sy - 46);
  },

  drawConvenienceStore(ctx, groundY) {
    const cx = 565;
    const cw = 155;
    const ch = 92;
    const cy = groundY - ch;

    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#00695c';
    ctx.lineWidth = 3;
    ctx.fillRect(cx, cy, cw, ch);
    ctx.strokeRect(cx, cy, cw, ch);

    // 한국 편의점 감성 3색 간판 띠!
    ctx.fillStyle = '#00897b';
    ctx.fillRect(cx - 4, cy - 22, cw + 8, 12);
    ctx.fillStyle = '#ff6d00';
    ctx.fillRect(cx - 4, cy - 10, cw + 8, 8);
    ctx.fillStyle = '#1e88e5';
    ctx.fillRect(cx - 4, cy - 2, cw + 8, 6);
    ctx.strokeRect(cx - 4, cy - 22, cw + 8, 26);

    // 유리문 & 진열대
    ctx.fillStyle = '#b2ebf2';
    ctx.fillRect(cx + 16, groundY - 60, 44, 60);
    ctx.strokeRect(cx + 16, groundY - 60, 44, 60);
    ctx.fillStyle = '#fff59d';
    ctx.fillRect(cx + 74, cy + 26, 64, 38);
    ctx.strokeRect(cx + 74, cy + 26, 64, 38);

    ctx.fillStyle = '#004d40';
    ctx.font = 'bold 13px Jua, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🏪 편의점 24시', cx + cw / 2, cy - 30);
  },

  drawMartBuilding(ctx, groundY) {
    const mx = 775;
    const mw = 180;
    const mh = 104;
    const my = groundY - mh;

    ctx.fillStyle = '#fff3e0';
    ctx.strokeStyle = '#e65100';
    ctx.lineWidth = 3;
    ctx.fillRect(mx, my, mw, mh);
    ctx.strokeRect(mx, my, mw, mh);

    // 마트 큰 주황 간판
    ctx.fillStyle = '#ff9800';
    ctx.fillRect(mx - 6, my - 26, mw + 12, 26);
    ctx.strokeRect(mx - 6, my - 26, mw + 12, 26);

    // 자동문 & 과일 코너 창
    ctx.fillStyle = '#bbdefb';
    ctx.fillRect(mx + 22, groundY - 64, 52, 64);
    ctx.strokeRect(mx + 22, groundY - 64, 52, 64);
    ctx.fillStyle = '#ffe0b2';
    ctx.fillRect(mx + 88, my + 30, 74, 42);
    ctx.strokeRect(mx + 88, my + 30, 74, 42);

    ctx.fillStyle = '#bf360c';
    ctx.font = 'bold 14px Jua, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🛍️ 푸드 마트', mx + mw / 2, my - 8);
  },

  drawFusionRoomBuilding(ctx, groundY, time) {
    const fx = 195;
    const fw = 125;
    const fh = 90;
    const fy = groundY - fh;

    ctx.fillStyle = '#f3e5f5';
    ctx.strokeStyle = '#6a1b9a';
    ctx.lineWidth = 3;
    ctx.fillRect(fx, fy, fw, fh);
    ctx.strokeRect(fx, fy, fw, fh);

    // 보라색 뾰족 지붕
    ctx.fillStyle = '#8e24aa';
    ctx.beginPath();
    ctx.moveTo(fx - 12, fy + 6);
    ctx.lineTo(fx + fw / 2, fy - 46);
    ctx.lineTo(fx + fw + 12, fy + 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 반짝이는 합성 크리스탈 창문
    ctx.fillStyle = time % 0.8 < 0.4 ? '#00e5ff' : '#ffea00';
    ctx.beginPath();
    ctx.arc(fx + fw / 2, fy + 40, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#4a148c';
    ctx.font = 'bold 14px Jua, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('⚗️ 합성실', fx + fw / 2, fy - 52);
  },

  drawPracticeSign(ctx, groundY) {
    ctx.fillStyle = '#ffe082';
    ctx.strokeStyle = '#5d4037';
    ctx.lineWidth = 3;
    ctx.fillRect(460, groundY - 58, 180, 32);
    ctx.strokeRect(460, groundY - 58, 180, 32);
    ctx.fillRect(546, groundY - 26, 8, 26);
    ctx.fillStyle = '#4a2a0d';
    ctx.font = 'bold 14px Jua, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🎯 슬라임 연습장', 550, groundY - 37);
  },

  drawTriangle(ctx, cx, bottomY, width, height) {
    ctx.beginPath();
    ctx.moveTo(cx - width / 2, bottomY);
    ctx.lineTo(cx, bottomY - height);
    ctx.lineTo(cx + width / 2, bottomY);
    ctx.closePath();
    ctx.fill();
  },

  drawHouse(ctx, groundY, state, time) {
    const hx = 22;
    const hw = 105;
    const hh = 86;
    const hy = groundY - hh;

    // 집 벽
    ctx.fillStyle = '#fff3d6';
    ctx.strokeStyle = '#5d3a1a';
    ctx.lineWidth = 3;
    ctx.fillRect(hx, hy, hw, hh);
    ctx.strokeRect(hx, hy, hw, hh);

    // 빨간/주황 지붕
    ctx.fillStyle = '#ff7043';
    ctx.beginPath();
    ctx.moveTo(hx - 12, hy + 4);
    ctx.lineTo(hx + hw / 2, hy - 42);
    ctx.lineTo(hx + hw + 12, hy + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 굴뚝 + 연기
    ctx.fillStyle = '#8d6e63';
    ctx.fillRect(hx + 76, hy - 32, 16, 26);
    ctx.strokeRect(hx + 76, hy - 32, 16, 26);
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    const puffY = hy - 42 - ((time * 18) % 24);
    ctx.beginPath();
    ctx.arc(hx + 84, puffY, 7, 0, Math.PI * 2);
    ctx.fill();

    // 문
    ctx.fillStyle = '#8d5524';
    ctx.fillRect(hx + 18, groundY - 46, 28, 46);
    ctx.strokeRect(hx + 18, groundY - 46, 28, 46);

    // 창문 (따뜻한 불빛)
    ctx.fillStyle = '#ffe082';
    ctx.fillRect(hx + 60, hy + 26, 26, 24);
    ctx.strokeRect(hx + 60, hy + 26, 26, 24);

    // 표지판
    ctx.fillStyle = '#5d3a1a';
    ctx.font = 'bold 13px Jua, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🏠 집', hx + hw / 2, hy - 48);

    // 집에서 쉬는 동료 수 표시
    const restingCount = Math.max(0, state.ownedIds.length - 1);
    if (state.mode === 'town') {
      ctx.fillStyle = '#d84315';
      ctx.font = 'bold 12px Jua, sans-serif';
      ctx.fillText('🚪 클릭해서 들어가기!', hx + hw / 2, groundY + 34);
    } else if (restingCount > 0) {
      ctx.fillStyle = '#2e7d32';
      ctx.font = 'bold 12px Jua, sans-serif';
      ctx.fillText(`💚 휴식 ${restingCount}명`, hx + hw / 2, groundY + 34);
    }
  },

  drawHouseInterior(ctx, W, H, groundY, state, time) {
    // 아늑한 나무 벽 & 바닥
    ctx.fillStyle = '#f5deb3';
    ctx.fillRect(0, 0, W, groundY);
    ctx.strokeStyle = '#d7b889';
    ctx.lineWidth = 2;
    for (let y = 40; y < groundY; y += 45) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // 나무 마룻바닥
    ctx.fillStyle = '#8d5524';
    ctx.fillRect(0, groundY, W, H - groundY);
    ctx.fillStyle = '#a66f38';
    ctx.fillRect(0, groundY, W, 14);

    // 창문 (바깥 풍경)
    ctx.fillStyle = '#81d4fa';
    ctx.strokeStyle = '#5d3a1a';
    ctx.lineWidth = 4;
    ctx.fillRect(450, 95, 110, 95);
    ctx.strokeRect(450, 95, 110, 95);
    ctx.beginPath();
    ctx.moveTo(505, 95); ctx.lineTo(505, 190);
    ctx.moveTo(450, 142); ctx.lineTo(560, 142);
    ctx.stroke();

    // 나가는 문 (왼쪽)
    ctx.fillStyle = '#6d4c41';
    ctx.fillRect(38, groundY - 115, 62, 115);
    ctx.strokeRect(38, groundY - 115, 62, 115);
    ctx.fillStyle = '#ffd54f';
    ctx.beginPath();
    ctx.arc(88, groundY - 56, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4a2a0d';
    ctx.font = 'bold 13px Jua, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🚪 마을로', 69, groundY - 124);

    // 폭신한 침대 (x = 175..310)
    ctx.fillStyle = '#6d4c41';
    ctx.fillRect(175, groundY - 48, 135, 48);
    ctx.strokeRect(175, groundY - 48, 135, 48);
    ctx.fillStyle = '#ffffff'; // 베개
    ctx.beginPath();
    ctx.roundRect(184, groundY - 62, 36, 18, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ff7043'; // 따뜻한 이불
    ctx.beginPath();
    ctx.roundRect(222, groundY - 56, 84, 24, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#4a2a0d';
    ctx.fillText('🛏️ 침대 (클릭: 잠자기/아침)', 242, groundY - 72);

    // 식탁 (x = 435..545) — 사 온 음식 먹기!
    ctx.fillStyle = '#a1887f';
    ctx.fillRect(435, groundY - 40, 110, 12);
    ctx.strokeRect(435, groundY - 40, 110, 12);
    ctx.fillRect(448, groundY - 28, 10, 28);
    ctx.strokeRect(448, groundY - 28, 10, 28);
    ctx.fillRect(522, groundY - 28, 10, 28);
    ctx.strokeRect(522, groundY - 28, 10, 28);
    ctx.font = '20px sans-serif';
    ctx.fillText('🍙', 468, groundY - 44);
    ctx.fillText('🍗', 508, groundY - 44);
    ctx.fillStyle = '#4a2a0d';
    ctx.font = 'bold 13px Jua, sans-serif';
    ctx.fillText('🍽️ 식탁 (클릭: 음식 먹기)', 490, groundY - 70);

    // 모닥불 (x = 690)
    const fx = 690;
    const fy = groundY;
    // 따뜻한 불빛
    const glow = ctx.createRadialGradient(fx, fy - 24, 10, fx, fy - 24, 110 + Math.sin(time * 8) * 8);
    glow.addColorStop(0, 'rgba(255, 167, 38, 0.55)');
    glow.addColorStop(1, 'rgba(255, 167, 38, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(fx, fy - 24, 120, 0, Math.PI * 2);
    ctx.fill();

    // 장작 & 돌
    ctx.fillStyle = '#5d4037';
    ctx.fillRect(fx - 26, fy - 12, 52, 12);
    ctx.fillStyle = '#78909c';
    for (const dx of [-24, -8, 8, 24]) {
      ctx.beginPath();
      ctx.arc(fx + dx, fy - 4, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    // 타오르는 불꽃
    const flicker = Math.sin(time * 14) * 5;
    ctx.fillStyle = '#ff6d00';
    ctx.beginPath();
    ctx.moveTo(fx - 20, fy - 10);
    ctx.quadraticCurveTo(fx - 6, fy - 62 - flicker, fx, fy - 68 - flicker);
    ctx.quadraticCurveTo(fx + 10, fy - 58 + flicker, fx + 20, fy - 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffea00';
    ctx.beginPath();
    ctx.moveTo(fx - 10, fy - 10);
    ctx.quadraticCurveTo(fx, fy - 44 + flicker, fx + 10, fy - 10);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#bf360c';
    ctx.fillText('🔥 모닥불 (클릭: 불멍/마시멜로)', fx, fy - 82);

    // 집 안에서 돌아다니는 친구들!
    for (const npc of state.houseNpcs) {
      const fakeHero = {
        id: npc.id,
        def: npc.def,
        x: npc.x,
        y: groundY,
        onGround: true,
        walking: Math.abs(npc.vx) > 1,
        facing: npc.vx >= 0 ? 1 : -1,
        swingTimer: 0,
        hitFlash: 0
      };
      this.drawHero(ctx, fakeHero, groundY, time, false, false);

      if (npc.chatTimer > 0 && npc.chat) {
        ctx.save();
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.strokeStyle = '#5d3a1a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(npc.x - 52, groundY - 122, 104, 24, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#2c1d11';
        ctx.font = 'bold 11px Jua, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(npc.chat, npc.x, groundY - 106);
        ctx.restore();
      }
    }
  },

  drawHero(ctx, hero, groundY, time, hasShieldBuff, isInvisible = false, isDisguised = false) {
    const def = hero.def;
    const baseY = hero.y ?? groundY;
    const bob = hero.onGround ? Math.sin(time * 7) * 3 : 0;
    const x = hero.x;
    const y = baseY + bob;

    ctx.save();
    ctx.translate(x, y);
    if (isInvisible) {
      ctx.globalAlpha = 0.35;
    }
    if (hero.facing === -1) {
      ctx.scale(-1, 1);
    }

    // 바닥 그림자 (지면/플랫폼 기준)
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(0, -bob, 24, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // 뽀삐 전용: 네 발로 기어다니는 골든리트리버 + 머리 위 전기톱!
    if (def.id === 'poppy') {
      this.drawPoppyDog(ctx, hero, time);
      ctx.restore();
      return;
    }

    // 무적 방패 오라
    if (hasShieldBuff) {
      ctx.strokeStyle = '#00e5ff';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, -34, 42, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 비밀 / 초월 등급 아우라
    if (def.rarity === 'secret' || def.rarity === 'transcendent') {
      ctx.strokeStyle = def.id === 'etheron_knight'
        ? (time % 0.4 < 0.2 ? '#ffea00' : '#aa00ff')
        : def.rarity === 'transcendent'
          ? (time % 0.4 < 0.2 ? '#00e5ff' : '#ff00ff')
          : (time % 0.4 < 0.2 ? '#ffffff' : '#00e5ff');
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, -34, 40 + Math.sin(time * 10) * 3, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 슈퍼맨 빨간 망토 / 화이트 섀도우(괴도 키드) 하얀 망토
    if (def.id === 'superman') {
      ctx.fillStyle = '#d32f2f';
      ctx.strokeStyle = '#7f0000';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-10, -36);
      ctx.lineTo(-32, -8);
      ctx.lineTo(-10, -10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (def.id === 'white_shadow') {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#90a4ae';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-10, -36);
      ctx.lineTo(-34, -6);
      ctx.lineTo(-10, -9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // 날개 (빛의 천사 / 빛의 기사 / 어둠의 기사 / 에테론 기사)
    if (def.id === 'angel' || def.id === 'light_knight') {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#ffd54f';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(-20, -34, 18, 10, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (def.id === 'light_knight') {
        ctx.beginPath();
        ctx.ellipse(-18, -24, 13, 7, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else if (def.id === 'dark_knight') {
      // 어둠의 기사: 보라색 악마의 날개
      ctx.fillStyle = '#6a1b9a';
      ctx.strokeStyle = '#2a0845';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-10, -34);
      ctx.lineTo(-36, -54);
      ctx.lineTo(-28, -36);
      ctx.lineTo(-34, -26);
      ctx.lineTo(-12, -24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (def.id === 'etheron_knight') {
      // 에테론 기사: 악마 날개(보라) + 천사 날개(하양·노랑) 반반!
      ctx.fillStyle = '#6a1b9a';
      ctx.strokeStyle = '#2a0845';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-10, -36);
      ctx.lineTo(-38, -56);
      ctx.lineTo(-29, -38);
      ctx.lineTo(-35, -28);
      ctx.lineTo(-12, -26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#ffd54f';
      ctx.beginPath();
      ctx.ellipse(-21, -24, 16, 8, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // 피격 깜빡임
    if (hero.hitFlash > 0) {
      ctx.filter = 'brightness(1.8)';
    }

    // SD 몸통 (메이플 스타일 통통한 비율)
    ctx.fillStyle = def.colors.outfit;
    ctx.strokeStyle = '#22150c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-14, -36, 28, 26, 8);
    ctx.fill();
    ctx.stroke();

    // 빛의 기사: 성직자 노란색 띠 / 슈퍼맨 S마크 / 마피아 갈색 외투 / 괴도키드 파란 넥타이
    if (def.id === 'light_knight') {
      ctx.fillStyle = '#ffd54f';
      ctx.fillRect(-4, -36, 8, 25);
      ctx.fillRect(-10, -27, 20, 5);
    } else if (def.id === 'superman') {
      ctx.fillStyle = '#ffeb3b';
      ctx.beginPath();
      ctx.moveTo(0, -33); ctx.lineTo(8, -26); ctx.lineTo(0, -19); ctx.lineTo(-8, -26);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#d32f2f';
      ctx.fillRect(-14, -15, 28, 5);
    } else if (def.id === 'mafia') {
      // 갈색 외투 깃 & 넥타이
      ctx.fillStyle = '#5d4037';
      ctx.fillRect(-14, -36, 28, 28);
      ctx.fillStyle = '#212121';
      ctx.fillRect(-2, -34, 4, 16);
    } else if (def.id === 'white_shadow') {
      // 괴도 키드 파란 셔츠 & 붉은 넥타이
      ctx.fillStyle = '#29b6f6';
      ctx.fillRect(-4, -36, 8, 12);
      ctx.fillStyle = '#e53935';
      ctx.fillRect(-2, -33, 4, 14);
    } else if (def.id === 'etheron_knight') {
      // 에테론 기사: 왼쪽 보라 기사 갑옷 + 오른쪽 하양·노랑 성직자 옷 반반!
      ctx.fillStyle = '#5e35b1';
      ctx.beginPath();
      ctx.roundRect(-14, -36, 14, 26, [8, 0, 0, 8]);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(0, -36, 14, 26, [0, 8, 8, 0]);
      ctx.fill();
      ctx.fillStyle = '#ffd54f';
      ctx.fillRect(0, -36, 5, 25);
      ctx.strokeStyle = '#22150c';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-14, -36, 28, 26, 8);
      ctx.stroke();
    }

    // 다리
    const step = hero.walking ? Math.sin(time * 16) * 5 : 0;
    ctx.fillStyle = '#3e2723';
    ctx.fillRect(-10, -11 + step * 0.4, 8, 11);
    ctx.fillRect(2, -11 - step * 0.4, 8, 11);

    // SD 큰 머리
    ctx.fillStyle = def.colors.skin;
    ctx.beginPath();
    ctx.arc(0, -52, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 머리카락 / 모자
    ctx.fillStyle = def.colors.hair;
    ctx.beginPath();
    ctx.arc(0, -57, 20, Math.PI, 0);
    ctx.fill();
    ctx.stroke();

    // 직업별 모자/장식
    if (def.id === 'mage' || def.id === 'archmage') {
      ctx.fillStyle = def.colors.accent;
      ctx.beginPath();
      ctx.moveTo(-22, -64);
      ctx.lineTo(0, -92);
      ctx.lineTo(22, -64);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (def.id === 'angel') {
      ctx.strokeStyle = '#ffd54f';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, -78, 14, 4, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (def.id === 'etheron_knight') {
      // 에테론 기사: 반은 보라 영국 기사 투구 가면 + 반은 노랑·하양 성직자 모자!
      ctx.fillStyle = '#5e35b1';
      ctx.beginPath();
      ctx.arc(0, -52, 21, Math.PI * 0.5, Math.PI * 1.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // 보라 투구 쪽 바이저 틈
      ctx.fillStyle = '#1a0a2e';
      ctx.fillRect(-10, -55, 10, 7);

      // 성직자 노란 모자 반쪽
      ctx.fillStyle = '#ffd54f';
      ctx.beginPath();
      ctx.arc(0, -56, 20, Math.PI * 1.5, Math.PI * 2);
      ctx.lineTo(0, -56);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 빛과 어둠의 왕관 문양
      ctx.fillStyle = '#ffea00';
      ctx.strokeStyle = '#4a148c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-12, -70);
      ctx.lineTo(-6, -86);
      ctx.lineTo(0, -75);
      ctx.lineTo(6, -86);
      ctx.lineTo(12, -70);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (def.id === 'dark_knight') {
      // 어둠의 기사: 옛날 영국 기사 철가면 투구 + 보라색 장식
      ctx.fillStyle = '#5e35b1';
      ctx.beginPath();
      ctx.arc(0, -52, 21, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // 기사 바이저(가면 눈 틈)
      ctx.fillStyle = '#1a0a2e';
      ctx.fillRect(-4, -55, 22, 7);
      // 투구 위 깃털 장식
      ctx.fillStyle = '#ce93d8';
      ctx.beginPath();
      ctx.ellipse(-4, -76, 11, 5, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (def.id === 'light_knight') {
      // 빛의 기사: 성직자 노란색·하얀색 모자/후드 장식
      ctx.fillStyle = '#ffd54f';
      ctx.beginPath();
      ctx.arc(0, -56, 20, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-14, -67, 28, 6);
    } else if (def.id === 'mafia') {
      // 마피아 갈색 모자
      ctx.fillStyle = '#6d4c41';
      ctx.fillRect(-24, -67, 48, 5);
      ctx.fillRect(-15, -83, 30, 16);
      ctx.fillStyle = '#3e2723';
      ctx.fillRect(-15, -71, 30, 4);
    } else if (def.id === 'white_shadow') {
      // 화이트 섀도우: 괴도 키드 하얀 실크햇!
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-24, -67, 48, 5);
      ctx.strokeRect(-24, -67, 48, 5);
      ctx.fillRect(-15, -88, 30, 21);
      ctx.strokeRect(-15, -88, 30, 21);
      ctx.fillStyle = '#29b6f6';
      ctx.fillRect(-15, -72, 30, 4);
    } else if (def.id === 'superman') {
      // 슈퍼맨 이마 곱슬 앞머리
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(4, -62, 5, 0, Math.PI);
      ctx.stroke();
    } else if (def.id === 'teacher') {
      // 선생님 올림머리(쪽머리)
      ctx.fillStyle = '#4e342e';
      ctx.beginPath();
      ctx.arc(-14, -72, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (def.id === 'time_keeper') {
      // 시간지기: 시간지기맛 쿠키 스타일 스팀펑크 시계 모자 & 고글!
      ctx.fillStyle = '#5d4037';
      ctx.fillRect(-23, -67, 46, 5);
      ctx.fillRect(-16, -86, 32, 19);
      ctx.strokeRect(-16, -86, 32, 19);
      ctx.fillStyle = '#ffd54f';
      ctx.beginPath();
      ctx.arc(0, -76, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (def.id === 'poppy') {
      // 골든리트리버 뽀삐 귀 + 머리 위 전기톱!
      ctx.fillStyle = '#e69500';
      ctx.beginPath();
      ctx.ellipse(-18, -50, 7, 14, 0.2, 0, Math.PI * 2);
      ctx.ellipse(18, -50, 7, 14, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // 머리 위 전기톱 날!
      ctx.fillStyle = '#cfd8dc';
      ctx.fillRect(-4, -98, 12, 28);
      ctx.strokeRect(-4, -98, 12, 28);
      ctx.fillStyle = '#ff6d00';
      ctx.fillRect(-7, -74, 18, 8);
      ctx.strokeRect(-7, -74, 18, 8);
    } else if (def.id === 'ninja') {
      // 닌자 복면
      ctx.fillStyle = '#263238';
      ctx.fillRect(-16, -52, 32, 13);
    }

    // 눈 & 볼터치 (메이플 SD 감성)
    if (def.id === 'etheron_knight') {
      // 반반 눈 (왼쪽 보라빛, 오른쪽 황금빛!)
      ctx.fillStyle = '#e040fb';
      ctx.beginPath();
      ctx.arc(5, -52, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffca28';
      ctx.beginPath();
      ctx.arc(13, -52, 2.8, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = def.id === 'dark_knight' ? '#e040fb' : '#1e130b';
      ctx.beginPath();
      ctx.arc(5, -52, 2.8, 0, Math.PI * 2);
      ctx.arc(13, -52, 2.8, 0, Math.PI * 2);
      ctx.fill();

      // 일반 직장인 / 선생님: 안경, 화이트 섀도우: 괴도 키드 모노클, 공간지기: 안대!
      if (def.id === 'worker' || def.id === 'teacher') {
        ctx.strokeStyle = '#111111';
        ctx.lineWidth = 2;
        ctx.strokeRect(1, -56, 8, 8);
        ctx.strokeRect(10, -56, 8, 8);
        ctx.beginPath();
        ctx.moveTo(9, -52);
        ctx.lineTo(10, -52);
        ctx.stroke();
      } else if (def.id === 'white_shadow') {
        ctx.strokeStyle = '#00e5ff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(13, -52, 5.5, 0, Math.PI * 2);
        ctx.stroke();
      } else if (def.id === 'space_keeper') {
        // 공간지기 한쪽 눈 안대!
        ctx.fillStyle = '#111111';
        ctx.fillRect(1, -56, 9, 8);
        ctx.strokeStyle = '#b388ff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-16, -55);
        ctx.lineTo(16, -50);
        ctx.stroke();
      }

      if (def.id !== 'dark_knight') {
        ctx.fillStyle = 'rgba(255, 110, 130, 0.55)';
        ctx.beginPath();
        ctx.arc(2, -46, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 스파이 필살기: 하얀색 가면 착용! (몬스터들이 아군인 줄 앎)
    if (isDisguised) {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#37474f';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(6, -50, 14, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // 가면의 웃는 눈과 입
      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.arc(3, -53, 2.5, 0, Math.PI * 2);
      ctx.arc(11, -53, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(7, -46, 5, 0, Math.PI);
      ctx.stroke();
    }

    // 무기 렌더링 + 공격 휘두르기 각도
    const swing = hero.swingTimer > 0 ? Math.sin((hero.swingTimer / 0.22) * Math.PI) * 1.1 : 0;
    ctx.save();
    ctx.translate(14, -28);
    ctx.rotate(swing);
    this.drawHeroWeapon(ctx, def);
    ctx.restore();

    // 탱커 전용 앞 방패!
    if (def.id === 'tanker') {
      ctx.fillStyle = '#90caf9';
      ctx.strokeStyle = '#1565c0';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(14, -40, 14, 28, 5);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  },

  drawPoppyDog(ctx, hero, time) {
    const step = hero.walking ? Math.sin(time * 18) * 5 : 0;
    const lunge = hero.swingTimer > 0 ? Math.sin((hero.swingTimer / 0.22) * Math.PI) * 10 : 0;
    ctx.save();
    ctx.translate(lunge, 0);
    ctx.strokeStyle = '#3e2723';
    ctx.lineWidth = 2.8;

    // 흔들리는 꼬리
    ctx.strokeStyle = '#ffb300';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-20, -22);
    ctx.quadraticCurveTo(-34, -34 + Math.sin(time * 14) * 6, -30, -42);
    ctx.stroke();

    ctx.strokeStyle = '#3e2723';
    ctx.lineWidth = 2.8;
    // 네 발!
    ctx.fillStyle = '#ffa000';
    ctx.fillRect(-18 + step * 0.5, -13, 7, 13);
    ctx.strokeRect(-18 + step * 0.5, -13, 7, 13);
    ctx.fillRect(-7 - step * 0.5, -13, 7, 13);
    ctx.strokeRect(-7 - step * 0.5, -13, 7, 13);
    ctx.fillRect(6 + step * 0.5, -13, 7, 13);
    ctx.strokeRect(6 + step * 0.5, -13, 7, 13);
    ctx.fillRect(15 - step * 0.5, -13, 7, 13);
    ctx.strokeRect(15 - step * 0.5, -13, 7, 13);

    // 네 발로 엎드린 골든리트리버 몸통
    ctx.fillStyle = '#ffca28';
    ctx.beginPath();
    ctx.roundRect(-22, -31, 42, 20, 10);
    ctx.fill();
    ctx.stroke();

    // 머리 위 전기톱 (Z 연타 시 윙윙 돌아가는 톱날 + 불꽃!)
    const buzzing = hero.swingTimer > 0;
    const vibX = buzzing ? Math.sin(time * 85) * 2.5 : 0;
    ctx.fillStyle = '#cfd8dc';
    ctx.fillRect(10 + vibX, -78, 10, 28);
    ctx.strokeRect(10 + vibX, -78, 10, 28);
    // 움직이는 톱날 이빨
    ctx.fillStyle = '#37474f';
    const toothOffset = buzzing ? (time * 90) % 6 : 0;
    for (let ty = -76 + toothOffset; ty < -52; ty += 6) {
      ctx.fillRect(7 + vibX, ty, 3, 3);
      ctx.fillRect(20 + vibX, ty, 3, 3);
    }
    if (buzzing) {
      // 윙윙 불꽃 스파크!
      ctx.fillStyle = '#ffea00';
      ctx.beginPath();
      ctx.arc(24 + Math.random() * 6, -68 + Math.random() * 14, 3, 0, Math.PI * 2);
      ctx.arc(6 - Math.random() * 5, -66 + Math.random() * 12, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ff6d00';
    ctx.fillRect(7 + vibX, -54, 16, 8);
    ctx.strokeRect(7 + vibX, -54, 16, 8);

    // 강아지 머리 & 주둥이
    ctx.fillStyle = '#ffca28';
    ctx.beginPath();
    ctx.arc(16, -36, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 덮인 귀
    ctx.fillStyle = '#e69500';
    ctx.beginPath();
    ctx.ellipse(6, -34, 5, 10, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 주둥이 & 까만 코 & 눈
    ctx.fillStyle = '#ffe082';
    ctx.beginPath();
    ctx.ellipse(26, -33, 7, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(31, -35, 2.8, 0, Math.PI * 2);
    ctx.arc(20, -39, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  },

  drawHeroWeapon(ctx, def) {
    ctx.strokeStyle = '#22150c';
    ctx.lineWidth = 2.5;
    if (def.weapon === 'wooden_sword') {
      ctx.fillStyle = '#a1887f'; // 나무검
      ctx.fillRect(0, -26, 7, 24);
      ctx.strokeRect(0, -26, 7, 24);
      ctx.fillStyle = '#5d4037';
      ctx.fillRect(-4, -4, 15, 5);
    } else if (def.weapon === 'briefcase') {
      // 일반 직장인: 회사 가방
      ctx.fillStyle = '#6d4c41';
      ctx.fillRect(-4, -14, 18, 13);
      ctx.strokeRect(-4, -14, 18, 13);
      ctx.fillStyle = '#ffd54f';
      ctx.fillRect(3, -10, 4, 3);
    } else if (def.weapon === 'pencil') {
      // 학생: 커다란 노란 연필
      ctx.fillStyle = '#ffca28';
      ctx.fillRect(0, -26, 7, 24);
      ctx.strokeRect(0, -26, 7, 24);
      ctx.fillStyle = '#ffe0bd';
      ctx.beginPath();
      ctx.moveTo(0, -26);
      ctx.lineTo(3.5, -34);
      ctx.lineTo(7, -26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f48fb1'; // 지우개
      ctx.fillRect(0, -3, 7, 5);
    } else if (def.weapon === 'wood_staff' || def.weapon === 'legend_staff' || def.weapon === 'halo_staff') {
      ctx.fillStyle = '#8d6e63';
      ctx.fillRect(0, -28, 5, 32);
      ctx.fillStyle = def.colors.accent;
      ctx.beginPath();
      ctx.arc(2.5, -32, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (def.weapon === 'shield_dagger' || def.weapon === 'spy_dagger') {
      ctx.fillStyle = '#cfd8dc';
      ctx.fillRect(-2, -18, 5, 16);
      ctx.strokeRect(-2, -18, 5, 16);
    } else if (def.weapon === 'bow') {
      ctx.strokeStyle = '#8d6e63';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, -10, 16, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.stroke();
    } else if (def.weapon === 'scythe') {
      ctx.fillStyle = '#4a148c';
      ctx.fillRect(0, -34, 5, 38);
      ctx.fillStyle = '#e0e0e0';
      ctx.beginPath();
      ctx.arc(10, -30, 16, Math.PI * 0.9, Math.PI * 1.9);
      ctx.fill();
    } else if (def.weapon === 'dark_lance') {
      // 어둠의 기사: 긴 창
      ctx.fillStyle = '#311b92';
      ctx.fillRect(0, -34, 4, 38);
      ctx.fillStyle = '#aa00ff';
      ctx.beginPath();
      ctx.moveTo(2, -48);
      ctx.lineTo(-5, -32);
      ctx.lineTo(9, -32);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (def.weapon === 'clock_hammer') {
      // 시간의 마왕: 시계 망치
      ctx.fillStyle = '#424242';
      ctx.fillRect(0, -30, 5, 34);
      ctx.fillStyle = '#ffd54f';
      ctx.beginPath();
      ctx.arc(3, -34, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(3, -34); ctx.lineTo(3, -41);
      ctx.moveTo(3, -34); ctx.lineTo(9, -34);
      ctx.stroke();
    } else if (def.weapon === 'rifle') {
      // 저격수: 긴 스나이퍼 라이플 + 스코프!
      ctx.fillStyle = '#263238';
      ctx.fillRect(-4, -10, 32, 6);
      ctx.strokeRect(-4, -10, 32, 6);
      ctx.fillStyle = '#546e7a';
      ctx.fillRect(28, -9, 10, 4);
      ctx.fillStyle = '#00e5ff';
      ctx.fillRect(4, -16, 12, 5);
      ctx.strokeRect(4, -16, 12, 5);
    } else if (def.weapon === 'ak47') {
      // 마피아: AK47!
      ctx.fillStyle = '#37474f';
      ctx.fillRect(-2, -10, 24, 6);
      ctx.fillStyle = '#8d6e63';
      ctx.fillRect(-8, -9, 8, 7);
      ctx.fillRect(8, -4, 5, 10);
    } else if (def.weapon === 'super_punch') {
      // 슈퍼맨: 주먹!
      ctx.fillStyle = '#e53935';
      ctx.beginPath();
      ctx.arc(10, -8, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (def.weapon === 'chainsaw') {
      // 뽀삐: 전기톱!
      ctx.fillStyle = '#ff6d00';
      ctx.fillRect(-2, -12, 12, 11);
      ctx.strokeRect(-2, -12, 12, 11);
      ctx.fillStyle = '#cfd8dc';
      ctx.fillRect(10, -10, 22, 7);
      ctx.strokeRect(10, -10, 22, 7);
    } else if (def.weapon === 'pointer_stick') {
      // 선생님: 회초리
      ctx.fillStyle = '#8d6e63';
      ctx.fillRect(0, -34, 4, 34);
      ctx.strokeRect(0, -34, 4, 34);
    } else if (def.weapon === 'card_gun') {
      // 화이트 섀도우: 카드건
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-2, -12, 18, 8);
      ctx.strokeRect(-2, -12, 18, 8);
      ctx.fillStyle = '#00e676';
      ctx.fillRect(12, -10, 5, 4);
    } else if (def.weapon === 'space_blade' || def.weapon === 'bigbang_crash') {
      // 공간지기 / 시공의 지배자: 우주빛 대검
      ctx.fillStyle = def.weapon === 'bigbang_crash' ? '#ff00ff' : '#7c4dff';
      ctx.fillRect(0, -40, 8, 38);
      ctx.strokeRect(0, -40, 8, 38);
      ctx.fillStyle = '#00e5ff';
      ctx.fillRect(-5, -4, 18, 5);
    } else if (def.weapon === 'etheron_blade') {
      // 에테론 기사: 빛과 어둠의 초월 대검!
      ctx.fillStyle = '#4a148c';
      ctx.fillRect(-1, -40, 5, 38);
      ctx.fillStyle = '#ffea00';
      ctx.fillRect(4, -40, 5, 38);
      ctx.strokeRect(-1, -40, 10, 38);
      ctx.fillStyle = '#00e5ff';
      ctx.fillRect(-6, -4, 20, 6);
      ctx.strokeRect(-6, -4, 20, 6);
    } else {
      // 고급 검 / 창 / 마왕 검
      ctx.fillStyle = def.colors.accent;
      ctx.fillRect(0, -32, 7, 30);
      ctx.strokeRect(0, -32, 7, 30);
    }
  },

  drawBoss(ctx, m, s, time) {
    ctx.strokeStyle = '#1f1209';
    ctx.lineWidth = 3;

    if (m.style === 'monkey_king') {
      // 1. 원숭이 대마왕: 꼬리 + 원숭이 몸 + 큰 귀 + 얼굴 + 왕관
      ctx.strokeStyle = '#5d4037';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(20, -20);
      ctx.quadraticCurveTo(58, -35 + Math.sin(time * 6) * 8, 48, -68);
      ctx.stroke();

      ctx.strokeStyle = '#1f1209';
      ctx.lineWidth = 3;
      // 몸통
      ctx.fillStyle = '#6d4c41';
      ctx.beginPath();
      ctx.ellipse(0, -28, 30, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // 큰 귀
      ctx.fillStyle = '#8d6e63';
      ctx.beginPath();
      ctx.arc(-28, -64, 12, 0, Math.PI * 2);
      ctx.arc(28, -64, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // 머리
      ctx.fillStyle = '#6d4c41';
      ctx.beginPath();
      ctx.arc(0, -64, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // 원숭이 얼굴
      ctx.fillStyle = '#ffe0bd';
      ctx.beginPath();
      ctx.ellipse(0, -60, 17, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.arc(-7, -64, 3, 0, Math.PI * 2);
      ctx.arc(7, -64, 3, 0, Math.PI * 2);
      ctx.fill();
      // 황금 왕관
      ctx.fillStyle = '#ffd54f';
      ctx.beginPath();
      ctx.moveTo(-16, -84); ctx.lineTo(-10, -100); ctx.lineTo(0, -90);
      ctx.lineTo(10, -100); ctx.lineTo(16, -84); ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (m.style === 'sand_god') {
      // 2. 모래신: 소용돌이치는 모래바람 회오리 모양!
      for (let i = 0; i < 5; i++) {
        const w = 16 + i * 11 + Math.sin(time * 8 + i) * 4;
        const y = -12 - i * 17;
        ctx.fillStyle = i % 2 === 0 ? '#ffb300' : '#ffd54f';
        ctx.beginPath();
        ctx.ellipse(Math.sin(time * 7 + i) * 5, y, w, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // 모래신의 빛나는 눈
      ctx.fillStyle = '#00e5ff';
      ctx.beginPath();
      ctx.arc(-10, -76, 4.5, 0, Math.PI * 2);
      ctx.arc(10, -76, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (m.style === 'lava_dragon') {
      // 3. 라바 드래곤: 용암 날개 + 뿔 + 용암 균열 드래곤!
      // 용암 날개
      ctx.fillStyle = '#b71c1c';
      ctx.beginPath();
      ctx.moveTo(8, -50);
      ctx.lineTo(54, -95 + Math.sin(time * 6) * 8);
      ctx.lineTo(44, -48);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // 꼬리
      ctx.fillStyle = '#d50000';
      ctx.beginPath();
      ctx.moveTo(22, -16);
      ctx.lineTo(64, -28);
      ctx.lineTo(30, -4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // 몸통 & 머리
      ctx.fillStyle = '#3e1a1a';
      ctx.beginPath();
      ctx.ellipse(0, -34, 34, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // 몸통 용암 균열
      ctx.strokeStyle = '#ff6d00';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-14, -44); ctx.lineTo(0, -30); ctx.lineTo(-8, -16);
      ctx.moveTo(10, -40); ctx.lineTo(18, -22);
      ctx.stroke();
      // 드래곤 머리 & 뿔
      ctx.strokeStyle = '#1f1209';
      ctx.fillStyle = '#b71c1c';
      ctx.beginPath();
      ctx.ellipse(-18, -68, 24, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffab00';
      ctx.beginPath();
      ctx.moveTo(-6, -82); ctx.lineTo(6, -104); ctx.lineTo(6, -80);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffea00';
      ctx.beginPath();
      ctx.arc(-26, -71, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (m.style === 'ipjara') {
      // 4. 공허 보스 입자라: 검정색 아줌마 (뽀글 머리 + 검은 로브 + 빛나는 공허 눈!)
      ctx.fillStyle = '#0d0d12';
      ctx.beginPath();
      ctx.moveTo(-34, 0);
      ctx.quadraticCurveTo(-28, -58, 0, -64);
      ctx.quadraticCurveTo(28, -58, 34, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // 뽀글뽀글 검정 파마 머리
      ctx.fillStyle = '#141418';
      for (const [cx, cy, r] of [[-22,-76,14],[22,-76,14],[-14,-90,15],[14,-90,15],[0,-94,16]]) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // 얼굴
      ctx.fillStyle = '#22222b';
      ctx.beginPath();
      ctx.arc(0, -74, 19, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // 공허의 보라빛 눈
      ctx.fillStyle = '#e040fb';
      ctx.beginPath();
      ctx.arc(-7, -75, 4, 0, Math.PI * 2);
      ctx.arc(7, -75, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (m.style === 'ice_king') {
      // 5. 설원 보스: 복슬복슬 예티 모양!
      ctx.fillStyle = '#e0f7fa';
      // 둥근 털 뭉치 몸통
      for (const [cx, cy, r] of [[-24,-22,18],[24,-22,18],[0,-36,34],[-22,-54,18],[22,-54,18],[0,-68,26]]) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // 파란 예티 얼굴
      ctx.fillStyle = '#4dd0e1';
      ctx.beginPath();
      ctx.ellipse(0, -66, 17, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.arc(-6, -68, 3.2, 0, Math.PI * 2);
      ctx.arc(6, -68, 3.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (m.style === 'sun_god') {
      // 6. 천공 성역 보스: 빛나는 태양 수호신!
      ctx.save();
      ctx.translate(0, -56);
      ctx.rotate(time * 0.8);
      ctx.fillStyle = '#ffea00';
      for (let i = 0; i < 10; i++) {
        ctx.rotate((Math.PI * 2) / 10);
        ctx.beginPath();
        ctx.moveTo(-8, -38);
        ctx.lineTo(0, -62);
        ctx.lineTo(8, -38);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      // 황금 수호신 몸통 & 태양 얼굴
      ctx.fillStyle = '#ff8f00';
      ctx.beginPath();
      ctx.arc(0, -56, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff59d';
      ctx.beginPath();
      ctx.arc(0, -56, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d50000';
      ctx.beginPath();
      ctx.arc(-8, -58, 3.5, 0, Math.PI * 2);
      ctx.arc(8, -58, 3.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (m.style === 'demon_knight_boss') {
      // 7. 엔드 보스: 날아다니는 악마 기사 (거대 악마 날개 + 뿔 투구 + 창!)
      const hover = Math.sin(time * 4) * 8;
      ctx.save();
      ctx.translate(0, -24 + hover);

      // 거대 악마 날개 (양쪽)
      ctx.fillStyle = '#880e4f';
      ctx.beginPath();
      ctx.moveTo(-12, -45);
      ctx.lineTo(-68, -95 + Math.sin(time * 7) * 10);
      ctx.lineTo(-48, -32);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(12, -45);
      ctx.lineTo(68, -95 + Math.sin(time * 7) * 10);
      ctx.lineTo(48, -32);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 암흑 갑옷 몸통
      ctx.fillStyle = '#1c0b24';
      ctx.beginPath();
      ctx.roundRect(-24, -56, 48, 48, 12);
      ctx.fill();
      ctx.stroke();

      // 뿔 달린 악마 기사 투구 & 붉은 눈
      ctx.fillStyle = '#31082b';
      ctx.beginPath();
      ctx.arc(0, -76, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ff1744';
      ctx.beginPath();
      ctx.moveTo(-14, -92); ctx.lineTo(-28, -118); ctx.lineTo(-4, -96); ctx.closePath();
      ctx.moveTo(14, -92); ctx.lineTo(28, -118); ctx.lineTo(4, -96); ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#111';
      ctx.fillRect(-16, -80, 32, 7);
      ctx.fillStyle = '#ff1744';
      ctx.beginPath();
      ctx.arc(-7, -76, 3.2, 0, Math.PI * 2);
      ctx.arc(7, -76, 3.2, 0, Math.PI * 2);
      ctx.fill();

      // 악마의 창!
      ctx.fillStyle = '#b71c1c';
      ctx.fillRect(-52, -38, 68, 6);
      ctx.strokeRect(-52, -38, 68, 6);
      ctx.fillStyle = '#ffea00';
      ctx.beginPath();
      ctx.moveTo(-72, -35);
      ctx.lineTo(-50, -45);
      ctx.lineTo(-50, -25);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }
  },

  drawMonster(ctx, m, groundY, time) {
    const baseY = m.y ?? groundY;
    const bob = Math.sin(time * 6 + m.x * 0.05) * 3;
    const s = m.size;
    const x = m.x;
    const y = baseY + bob;

    ctx.save();
    ctx.translate(x, y);

    // 그림자
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(0, -bob, s * 0.65, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    if (m.hitFlash > 0) {
      ctx.filter = 'brightness(2)';
    }

    ctx.fillStyle = m.color;
    ctx.strokeStyle = '#1f1209';
    ctx.lineWidth = 3;

    if (m.isBoss) {
      this.drawBoss(ctx, m, s, time);
    } else if (m.style === 'mummy') {
      // 사막 미라 (붕대 감긴 실루엣 + 빛나는 눈!)
      ctx.fillStyle = '#efe5cc';
      ctx.beginPath();
      ctx.roundRect(-13, -34, 26, 34, 10);
      ctx.fill();
      ctx.stroke();
      // 미라 머리
      ctx.beginPath();
      ctx.arc(0, -44, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // 붕대 줄무늬
      ctx.strokeStyle = '#b8a88a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-12, -24); ctx.lineTo(12, -20);
      ctx.moveTo(-12, -13); ctx.lineTo(12, -16);
      ctx.moveTo(-13, -48); ctx.lineTo(13, -45);
      ctx.stroke();
      // 붕대 틈 사이 빛나는 눈
      ctx.fillStyle = '#221810';
      ctx.fillRect(-10, -46, 16, 6);
      ctx.fillStyle = '#00e5ff';
      ctx.beginPath();
      ctx.arc(-6, -43, 2.2, 0, Math.PI * 2);
      ctx.arc(2, -43, 2.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (m.style === 'ash_slime' || m.style === 'slime') {
      // 화산재 슬라임 / 정글 슬라임 (둥근 젤리 돔 형태)
      const squish = Math.sin(time * 8 + m.x) * 2;
      ctx.beginPath();
      ctx.moveTo(-s * 0.65, 0);
      ctx.quadraticCurveTo(-s * 0.6, -s * 1.1 + squish, 0, -s * 1.05 + squish);
      ctx.quadraticCurveTo(s * 0.6, -s * 1.1 + squish, s * 0.65, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (m.style === 'ash_slime') {
        // 화산재 균열 & 불꽃 눈
        ctx.strokeStyle = '#ff6d00';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-6, -s * 0.7); ctx.lineTo(2, -s * 0.45); ctx.lineTo(-4, -s * 0.25);
        ctx.stroke();
        ctx.fillStyle = '#ffab00';
      } else {
        ctx.fillStyle = '#111';
      }
      ctx.beginPath();
      ctx.arc(-s * 0.22, -s * 0.42, 3.2, 0, Math.PI * 2);
      ctx.arc(s * 0.08, -s * 0.42, 3.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (m.style === 'nightmare_zombie') {
      // 공허 악몽 물질 좀비
      ctx.fillStyle = '#26083d';
      ctx.beginPath();
      ctx.roundRect(-13, -34, 26, 34, 8);
      ctx.fill();
      ctx.stroke();
      // 뻗은 팔
      ctx.fillStyle = '#4a148c';
      ctx.fillRect(-24, -30, 14, 7);
      ctx.strokeRect(-24, -30, 14, 7);
      // 머리 + 악몽 물질 방울
      ctx.beginPath();
      ctx.arc(0, -44, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e040fb';
      ctx.beginPath();
      ctx.arc(-6, -45, 3, 0, Math.PI * 2);
      ctx.arc(3, -45, 3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.roundRect(-s * 0.55, -s, s * 1.1, s, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(-s * 0.2, -s * 0.55, 5, 0, Math.PI * 2);
      ctx.arc(s * 0.12, -s * 0.55, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.arc(-s * 0.22, -s * 0.55, 2.5, 0, Math.PI * 2);
      ctx.arc(s * 0.1, -s * 0.55, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // 일반 몬스터 체력바
    if (!m.isBoss) {
      const bw = 46;
      const ratio = Math.max(0, m.hp / m.maxHp);
      ctx.fillStyle = '#2c1d11';
      ctx.fillRect(-bw / 2, -s - 22, bw, 7);
      ctx.fillStyle = '#ff5252';
      ctx.fillRect(-bw / 2 + 1, -s - 21, (bw - 2) * ratio, 5);
    }

    ctx.restore();
  },

  drawProjectile(ctx, p, time) {
    ctx.save();
    ctx.translate(p.x, p.y);
    if (p.type === 'fireball') {
      ctx.fillStyle = '#ff6d00';
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffea00';
      ctx.beginPath();
      ctx.arc(2, 0, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.type === 'arrow') {
      ctx.strokeStyle = '#5d4037';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-12, 0);
      ctx.lineTo(12, 0);
      ctx.stroke();
      ctx.fillStyle = '#cfd8dc';
      ctx.beginPath();
      ctx.moveTo(12, -4);
      ctx.lineTo(20, 0);
      ctx.lineTo(12, 4);
      ctx.fill();
    } else if (p.type === 'shuriken') {
      ctx.rotate(time * 22);
      ctx.fillStyle = '#cfd8dc';
      ctx.strokeStyle = '#263238';
      ctx.lineWidth = 2;
      ctx.fillRect(-8, -2.5, 16, 5);
      ctx.fillRect(-2.5, -8, 5, 16);
    } else if (p.type === 'dark_beam') {
      // 어둠의 기사: 다크 빔!
      ctx.fillStyle = '#6a00f4';
      ctx.beginPath();
      ctx.roundRect(-24, -7, 48, 14, 7);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(-18, -3, 36, 6, 3);
      ctx.fill();
    } else if (p.type === 'clock_hand') {
      // 시간의 마왕: 시계 침!
      ctx.fillStyle = '#00e5ff';
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(16, 0);
      ctx.lineTo(-10, -5);
      ctx.lineTo(-6, 0);
      ctx.lineTo(-10, 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (p.type === 'report') {
      // 보고서 종이
      ctx.rotate(time * 12);
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#37474f';
      ctx.lineWidth = 2;
      ctx.fillRect(-8, -10, 16, 20);
      ctx.strokeRect(-8, -10, 16, 20);
      ctx.fillStyle = '#90a4ae';
      ctx.fillRect(-5, -5, 10, 2);
      ctx.fillRect(-5, 0, 10, 2);
      ctx.fillRect(-5, 5, 7, 2);
    } else if (p.type === 'textbook') {
      // 교과서
      ctx.rotate(time * 10);
      ctx.fillStyle = '#1e88e5';
      ctx.strokeStyle = '#0d47a1';
      ctx.lineWidth = 2;
      ctx.fillRect(-9, -11, 18, 22);
      ctx.strokeRect(-9, -11, 18, 22);
      ctx.fillStyle = '#ffeb3b';
      ctx.fillRect(-5, -6, 10, 5);
    } else if (p.type === 'card') {
      // 화이트 섀도우: 빛나는 카드!
      ctx.rotate(time * 18);
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#00e676';
      ctx.lineWidth = 2;
      ctx.fillRect(-7, -9, 14, 18);
      ctx.strokeRect(-7, -9, 14, 18);
    } else if (p.type === 'etheron_wave') {
      ctx.fillStyle = '#aa00ff';
      ctx.beginPath();
      ctx.arc(0, 0, 14, -Math.PI * 0.6, Math.PI * 0.6);
      ctx.fill();
      ctx.strokeStyle = '#ffea00';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(3, 0, 14, -Math.PI * 0.55, Math.PI * 0.55);
      ctx.stroke();
    } else {
      ctx.fillStyle = p.color || '#00e5ff';
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  },

  drawEnemyProjectile(ctx, ep, time) {
    ctx.save();
    ctx.translate(ep.x, ep.y);
    if (ep.kind === 'demon_beam') {
      // 악마 기사 빔!
      ctx.fillStyle = '#ff1744';
      ctx.beginPath();
      ctx.roundRect(-28, -9, 56, 18, 9);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(-22, -4, 44, 8, 4);
      ctx.fill();
    } else if (ep.kind === 'blackhole') {
      // 하늘에서 떨어지는 블랙홀!
      ctx.rotate(time * 12);
      ctx.fillStyle = '#05000a';
      ctx.strokeStyle = '#d500f9';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#ff1744';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 1.4);
      ctx.stroke();
    } else {
      ctx.rotate(time * 10);
      ctx.fillStyle = ep.color || '#ff1744';
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffea00';
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  },

  drawEffect(ctx, fx) {
    const alpha = Math.max(0, fx.timer / fx.maxTimer);
    ctx.save();
    ctx.globalAlpha = alpha;
    if (fx.kind === 'slash') {
      ctx.strokeStyle = fx.color || '#fff176';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, fx.radius * (1.2 - alpha * 0.4), -0.8, 0.9);
      ctx.stroke();
    } else if (fx.kind === 'boom') {
      ctx.fillStyle = fx.color || '#ff9100';
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, fx.radius * (1.4 - alpha * 0.6), 0, Math.PI * 2);
      ctx.fill();
    } else if (fx.kind === 'pillar') {
      ctx.fillStyle = fx.color || '#fff59d';
      ctx.fillRect(fx.x - 28, 0, 56, fx.y);
    } else if (fx.kind === 'poison_gas') {
      // 2초 지속 독가스 구름
      ctx.fillStyle = 'rgba(0, 230, 118, 0.35)';
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, fx.radius, 0, Math.PI * 2);
      ctx.arc(fx.x - 24, fx.y + 8, fx.radius * 0.7, 0, Math.PI * 2);
      ctx.arc(fx.x + 24, fx.y + 6, fx.radius * 0.75, 0, Math.PI * 2);
      ctx.fill();
    } else if (fx.kind === 'space_twist') {
      // 공간 비틀기 소용돌이
      ctx.strokeStyle = '#b388ff';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, fx.radius * (1 - alpha * 0.5), 0, Math.PI * 1.6);
      ctx.stroke();
    } else if (fx.kind === 'falling_clock') {
      // 시계 떨어뜨리기
      const cy = fx.y - alpha * 240;
      ctx.fillStyle = '#ffd54f';
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(fx.x, cy, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(fx.x, cy); ctx.lineTo(fx.x, cy - 26);
      ctx.moveTo(fx.x, cy); ctx.lineTo(fx.x + 20, cy);
      ctx.stroke();
    } else if (fx.kind === 'serpent_ghost') {
      // 공간과 시간 뱀 몰기: 날아가는 뱀 유령!
      const prog = 1 - alpha;
      const sx = 80 + prog * 960;
      const sy = 190 + Math.sin(prog * Math.PI * 4) * 95;
      ctx.fillStyle = 'rgba(0, 229, 255, 0.85)';
      ctx.strokeStyle = '#ff00ff';
      ctx.lineWidth = 3;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.arc(sx - i * 22, sy + Math.sin(prog * 15 + i) * 12, 18 - i * 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // 뱀 눈
      ctx.fillStyle = '#ffea00';
      ctx.beginPath();
      ctx.arc(sx + 6, sy - 5, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (fx.kind === 'bigbang_crack') {
      ctx.strokeStyle = '#ff00ff';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, fx.radius * (1.6 - alpha), 0, Math.PI * 2);
      ctx.stroke();
    } else if (fx.kind === 'flame_dragon') {
      // 진짜 화염 드래곤이 날아가며 불을 뿜는 연출!
      const prog = 1 - fx.timer / fx.maxTimer;
      const dx = fx.x + prog * 780;
      const dy = fx.y - Math.sin(prog * Math.PI * 3) * 28;
      ctx.save();
      ctx.translate(dx, dy);
      ctx.strokeStyle = '#4a0000';
      ctx.lineWidth = 3;
      // 날개
      ctx.fillStyle = '#ff3d00';
      ctx.beginPath();
      ctx.moveTo(-10, -8);
      ctx.lineTo(-42, -52);
      ctx.lineTo(12, -16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // 드래곤 몸 & 머리
      ctx.fillStyle = '#ff6d00';
      ctx.beginPath();
      ctx.ellipse(-26, 0, 34, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffab00';
      ctx.beginPath();
      ctx.ellipse(16, -4, 22, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // 눈 & 화염 숨결
      ctx.fillStyle = '#ffea00';
      ctx.beginPath();
      ctx.arc(22, -7, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 110, 0, 0.85)';
      ctx.beginPath();
      ctx.moveTo(34, -4);
      ctx.lineTo(95, -24);
      ctx.lineTo(95, 16);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  },

  drawCoin(ctx, c, time) {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.fillStyle = '#ffd54f';
    ctx.strokeStyle = '#c77c00';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 8 * Math.abs(Math.cos(time * 8 + c.x)), 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  },

  drawFloater(ctx, f) {
    const alpha = Math.min(1, f.timer * 2);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = f.isLucky ? 'bold 26px Jua, sans-serif' : 'bold 18px Jua, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#1e130b';
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color || '#fff';
    ctx.fillText(f.text, f.x, f.y);
    ctx.restore();
  },

  drawUltBanner(ctx, W, H, banner) {
    ctx.save();
    const alpha = Math.min(1, banner.timer * 2);
    ctx.globalAlpha = alpha * 0.85;
    ctx.fillStyle = '#120826';
    ctx.fillRect(0, H * 0.28, W, 80);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = '#ffca28';
    ctx.lineWidth = 4;
    ctx.strokeRect(0, H * 0.28, W, 80);

    ctx.fillStyle = '#ffeb3b';
    ctx.font = 'bold 30px Jua, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`⚡ 필살기! ${banner.text}`, W / 2, H * 0.28 + 50);
    ctx.restore();
  }
};
