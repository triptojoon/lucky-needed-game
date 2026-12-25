// 휴대폰/태블릿에서만 켜지는 화면 버튼과 메뉴. PC 에서는 아무 일도 하지 않는다.
window.TEO_TOUCH = matchMedia('(pointer: coarse)').matches;
if (window.TEO_TOUCH) window.addEventListener('DOMContentLoaded', () => {
  const $ = s => document.querySelector(s);
  const make = (tag, id, text = '') => Object.assign(document.createElement(tag), { id, textContent: text });
  document.body.classList.add('touch');

  // 위쪽 줄: 영웅 상태, 웨이브/보스 체력, 골드, 레벨업, 메뉴
  const bar = make('div', 'touch-bar'), menuBtn = make('button', 'touch-menu-btn', '메뉴');
  bar.append($('.active-hero-panel'), $('.hud-center'), $('.gold-pill'), $('#btn-boss-challenge'), menuBtn);

  // 메뉴: 상점, 스테이지, 캐릭터
  const menu = make('div', 'touch-menu'), close = make('button', 'touch-close', '닫기');
  menu.hidden = true;
  menu.append(close, $('.hud-left'), $('#stage-selector'), $('.hud-right'), $('#house-section'));
  const setMenu = open => {
    menu.hidden = !open;
    state.pausedForModal = open;
    releaseAll();
  };
  menuBtn.onclick = () => setMenu(true);
  close.onclick = () => setMenu(false);
  // 메뉴에서 무언가를 고르면 메뉴를 먼저 닫는다 (그다음 원래 버튼이 상점 창 등을 연다)
  menu.addEventListener('click', e => {
    const pick = e.target.closest('.action-btn:not(:disabled), .stage-tab:not(.locked), .char-card[data-char-id]');
    if (pick) setMenu(false);
  }, true);

  // 아래쪽 조작 버튼: 누르면 키보드와 같은 신호를 보낸다
  const pad = make('div', 'touch-pad');
  pad.innerHTML = `
    <div><button data-key="ArrowLeft" aria-label="왼쪽">◀</button><button data-key="ArrowDown" aria-label="내려가기">▼</button><button data-key="ArrowRight" aria-label="오른쪽">▶</button></div>
    <div><button data-key="KeyX">스킬 X</button><button data-key="KeyZ" class="attack">공격</button><button data-key="ArrowUp" class="jump">점프</button></div>`;
  const ult = $('#btn-ultimate');
  pad.lastElementChild.prepend(ult);
  const send = (type, code) => window.dispatchEvent(new KeyboardEvent(type, { code, key: code, cancelable: true }));
  // 다른 손가락이 이동 버튼을 누르고 있어도 필살기가 나가도록 누르는 순간 처리한다
  ult.addEventListener('pointerdown', () => send('keydown', 'Space'));

  const buttons = [...pad.querySelectorAll('[data-key]')];
  const press = (btn, id) => {
    btn.setPointerCapture(id);
    if (btn.classList.contains('on')) return;
    btn.classList.add('on');
    send('keydown', btn.dataset.key);
  };
  const release = btn => {
    if (!btn.classList.contains('on')) return;
    btn.classList.remove('on');
    send('keyup', btn.dataset.key);
  };
  function releaseAll() { buttons.forEach(release); }
  for (const btn of buttons) {
    btn.addEventListener('pointerdown', e => { e.preventDefault(); press(btn, e.pointerId); });
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) btn.addEventListener(t, () => release(btn));
  }
  // 손가락을 떼지 않고 밀어서 왼쪽과 오른쪽을 바꿀 수 있다
  const [left, , right] = buttons;
  for (const [a, b] of [[left, right], [right, left]]) a.addEventListener('pointermove', e => {
    const r = b.getBoundingClientRect();
    if (!a.classList.contains('on') || e.clientX < r.left || e.clientX > r.right) return;
    release(a);
    press(b, e.pointerId);
  });

  $('#game-wrapper').append(bar, pad, menu);
  addEventListener('blur', releaseAll);
  addEventListener('contextmenu', e => e.preventDefault());
  // 다른 앱으로 넘어가면 음악도 멈춘다
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { releaseAll(); Sound.ctx?.suspend(); } else Sound.ctx?.resume();
  });
});
