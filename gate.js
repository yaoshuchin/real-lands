(() => {
  'use strict';

  const EXPECTED_DIGEST = '7288149d99d0106e31df0bcebc5859de5c4e9996f9bec8a8335e1c186c84d810';
  const SALT = 'rl-gate-2026-v1';
  const ITERATIONS = 100000;
  const SESSION_KEY = 'rl_access_token';

  try {
    if (sessionStorage.getItem(SESSION_KEY) === EXPECTED_DIGEST) {
      return;
    }
  } catch (_) {}

  const enc = new TextEncoder();

  async function deriveHex(input) {
    const keyMaterial = await window.crypto.subtle.importKey(
      'raw',
      enc.encode(input),
      { name: 'PBKDF2' },
      false,
      ['deriveBits']
    );
    const bits = await window.crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt: enc.encode(SALT),
        iterations: ITERATIONS,
        hash: 'SHA-256'
      },
      keyMaterial,
      256
    );
    return Array.from(new Uint8Array(bits))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  function mountGate() {
    if (document.getElementById('rl-auth-gate')) return;

    const overlay = document.createElement('div');
    overlay.id = 'rl-auth-gate';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'rl-gate-title');
    overlay.style.cssText = [
      'position:fixed',
      'inset:0',
      'z-index:2147483647',
      'display:flex',
      'align-items:center',
      'justify-content:center',
      'padding:20px',
      'background:radial-gradient(circle at 50% 35%, rgba(35,44,32,0.96), rgba(15,18,13,0.98))',
      'backdrop-filter:blur(10px)',
      '-webkit-backdrop-filter:blur(10px)',
      'color:#ebe2ce',
      'font-family:"Noto Sans TC","Microsoft JhengHei",system-ui,sans-serif'
    ].join(';');

    const card = document.createElement('form');
    card.style.cssText = [
      'width:min(400px,100%)',
      'background:rgba(24,29,22,0.95)',
      'border:1px solid rgba(225,189,118,0.4)',
      'border-radius:12px',
      'padding:28px 24px',
      'box-shadow:0 20px 50px rgba(0,0,0,0.65)',
      'display:flex',
      'flex-direction:column',
      'gap:14px',
      'text-align:center'
    ].join(';');

    const eyebrow = document.createElement('div');
    eyebrow.textContent = 'INTERNAL ACCESS GATE';
    eyebrow.style.cssText = 'font-size:11px;letter-spacing:0.22em;color:#b8aa88;';

    const title = document.createElement('h2');
    title.id = 'rl-gate-title';
    title.textContent = '列國紀元 · 內部資源門禁保護';
    title.style.cssText = 'margin:0;font-size:22px;font-weight:700;color:#e1bd76;letter-spacing:0.06em;';

    const desc = document.createElement('p');
    desc.textContent = '請輸入通行金鑰以進行通行驗證';
    desc.style.cssText = 'margin:0;font-size:14px;color:#d2cbb8;line-height:1.5;';

    const input = document.createElement('input');
    input.type = 'password';
    input.id = 'rl-gate-input';
    input.autocomplete = 'off';
    input.placeholder = '請輸入通行金鑰';
    input.required = true;
    input.style.cssText = [
      'width:100%',
      'box-sizing:border-box',
      'padding:11px 14px',
      'border-radius:8px',
      'border:1px solid rgba(225,189,118,0.35)',
      'background:rgba(12,15,11,0.85)',
      'color:#f4eedf',
      'font-size:15px',
      'outline:none',
      'text-align:center',
      'letter-spacing:0.12em'
    ].join(';');

    const btn = document.createElement('button');
    btn.type = 'submit';
    btn.textContent = '通行驗證';
    btn.style.cssText = [
      'padding:11px 16px',
      'border-radius:8px',
      'border:1px solid rgba(225,189,118,0.65)',
      'background:linear-gradient(180deg,#5b4c2b,#3b3019)',
      'color:#f7e6bd',
      'font-size:15px',
      'font-weight:600',
      'cursor:pointer',
      'letter-spacing:0.08em'
    ].join(';');

    const err = document.createElement('div');
    err.id = 'rl-gate-err';
    err.setAttribute('role', 'alert');
    err.style.cssText = 'min-height:18px;font-size:13px;color:#f28b82;';

    card.append(eyebrow, title, desc, input, btn, err);
    overlay.appendChild(card);

    card.addEventListener('submit', async (e) => {
      e.preventDefault();
      err.textContent = '';
      if (!window.crypto || !window.crypto.subtle) {
        err.textContent = '請透過 HTTPS 或 localhost 開啟以啟用 Web Crypto API 通行驗證。';
        return;
      }
      const val = input.value.trim();
      if (!val) {
        err.textContent = '請輸入通行金鑰。';
        return;
      }
      btn.disabled = true;
      btn.textContent = '驗證中…';
      try {
        const digest = await deriveHex(val);
        if (digest === EXPECTED_DIGEST) {
          try {
            sessionStorage.setItem(SESSION_KEY, EXPECTED_DIGEST);
          } catch (_) {}
          overlay.remove();
        } else {
          err.textContent = '存取金鑰驗證失敗，請確認後重試。';
          input.value = '';
          input.focus();
        }
      } catch (_) {
        err.textContent = '通行驗證過程發生錯誤，請稍後再試。';
      } finally {
        btn.disabled = false;
        btn.textContent = '通行驗證';
      }
    });

    document.body.prepend(overlay);
    setTimeout(() => input.focus(), 50);
  }

  if (document.body) {
    mountGate();
  } else {
    document.addEventListener('DOMContentLoaded', mountGate);
  }
})();
