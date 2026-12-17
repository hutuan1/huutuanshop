// ============================================================
// BỘ LOGO CHUYỂN ĐỘNG ESPORTS (SVG ANIMATED) — DÙNG CHUNG
// ============================================================
(function () {
  const STYLE_ID = "nht-animated-logo-styles";

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      .nht-logo-box {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        position: relative;
        flex-shrink: 0;
        user-select: none;
      }
      .nht-logo-box svg {
        width: 100%;
        height: 100%;
        display: block;
        overflow: visible;
      }
      @keyframes nht-spin-cw {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }
      @keyframes nht-spin-ccw {
        from { transform: rotate(360deg); }
        to { transform: rotate(0deg); }
      }
      @keyframes nht-float {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-2.5px); }
      }
      @keyframes nht-pulse {
        0%, 100% { opacity: 0.65; transform: scale(0.97); }
        50% { opacity: 1; transform: scale(1.04); }
      }
      @keyframes nht-sparkle {
        0%, 100% { opacity: 0.2; transform: scale(0.7); }
        50% { opacity: 1; transform: scale(1.25); }
      }
      @keyframes nht-sheen-move {
        0%, 60% { transform: translateX(-110px) skewX(-22deg); }
        100% { transform: translateX(130px) skewX(-22deg); }
      }
      @keyframes nht-bolt-flash {
        0%, 82%, 100% { opacity: 0.9; filter: brightness(1); }
        88% { opacity: 1; filter: brightness(1.55); }
        93% { opacity: 0.75; }
      }
      @keyframes nht-paw-wave {
        0%, 100% { transform: rotate(-10deg); }
        50% { transform: rotate(14deg); }
      }
      @keyframes nht-bell-swing {
        0%, 100% { transform: rotate(-8deg); }
        50% { transform: rotate(8deg); }
      }
      @keyframes nht-ear-twitch {
        0%, 86%, 100% { transform: rotate(0deg); }
        91% { transform: rotate(-7deg); }
        96% { transform: rotate(4deg); }
      }
      .nht-spin-cw { transform-box: fill-box; transform-origin: center; animation: nht-spin-cw 11s linear infinite; }
      .nht-spin-cw-fast { transform-box: fill-box; transform-origin: center; animation: nht-spin-cw 6s linear infinite; }
      .nht-spin-ccw { transform-box: fill-box; transform-origin: center; animation: nht-spin-ccw 8s linear infinite; }
      .nht-float { transform-box: fill-box; transform-origin: center; animation: nht-float 2.6s ease-in-out infinite; }
      .nht-pulse { transform-box: fill-box; transform-origin: center; animation: nht-pulse 2.4s ease-in-out infinite; }
      .nht-spark-1 { transform-box: fill-box; transform-origin: center; animation: nht-sparkle 1.9s ease-in-out infinite; }
      .nht-spark-2 { transform-box: fill-box; transform-origin: center; animation: nht-sparkle 2.3s ease-in-out 0.7s infinite; }
      .nht-spark-3 { transform-box: fill-box; transform-origin: center; animation: nht-sparkle 2.1s ease-in-out 1.3s infinite; }
      .nht-sheen { animation: nht-sheen-move 3.8s ease-in-out infinite; }
      .nht-bolt { animation: nht-bolt-flash 2.8s ease-in-out infinite; }
      .nht-paw { transform-box: fill-box; transform-origin: 50% 90%; animation: nht-paw-wave 1.25s ease-in-out infinite; }
      .nht-bell { transform-box: fill-box; transform-origin: 50% 15%; animation: nht-bell-swing 1.8s ease-in-out infinite; }
      .nht-ear { transform-box: fill-box; transform-origin: 50% 100%; animation: nht-ear-twitch 4s ease-in-out infinite; }

      /* Custom uploaded avatar with animated neon ring */
      .nht-custom-avatar {
        width: 100%;
        height: 100%;
        border-radius: 50%;
        padding: 2.5px;
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .nht-custom-avatar::before {
        content: "";
        position: absolute;
        inset: 0;
        border-radius: 50%;
        background: conic-gradient(#f97316, #ef4444, #eab308, #a855f7, #f97316);
        animation: nht-spin-cw 4s linear infinite;
      }
      .nht-custom-avatar img {
        position: relative;
        z-index: 1;
        width: 100%;
        height: 100%;
        border-radius: 50%;
        object-fit: cover;
        display: block;
        background: #0f172a;
      }
    `;
    document.head.appendChild(style);
  }

  function esc(s) {
    return String(s || "NT").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function normalizeImg(url) {
    const u = String(url || "").trim();
    if (!u) return "";
    const m1 = u.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (m1) return `https://drive.google.com/thumbnail?id=${m1[1]}&sz=w400`;
    const m2 = u.match(/drive\.google\.com\/(?:open|uc)\?.*[?&]?id=([a-zA-Z0-9_-]+)/);
    if (m2) return `https://drive.google.com/thumbnail?id=${m2[1]}&sz=w400`;
    return u;
  }

  function getInitials(shopName) {
    const words = String(shopName || "Nguyễn Hữu Tuấn").trim().split(/\s+/).filter(Boolean);
    if (words.length >= 3) return (words[0][0] + words[2][0]).toUpperCase();
    if (words.length === 2) return (words[0][0] + words[1][0]).toUpperCase();
    return (words[0] || "NT").slice(0, 2).toUpperCase();
  }

  let uidCounter = 0;

  const PRESETS = [
    {
      id: "lucky-cat",
      name: "🐱 Mèo Thần Tài",
      tag: "Vẫy tay gọi khách",
      desc: "Mèo Thần Tài vẫy tay liên tục, vòng hào quang vàng-đỏ xoay, chuông lắc & đồng tiền vàng tài lộc.",
      svg: (ini, uid) => `
        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="lc-bg-${uid}" cx="50%" cy="35%" r="68%">
              <stop offset="0%" stop-color="#991b1b"/>
              <stop offset="65%" stop-color="#450a0a"/>
              <stop offset="100%" stop-color="#180507"/>
            </radialGradient>
            <linearGradient id="lc-gold-${uid}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#fef08a"/>
              <stop offset="50%" stop-color="#f59e0b"/>
              <stop offset="100%" stop-color="#d97706"/>
            </linearGradient>
            <linearGradient id="lc-fur-${uid}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#ffffff"/>
              <stop offset="100%" stop-color="#f1f5f9"/>
            </linearGradient>
          </defs>
          <!-- Spinning lucky golden orbit -->
          <circle cx="50" cy="50" r="46" fill="none" stroke="url(#lc-gold-${uid})" stroke-width="2.2" stroke-dasharray="18 8 5 8" stroke-linecap="round" class="nht-spin-cw"/>
          <!-- Crimson lucky medallion -->
          <circle cx="50" cy="50" r="41" fill="url(#lc-bg-${uid})" stroke="url(#lc-gold-${uid})" stroke-width="2.6"/>
          <!-- Soft golden aura behind cat -->
          <circle cx="50" cy="48" r="28" fill="#fbbf24" opacity="0.2" class="nht-pulse"/>

          <!-- Waving Right Paw (Beckoning Customers!) -->
          <g class="nht-paw">
            <path d="M72 62 C78 52, 83 41, 78 33 C75 29, 68 31, 66 37 C64 43, 63 52, 62 60 Z" fill="url(#lc-fur-${uid})" stroke="#cbd5e1" stroke-width="1.2"/>
            <!-- Cute pink paw pad -->
            <ellipse cx="73.5" cy="39" rx="3.2" ry="2.6" fill="#fda4af"/>
            <circle cx="71" cy="34.8" r="1.2" fill="#fda4af"/>
            <circle cx="74" cy="34" r="1.2" fill="#fda4af"/>
            <circle cx="76.5" cy="35.3" r="1.2" fill="#fda4af"/>
          </g>

          <!-- Cat Body & Golden Koban Coin -->
          <path d="M27 83 C27 65, 34 57, 48 57 C62 57, 69 65, 69 83 Z" fill="url(#lc-fur-${uid})"/>
          <!-- Lucky Red Collar -->
          <path d="M31 61 Q48 68 65 61 L66 66 Q48 73 30 66 Z" fill="#dc2626"/>
          <!-- Swinging Golden Bell -->
          <g class="nht-bell">
            <circle cx="48" cy="69" r="5" fill="url(#lc-gold-${uid})" stroke="#92400e" stroke-width="1"/>
            <line x1="44.5" y1="70" x2="51.5" y2="70" stroke="#92400e" stroke-width="1.2"/>
            <circle cx="48" cy="71" r="1.1" fill="#78350f"/>
          </g>
          <!-- Golden Koban Coin with Shop Initials -->
          <rect x="37" y="74" width="22" height="12" rx="6" fill="url(#lc-gold-${uid})" stroke="#92400e" stroke-width="1.1"/>
          <text x="48" y="83" text-anchor="middle" fill="#78350f" font-size="8.5" font-weight="800" font-family="Chakra Petch, sans-serif">${esc(ini)}</text>

          <!-- Cat Ears -->
          <g class="nht-ear">
            <path d="M28 42 L25 20 L42 31 Z" fill="url(#lc-fur-${uid})" stroke="#e2e8f0" stroke-width="1"/>
            <path d="M30 38 L28.5 25 L38 32 Z" fill="#f43f5e"/>
          </g>
          <path d="M68 42 L71 20 L54 31 Z" fill="url(#lc-fur-${uid})" stroke="#e2e8f0" stroke-width="1"/>
          <path d="M66 38 L67.5 25 L58 32 Z" fill="#f43f5e"/>

          <!-- Cat Head -->
          <ellipse cx="48" cy="45" rx="22" ry="18.5" fill="url(#lc-fur-${uid})"/>
          <!-- Forehead red lucky stripes -->
          <path d="M44 28 L44 33 M48 27 L48 34 M52 28 L52 33" stroke="#ef4444" stroke-width="2" stroke-linecap="round"/>
          <!-- Happy smiling eyes -->
          <path d="M35 44 Q39 39 43 44" fill="none" stroke="#1e293b" stroke-width="2.4" stroke-linecap="round"/>
          <path d="M53 44 Q57 39 61 44" fill="none" stroke="#1e293b" stroke-width="2.4" stroke-linecap="round"/>
          <!-- Rosy cheeks -->
          <ellipse cx="33" cy="49" rx="3.8" ry="2.2" fill="#fda4af" opacity="0.75"/>
          <ellipse cx="63" cy="49" rx="3.8" ry="2.2" fill="#fda4af" opacity="0.75"/>
          <!-- Nose & smile -->
          <polygon points="48,47 45.8,49.5 50.2,49.5" fill="#f43f5e"/>
          <path d="M43.5 52 Q46 55 48 52 Q50 55 52.5 52" fill="none" stroke="#1e293b" stroke-width="1.8" stroke-linecap="round"/>
          <!-- Whiskers -->
          <path d="M23 45 L30 46.5 M23 50 L30 49.5 M73 45 L66 46.5 M73 50 L66 49.5" stroke="#94a3b8" stroke-width="1.2" stroke-linecap="round"/>

          <!-- Floating Lucky Sparkles -->
          <polygon points="18,28 19.5,31.5 23,33 19.5,34.5 18,38 16.5,34.5 13,33 16.5,31.5" fill="#fef08a" class="nht-spark-1"/>
          <polygon points="84,23 85.2,26 88,27.2 85.2,28.4 84,31.4 82.8,28.4 80,27.2 82.8,26" fill="#fde047" class="nht-spark-2"/>
          <circle cx="80" cy="69" r="2.2" fill="#fbbf24" class="nht-spark-3"/>
        </svg>
      `
    },
    {
      id: "fire-shield",
      name: "🔥 Hỏa Long Esports",
      tag: "Đậm chất Free Fire",
      desc: "Khiên chiến đấu góc cạnh, vòng lửa xoay & vệt sáng ánh kim quét ngang chữ NT.",
      svg: (ini, uid) => `
        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="fs-bg-${uid}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#f97316"/>
              <stop offset="52%" stop-color="#dc2626"/>
              <stop offset="100%" stop-color="#450a0a"/>
            </linearGradient>
            <linearGradient id="fs-rim-${uid}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#fde047"/>
              <stop offset="50%" stop-color="#fb923c"/>
              <stop offset="100%" stop-color="#ef4444"/>
            </linearGradient>
            <clipPath id="fs-clip-${uid}">
              <path d="M50 11 L83 24 L78 65 L50 89 L22 65 L17 24 Z"/>
            </clipPath>
          </defs>
          <!-- Outer spinning fire orbit -->
          <circle cx="50" cy="50" r="46" fill="none" stroke="url(#fs-rim-${uid})" stroke-width="2" stroke-dasharray="18 10 6 10" stroke-linecap="round" class="nht-spin-cw" opacity="0.9"/>
          <!-- Soft glow halo -->
          <circle cx="50" cy="50" r="37" fill="#f97316" opacity="0.18" class="nht-pulse"/>
          <!-- Shield body -->
          <path d="M50 11 L83 24 L78 65 L50 89 L22 65 L17 24 Z" fill="url(#fs-bg-${uid})" stroke="url(#fs-rim-${uid})" stroke-width="3" stroke-linejoin="round"/>
          <!-- Inner metallic frame -->
          <path d="M50 17 L77 28 L73 62 L50 82 L27 62 L23 28 Z" fill="rgba(6,9,19,0.45)" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
          <!-- Moving sheen inside shield -->
          <g clip-path="url(#fs-clip-${uid})">
            <rect x="0" y="0" width="24" height="100" fill="rgba(255,255,255,0.28)" class="nht-sheen"/>
          </g>
          <!-- Top flame diamond -->
          <polygon points="50,19 55,26 50,31 45,26" fill="#fde047" class="nht-float"/>
          <!-- Monogram -->
          <text x="50" y="61" text-anchor="middle" fill="#ffffff" font-size="30" font-weight="800" font-family="Chakra Petch, sans-serif" letter-spacing="1">${esc(ini)}</text>
          <!-- Tiny sparks -->
          <circle cx="24" cy="77" r="2.2" fill="#fde047" class="nht-spark-1"/>
          <circle cx="79" cy="20" r="2" fill="#fb923c" class="nht-spark-2"/>
        </svg>
      `
    },
    {
      id: "cyber-reticle",
      name: "🎯 Tâm Ngắm Booyah",
      tag: "Phong cách Bắn Súng",
      desc: "Hai vòng tâm ngắm HUD xoay ngược chiều liên tục, lõi lục giác đỏ cam cực ngầu.",
      svg: (ini, uid) => `
        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="cr-core-${uid}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#0f172a"/>
              <stop offset="100%" stop-color="#1e1b4b"/>
            </linearGradient>
            <linearGradient id="cr-neon-${uid}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#fb923c"/>
              <stop offset="100%" stop-color="#ef4444"/>
            </linearGradient>
          </defs>
          <!-- Outer radar ring CW -->
          <g class="nht-spin-cw">
            <circle cx="50" cy="50" r="45" fill="none" stroke="#f97316" stroke-width="2.2" stroke-dasharray="22 14"/>
            <line x1="50" y1="2" x2="50" y2="11" stroke="#fde047" stroke-width="2.5" stroke-linecap="round"/>
            <line x1="50" y1="89" x2="50" y2="98" stroke="#fde047" stroke-width="2.5" stroke-linecap="round"/>
            <line x1="2" y1="50" x2="11" y2="50" stroke="#fde047" stroke-width="2.5" stroke-linecap="round"/>
            <line x1="89" y1="50" x2="98" y2="50" stroke="#fde047" stroke-width="2.5" stroke-linecap="round"/>
          </g>
          <!-- Inner tactical ring CCW -->
          <circle cx="50" cy="50" r="37" fill="none" stroke="#38bdf8" stroke-width="1.6" stroke-dasharray="8 8" class="nht-spin-ccw" opacity="0.85"/>
          <!-- Dark core hexagon -->
          <polygon points="50,17 78,33 78,67 50,83 22,67 22,33" fill="url(#cr-core-${uid})" stroke="url(#cr-neon-${uid})" stroke-width="2.8" stroke-linejoin="round"/>
          <!-- Inner targeting brackets -->
          <path d="M33 38 L33 32 L39 32 M61 32 L67 32 L67 38 M67 62 L67 68 L61 68 M39 68 L33 68 L33 62" fill="none" stroke="#38bdf8" stroke-width="1.5" opacity="0.75"/>
          <!-- Monogram -->
          <text x="50" y="59" text-anchor="middle" fill="#ffffff" font-size="28" font-weight="800" font-family="Chakra Petch, sans-serif" letter-spacing="1.2">${esc(ini)}</text>
          <circle cx="50" cy="24" r="2.2" fill="#ef4444" class="nht-pulse"/>
        </svg>
      `
    },
    {
      id: "gold-crown",
      name: "👑 Vương Miện Siêu VIP",
      tag: "Sang trọng & Uy tín",
      desc: "Huy hiệu vàng hoàng gia, vương miện nổi nhẹ phía trên & các hạt sao lấp lánh.",
      svg: (ini, uid) => `
        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="gc-gold-${uid}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#fef08a"/>
              <stop offset="45%" stop-color="#f59e0b"/>
              <stop offset="100%" stop-color="#b45309"/>
            </linearGradient>
            <radialGradient id="gc-bg-${uid}" cx="50%" cy="35%" r="65%">
              <stop offset="0%" stop-color="#292524"/>
              <stop offset="100%" stop-color="#0c0a09"/>
            </radialGradient>
            <clipPath id="gc-clip-${uid}">
              <circle cx="50" cy="54" r="36"/>
            </clipPath>
          </defs>
          <!-- Golden outer halo -->
          <circle cx="50" cy="54" r="41" fill="none" stroke="url(#gc-gold-${uid})" stroke-width="1.8" stroke-dasharray="14 8" class="nht-spin-cw" opacity="0.85"/>
          <!-- Medal body -->
          <circle cx="50" cy="54" r="36" fill="url(#gc-bg-${uid})" stroke="url(#gc-gold-${uid})" stroke-width="3.2"/>
          <circle cx="50" cy="54" r="30.5" fill="none" stroke="rgba(254,240,138,0.28)" stroke-width="1"/>
          <!-- Metallic sheen -->
          <g clip-path="url(#gc-clip-${uid})">
            <rect x="0" y="12" width="22" height="84" fill="rgba(254,240,138,0.25)" class="nht-sheen"/>
          </g>
          <!-- Floating Crown -->
          <g class="nht-float">
            <path d="M34 25 L38 11 L46 19 L50 8 L54 19 L62 11 L66 25 Z" fill="url(#gc-gold-${uid})" stroke="#fffbeb" stroke-width="1" stroke-linejoin="round"/>
          </g>
          <!-- Monogram -->
          <text x="50" y="64" text-anchor="middle" fill="url(#gc-gold-${uid})" font-size="30" font-weight="800" font-family="Chakra Petch, sans-serif" letter-spacing="1">${esc(ini)}</text>
          <!-- Sparkles -->
          <polygon points="16,32 18,36 22,38 18,40 16,44 14,40 10,38 14,36" fill="#fef08a" class="nht-spark-1"/>
          <polygon points="84,36 85.5,39 88.5,40.5 85.5,42 84,45 82.5,42 79.5,40.5 82.5,39" fill="#fde047" class="nht-spark-2"/>
          <circle cx="81" cy="74" r="2.2" fill="#f59e0b" class="nht-spark-3"/>
        </svg>
      `
    },
    {
      id: "neon-bolt",
      name: "⚡ Lôi Thần Cyber",
      tag: "Hiện đại & Nổi bật",
      desc: "Vòng năng lượng đa sắc tím-xanh-cam xoay nhanh, tia sét chớp sáng cực hút mắt.",
      svg: (ini, uid) => `
        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="nb-ring-${uid}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#38bdf8"/>
              <stop offset="50%" stop-color="#a855f7"/>
              <stop offset="100%" stop-color="#f97316"/>
            </linearGradient>
            <linearGradient id="nb-bg-${uid}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#1e1b4b"/>
              <stop offset="100%" stop-color="#090d16"/>
            </linearGradient>
          </defs>
          <!-- Fast neon plasma ring -->
          <circle cx="50" cy="50" r="45" fill="none" stroke="url(#nb-ring-${uid})" stroke-width="3.5" stroke-dasharray="48 16 14 16" stroke-linecap="round" class="nht-spin-cw-fast"/>
          <circle cx="50" cy="50" r="39" fill="url(#nb-bg-${uid})" stroke="rgba(255,255,255,0.14)" stroke-width="1.2"/>
          <!-- Lightning bolt backdrop -->
          <polygon points="56,16 34,53 48,53 43,84 67,46 52,46" fill="url(#nb-ring-${uid})" opacity="0.34" class="nht-bolt"/>
          <!-- Monogram -->
          <text x="50" y="60" text-anchor="middle" fill="#ffffff" font-size="30" font-weight="800" font-family="Chakra Petch, sans-serif" letter-spacing="1">${esc(ini)}</text>
          <!-- Top accent bar -->
          <rect x="38" y="24" width="24" height="3" rx="1.5" fill="#38bdf8" class="nht-pulse"/>
          <circle cx="20" cy="24" r="2.2" fill="#38bdf8" class="nht-spark-1"/>
          <circle cx="82" cy="76" r="2.2" fill="#f97316" class="nht-spark-2"/>
        </svg>
      `
    }
  ];

  function render(presetId, shopName, customImgUrl, sizePx) {
    injectStyles();
    const size = sizePx ? `width:${sizePx}px;height:${sizePx}px;` : "width:100%;height:100%;";
    const img = normalizeImg(customImgUrl);
    if (img) {
      return `
        <div class="nht-logo-box" style="${size}">
          <div class="nht-custom-avatar">
            <img src="${esc(img)}" alt="Logo" />
          </div>
        </div>
      `;
    }
    const preset = PRESETS.find(p => p.id === presetId) || PRESETS[0];
    const ini = getInitials(shopName);
    const uid = ++uidCounter;
    return `<div class="nht-logo-box" style="${size}">${preset.svg(ini, uid)}</div>`;
  }

  function applyFavicon(presetId, shopName) {
    try {
      const preset = PRESETS.find(p => p.id === presetId) || PRESETS[0];
      const ini = getInitials(shopName);
      const rawSvg = preset.svg(ini, "fav").replace(/\s+/g, " ").trim();
      const dataUrl = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(rawSvg);
      let link = document.querySelector("link[rel='icon']");
      if (!link) {
        link = document.createElement("link");
        link.rel = "icon";
        document.head.appendChild(link);
      }
      link.href = dataUrl;
    } catch (e) {}
  }

  window.SHOP_LOGOS = {
    PRESETS,
    injectStyles,
    render,
    applyFavicon,
    getInitials
  };
})();
