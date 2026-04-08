// On-screen touch controls - BASİT ve GÜVENİLİR
// Tüm cihazlarda görünür olması için

const TouchControls = (() => {
  // Ekran boyutuna göre tuş boyutu
  function getSize() {
    const w = window.innerWidth;
    if (w < 400) return 48;
    if (w < 520) return 52;
    if (w < 768) return 56;
    return 64;
  }

  // Buton oluştur
  function btn(label, cls, size) {
    const s = size || getSize();
    const b = document.createElement('div');
    b.className = 'touch-btn ' + (cls || 'primary');
    b.textContent = label;
    b.style.cssText = `width:${s}px;height:${s}px;min-width:${s}px;min-height:${s}px;background:rgba(0,242,255,0.6);border:2px solid rgba(0,242,255,0.9);border-radius:10px;color:white;font-weight:bold;font-size:13px;display:flex;align-items:center;justify-content:center;pointer-events:auto;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;cursor:pointer;box-shadow:0 0 10px rgba(0,242,255,0.3);`;
    return b;
  }

  // Event listener ekle
  function bindHold(el, keys, keyName) {
    const down = (e) => {
      e.preventDefault();
      e.stopPropagation();
      keys[keyName] = true;
      if (typeof keyName === 'string') keys[keyName.toLowerCase()] = true;
      el.style.background = 'rgba(0,242,255,0.9)';
      el.style.transform = 'scale(0.92)';
      if (window.SFX?.play) SFX.play('click');
    };
    const up = (e) => {
      e.preventDefault();
      e.stopPropagation();
      keys[keyName] = false;
      if (typeof keyName === 'string') keys[keyName.toLowerCase()] = false;
      el.style.background = 'rgba(0,242,255,0.6)';
      el.style.transform = 'scale(1)';
    };
    
    el.addEventListener('pointerdown', down, { passive: false });
    el.addEventListener('pointerup', up, { passive: false });
    el.addEventListener('pointercancel', up, { passive: false });
    el.addEventListener('pointerleave', up, { passive: false });
    el.addEventListener('touchstart', down, { passive: false, capture: true });
    el.addEventListener('touchend', up, { passive: false, capture: true });
    el.addEventListener('touchcancel', up, { passive: false, capture: true });
    el.addEventListener('mousedown', down, { passive: false });
    el.addEventListener('mouseup', up, { passive: false });
    el.addEventListener('mouseleave', up, { passive: false });
    el.addEventListener('dblclick', (e) => e.preventDefault());
    el.addEventListener('contextmenu', (e) => e.preventDefault());

    return () => {
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('touchstart', down, { capture: true });
      el.removeEventListener('touchend', up, { capture: true });
      el.removeEventListener('mousedown', down);
      el.removeEventListener('mouseup', up);
    };
  }

  // Mount fonksiyonu - ANA
  function mount(container, keys, opts = {}) {
    const { dpad = false, buttons = [], position = 'left', player = 'p1', bottom = null } = opts;
    const isP2 = player === 'p2' || position === 'right';
    const isSingle = !opts.position && !opts.player; // Tek kişilik oyun (position/player verilmemiş)
    
    // 2 kişilik oyunlarda tuşları biraz daha büyük yap (abartı değil)
    const btnSize = isSingle ? getSize() : getSize() + 8; // 2 kişilik: +8px daha büyük

    // Ana container - KESİN GÖRÜNÜR, EN KENARDA, 2 KİŞİLİK İÇİN DAHA DA YUKARIDA
    const bottomPos = bottom || (position ? '160px' : '60px'); // 2 kişilik: 160px (baya yukarı!), tek kişilik: 60px, custom: bottom param
    const root = document.createElement('div');
    root.className = 'touch-controls ' + position;
    root.style.cssText = `position:absolute !important;bottom:${bottomPos} !important;z-index:999999 !important;display:block !important;visibility:visible !important;opacity:1 !important;`;
    // P1 en solda, P2 en sağda
    if (position === 'left') {
      root.style.left = '10px';
      root.style.right = 'auto';
    } else {
      root.style.left = 'auto';
      root.style.right = '10px';
    }
    
    const destroys = [];
    
    // Ana wrapper - dpad ve butonları yan yana koy
    const wrapper = document.createElement('div');
    wrapper.style.cssText = 'display:flex;flex-direction:row;gap:10px;align-items:flex-end;';

    // D-Pad - P1: WASD, P2: Oklar
    if (dpad) {
      const padWrap = document.createElement('div');
      const pad = document.createElement('div');
      pad.style.cssText = 'display:grid;grid-template-columns:repeat(3,'+btnSize+'px);grid-template-rows:repeat(3,'+btnSize+'px);gap:4px;';
      
      const up = btn('↑', 'primary', btnSize);
      const left = btn('←', 'primary', btnSize);
      const right = btn('→', 'primary', btnSize);
      const down = btn('↓', 'primary', btnSize);
      
      // Tek kişilik: Oklar, P1: WASD, P2: Oklar
      if (isSingle || isP2) {
        destroys.push(bindHold(up, keys, 'ArrowUp'));
        destroys.push(bindHold(down, keys, 'ArrowDown'));
        destroys.push(bindHold(left, keys, 'ArrowLeft'));
        destroys.push(bindHold(right, keys, 'ArrowRight'));
      } else {
        destroys.push(bindHold(up, keys, 'w'));
        destroys.push(bindHold(down, keys, 's'));
        destroys.push(bindHold(left, keys, 'a'));
        destroys.push(bindHold(right, keys, 'd'));
      }
      
      const empty = document.createElement('div');
      empty.style.cssText = 'width:'+btnSize+'px;height:'+btnSize+'px;';
      
      [empty.cloneNode(), up, empty.cloneNode(), left, empty.cloneNode(), right, empty.cloneNode(), down, empty.cloneNode()].forEach(c => pad.appendChild(c));
      padWrap.appendChild(pad);
      wrapper.appendChild(padWrap);
    }

    // Ek butonlar (ateş vb) - dikey sütun olarak dpad'in yanına
    if (buttons && buttons.length > 0) {
      const btnCol = document.createElement('div');
      btnCol.style.cssText = 'display:flex;flex-direction:column;gap:5px;justify-content:flex-end;';
      buttons.forEach((b) => {
        const el = btn(b.label, b.className, b.size || btnSize);
        destroys.push(bindHold(el, keys, b.key));
        btnCol.appendChild(el);
      });
      wrapper.appendChild(btnCol);
    }

    root.appendChild(wrapper);
    container.appendChild(root);

    console.log('Touch controls mounted:', position, 'size:', btnSize);
    
    return { 
      el: root, 
      destroy: () => {
        destroys.forEach(d => d());
        root.remove();
      }
    };
  }

  return { mount };
})();

// Global fonksiyon
function mountTouch(container, keys, opts) {
  return TouchControls.mount(container, keys, opts || {});
}

// Oyun icin X (kapatma) butonu olustur - her oyuna eklenecek
function createGameCloseButton(container) {
  // Önce eski butonu kaldir
  const oldBtn = document.getElementById('game-close-btn');
  if (oldBtn) oldBtn.remove();
  
  const closeBtn = document.createElement('button');
  closeBtn.id = 'game-close-btn';
  closeBtn.innerHTML = '✕';
  closeBtn.style.cssText = 'position:fixed;top:15px;right:15px;width:45px;height:45px;border:2px solid rgba(255,255,255,0.4);border-radius:50%;background:rgba(255,0,0,0.7);color:white;font-size:1.4rem;font-weight:bold;cursor:pointer;z-index:9999999 !important;display:flex;align-items:center;justify-content:center;box-shadow:0 0 15px rgba(255,0,0,0.5);pointer-events:auto;';
  closeBtn.onclick = function() {
    document.querySelectorAll('.touch-controls').forEach(el => el.remove());
    document.getElementById('game-close-btn')?.remove();
    if (window.currentDestroy) window.currentDestroy();
    if (window.hideOverlay) window.hideOverlay();
  };
  document.body.appendChild(closeBtn);
  return closeBtn;
}

// X butonunu gizle (replay overlay acilinca)
function hideGameCloseButton() {
  const btn = document.getElementById('game-close-btn');
  if (btn) btn.style.display = 'none';
}

// X butonunu goster (replay overlay kapaninca)
function showGameCloseButton() {
  const btn = document.getElementById('game-close-btn');
  if (btn) btn.style.display = 'flex';
}
