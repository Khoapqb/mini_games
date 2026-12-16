/**
 * BoCuaAnimals - 6 FULL-BODY multi-layer meme-cartoon animated SVGs
 * Inspired by assets/images/chicken.png:
 * - Bo: Tattooed body, smoking cigarette lazily & puffing smoke rings
 * - Cua: Fresh raw blue-teal crab smoking cigarette -> skin creeps to cooked red-orange -> panics & blows smoke
 * - Tom: Fresh raw blue-green shrimp smoking cigarette -> body creeps to cooked red-orange -> panics & blows smoke
 * - Ca: Dragon tattoo across chest, holding a silver 3-prong fork
 * - Ga: Exhausted chicken holding and drinking from a green XXX liquor bottle
 * - Nai: Pitiful bandaged head with throbbing red bumps, band-aid, tears & trembling arms
 */
(function initBoCuaAnimals(global) {
  "use strict";

  // Flip to true if you place custom bo.png..nai.png inside assets/images/bo-cua/
  const USE_CUSTOM_PNG = false;
  let svgUidCounter = 0;

  const LIST = [
    {
      key: "bo",
      name: "Bò",
      nickname: "Bò Xăm Phì Phèo",
      color: "#3B3236",
      bgTint: "#F5EEE6",
      pngPath: "../../assets/images/bo-cua/bo.png",
    },
    {
      key: "cua",
      name: "Cua",
      nickname: "Cua Xanh Hút Thuốc",
      color: "#2E8E9E",
      bgTint: "#E2F6F8",
      pngPath: "../../assets/images/bo-cua/cua.png",
    },
    {
      key: "tom",
      name: "Tôm",
      nickname: "Tôm Tươi Hút Thuốc",
      color: "#389994",
      bgTint: "#E3F7F5",
      pngPath: "../../assets/images/bo-cua/tom.png",
    },
    {
      key: "ca",
      name: "Cá",
      nickname: "Cá Xăm Rồng Cầm Nĩa",
      color: "#1F7A8C",
      bgTint: "#E3F6F8",
      pngPath: "../../assets/images/bo-cua/ca.png",
    },
    {
      key: "ga",
      name: "Gà",
      nickname: "Gà Say Phờ Phạc",
      color: "#A62626",
      bgTint: "#FFF1E6",
      pngPath: "../../assets/images/bo-cua/ga.png",
    },
    {
      key: "nai",
      name: "Nai",
      nickname: "Nai Thảm U Đầu",
      color: "#9A5B25",
      bgTint: "#FBF0E1",
      pngPath: "../../assets/images/bo-cua/nai.png",
    },
  ];

  const BY_KEY = {};
  LIST.forEach(function mapItem(item) {
    BY_KEY[item.key] = item;
  });

  const DIZZY_STARS_MARKUP =
    '<g class="dizzy-stars" aria-hidden="true">' +
      '<ellipse cx="80" cy="14" rx="34" ry="7" fill="none" stroke="#FFD15C" stroke-width="2.5" stroke-dasharray="6 5" />' +
      '<path d="M46 10 L48.5 15 L54 16 L49.5 19 L50.5 24 L46 21 L41.5 24 L42.5 19 L38 16 L43.5 15 Z" fill="#FFD15C" stroke="#2A2022" stroke-width="1.8"/>' +
      '<path d="M114 7 L116 11.5 L121 12.5 L117 15.5 L118 20 L114 17.5 L110 20 L111 15.5 L107 12.5 L112 11.5 Z" fill="#FFE699" stroke="#2A2022" stroke-width="1.8"/>' +
      '<circle cx="80" cy="7" r="3" fill="#FF9EB5" stroke="#2A2022" stroke-width="1.5"/>' +
    "</g>";

  const SVG_MAP = {
    // 1. BO (FULL BODY) - Tattooed chest & arms, gold chain, holding cigarette puffing smoke rings lazily
    bo: function buildBoSVG(includeDizzy) {
      return (
        '<svg viewBox="0 0 160 160" class="animal-svg animal-svg--bo" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
          (includeDizzy ? DIZZY_STARS_MARKUP : "") +
          '<g class="animal-whole">' +
            // Swishing cow tail with hairy tuft
            '<g class="bo-tail">' +
              '<path d="M104 112 C122 114 132 104 134 90" stroke="#2A2022" stroke-width="4" stroke-linecap="round"/>' +
              '<path d="M134 90 C128 82 138 74 142 84 C144 90 138 96 134 90 Z" fill="#3B3236" stroke="#2A2022" stroke-width="3" stroke-linejoin="round"/>' +
            "</g>" +
            // Left & right legs with dark hooves
            '<g class="bo-leg-l">' +
              '<path d="M62 122 L56 144" stroke="#2A2022" stroke-width="11" stroke-linecap="round"/>' +
              '<path d="M62 122 L56 140" stroke="#FFFDF8" stroke-width="5.5" stroke-linecap="round"/>' +
              '<rect x="48" y="140" width="16" height="9" rx="4" fill="#3B3236" stroke="#2A2022" stroke-width="3"/>' +
            "</g>" +
            '<g class="bo-leg-r">' +
              '<path d="M98 122 L104 144" stroke="#2A2022" stroke-width="11" stroke-linecap="round"/>' +
              '<path d="M98 122 L104 140" stroke="#FFFDF8" stroke-width="5.5" stroke-linecap="round"/>' +
              '<rect x="96" y="140" width="16" height="9" rx="4" fill="#3B3236" stroke="#2A2022" stroke-width="3"/>' +
            "</g>" +
            // Right arm resting coolly on hip with tribal sleeve tattoo
            '<g class="bo-arm-r">' +
              '<path d="M106 96 C122 102 124 114 114 118" stroke="#2A2022" stroke-width="11" stroke-linecap="round"/>' +
              '<path d="M106 96 C122 102 124 114 114 118" stroke="#FFFDF8" stroke-width="5.5" stroke-linecap="round"/>' +
              // Arm tattoo bands
              '<path d="M111 99 L115 103 M115 105 L120 108 M116 111 L120 113" stroke="#1E3A4C" stroke-width="2.2" stroke-linecap="round"/>' +
              '<circle cx="113" cy="118" r="5.5" fill="#3B3236" stroke="#2A2022" stroke-width="3"/>' +
            "</g>" +
            // Full cow torso with bold ink tattoos on chest & belly!
            '<ellipse cx="80" cy="108" rx="30" ry="24" fill="#FFFDF8" stroke="#2A2022" stroke-width="4"/>' +
            '<path d="M54 102 C62 98 66 108 59 116 C53 115 51 107 54 102 Z" fill="#3B3236"/>' +
            // Bold chest/belly tribal & dragon-wave tattoo ink (#1D3849)
            '<g class="bo-tattoos" stroke="#1D3849" stroke-linecap="round" stroke-linejoin="round">' +
              '<path d="M65 102 C71 96 76 105 80 101 C84 97 90 105 95 101" stroke-width="2.6"/>' +
              '<path d="M62 112 C68 107 75 117 80 112 C86 107 92 117 98 111" stroke-width="2.4"/>' +
              '<path d="M72 120 L80 115 L88 120 L80 126 Z" fill="#2A546B" stroke-width="2"/>' +
              '<path d="M64 121 C67 119 69 123 66 125 M96 121 C93 119 91 123 94 125" stroke-width="2"/>' +
            "</g>" +
            // Chunky gold chain over tattooed chest
            '<g class="bo-chain">' +
              '<path d="M58 88 Q80 102 102 88" stroke="#2A2022" stroke-width="7.5" stroke-linecap="round"/>' +
              '<path d="M58 88 Q80 102 102 88" stroke="#FFD15C" stroke-width="4" stroke-linecap="round" stroke-dasharray="5 3.5"/>' +
            "</g>" +
            // Floppy ears
            '<g class="bo-ear-l">' +
              '<path d="M50 48 C32 42 28 56 39 62 C45 64 50 58 52 53 Z" fill="#FFFDF8" stroke="#2A2022" stroke-width="3.8" stroke-linejoin="round"/>' +
              '<path d="M46 52 C38 51 36 57 42 59" stroke="#F5A3B2" stroke-width="3" stroke-linecap="round"/>' +
            "</g>" +
            '<g class="bo-ear-r">' +
              '<path d="M110 48 C128 42 132 56 121 62 C115 64 110 58 108 53 Z" fill="#FFFDF8" stroke="#2A2022" stroke-width="3.8" stroke-linejoin="round"/>' +
              '<path d="M114 52 C122 51 124 57 118 59" stroke="#F5A3B2" stroke-width="3" stroke-linecap="round"/>' +
            "</g>" +
            // Curved horns
            '<path d="M58 37 C50 22 60 17 66 30" fill="#EAD7B7" stroke="#2A2022" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>' +
            '<path d="M102 37 C110 22 100 17 94 30" fill="#EAD7B7" stroke="#2A2022" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>' +
            // Head
            '<ellipse cx="80" cy="58" rx="31" ry="26" fill="#FFFDF8" stroke="#2A2022" stroke-width="4"/>' +
            '<path d="M84 33 C101 36 109 48 104 57 C94 55 85 47 84 33 Z" fill="#3B3236"/>' +
            // Half-lidded cool sleepless eyes
            '<g class="animal-eyes">' +
              '<circle cx="66" cy="52" r="13" fill="#FFFFFF" stroke="#2A2022" stroke-width="3.6"/>' +
              '<path d="M53 55 A13 13 0 0 0 79 55 Z" fill="#8A7492"/>' +
              '<path d="M53 47 L79 50" stroke="#2A2022" stroke-width="3.2" stroke-linecap="round"/>' +
              '<circle cx="94" cy="53" r="11.5" fill="#FFFFFF" stroke="#2A2022" stroke-width="3.6"/>' +
              '<path d="M83 56 A11.5 11.5 0 0 0 105 56 Z" fill="#8A7492"/>' +
              '<path d="M83 49 L105 46" stroke="#2A2022" stroke-width="3.2" stroke-linecap="round"/>' +
              '<g class="animal-pupils">' +
                '<circle cx="68" cy="52" r="2.6" fill="#2A2022"/>' +
                '<circle cx="95" cy="52" r="2.4" fill="#2A2022"/>' +
              "</g>" +
            "</g>" +
            // Pink muzzle puffing smoke!
            '<g class="bo-jaw">' +
              '<ellipse cx="80" cy="74" rx="21" ry="12.5" fill="#F6A5B5" stroke="#2A2022" stroke-width="3.8"/>' +
              '<ellipse cx="71" cy="71" rx="2.7" ry="3.5" fill="#2A2022"/>' +
              '<ellipse cx="89" cy="71" rx="2.7" ry="3.5" fill="#2A2022"/>' +
              '<path d="M72 80 Q80 83 88 79" stroke="#2A2022" stroke-width="3.2" stroke-linecap="round"/>' +
            "</g>" +
            // Left tattooed arm holding lit cigarette & lifting to puff lazily!
            '<g class="bo-cig-arm">' +
              '<path d="M54 96 C38 98 30 90 34 80" stroke="#2A2022" stroke-width="11" stroke-linecap="round"/>' +
              '<path d="M54 96 C38 98 30 90 34 80" stroke="#FFFDF8" stroke-width="5.5" stroke-linecap="round"/>' +
              // Tattoo sleeve on smoking arm
              '<path d="M46 95 L42 99 M38 92 L34 95 M34 86 L39 87" stroke="#1D3849" stroke-width="2.2" stroke-linecap="round"/>' +
              '<circle cx="35" cy="79" r="5.5" fill="#3B3236" stroke="#2A2022" stroke-width="3"/>' +
              // Lit cigarette held in hoof
              '<g class="cig-stick">' +
                '<rect x="13" y="75" width="22" height="6" rx="2" transform="rotate(-14 24 78)" fill="#FFFFFF" stroke="#2A2022" stroke-width="2.4"/>' +
                '<rect x="28" y="74" width="7" height="6" rx="1.5" transform="rotate(-14 31 77)" fill="#E89D4A" stroke="#2A2022" stroke-width="2"/>' +
                '<circle class="cig-ember" cx="13" cy="80" r="3.4" fill="#FF5722" stroke="#2A2022" stroke-width="1.8"/>' +
              "</g>" +
            "</g>" +
            // Lazy smoke puffs floating upward from mouth & cigarette
            '<g class="smoke-puffs bo-smoke" aria-hidden="true">' +
              '<circle cx="48" cy="68" r="6" fill="#E8ECEF" stroke="#2A2022" stroke-width="2.2" opacity="0.9"/>' +
              '<circle cx="38" cy="54" r="8.5" fill="#F2F5F7" stroke="#2A2022" stroke-width="2.2" opacity="0.85"/>' +
              '<circle cx="28" cy="38" r="10.5" fill="none" stroke="#DCE3E8" stroke-width="3.5"/>' +
              '<circle cx="28" cy="38" r="10.5" fill="none" stroke="#2A2022" stroke-width="1.6" stroke-dasharray="5 4"/>' +
            "</g>" +
          "</g>" +
        "</svg>"
      );
    },

    // 2. CUA (FULL BODY) - Raw fresh blue-teal crab smoking cigarette -> creeps to cooked red-orange -> panics & blows smoke!
    cua: function buildCuaSVG(includeDizzy, uid) {
      const clipId = "cua-cook-" + uid;
      return (
        '<svg viewBox="0 0 160 160" class="animal-svg animal-svg--cua" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
          "<defs>" +
            '<clipPath id="' + clipId + '">' +
              '<rect class="cook-fill-rect" x="0" y="0" width="160" height="160"/>' +
            "</clipPath>" +
          "</defs>" +
          (includeDizzy ? DIZZY_STARS_MARKUP : "") +
          '<g class="animal-whole">' +
            // All 6 jointed walking legs (raw fresh blue-teal tint)
            '<g class="cua-legs-l">' +
              '<path d="M46 102 L22 108 L14 122" stroke="#2A2022" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>' +
              '<path d="M48 110 L26 122 L22 138" stroke="#2A2022" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>' +
              '<path d="M56 118 L40 134 L38 148" stroke="#2A2022" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>' +
            "</g>" +
            '<g class="cua-legs-r">' +
              '<path d="M114 102 L138 108 L146 122" stroke="#2A2022" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>' +
              '<path d="M112 110 L134 122 L138 138" stroke="#2A2022" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>' +
              '<path d="M104 118 L120 134 L122 148" stroke="#2A2022" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>' +
            "</g>" +
            // Left raised claw arm (raw blue-teal + cooked red-orange clip layer)
            '<g class="cua-claw-l">' +
              '<path d="M46 86 C28 78 24 62 30 48" stroke="#2A2022" stroke-width="6" stroke-linecap="round"/>' +
              '<path d="M30 52 C14 46 14 24 29 22 C33 29 29 35 35 35 C39 27 48 27 48 40 C48 51 39 56 30 52 Z" fill="#46B8C6" stroke="#2A2022" stroke-width="4" stroke-linejoin="round"/>' +
              '<g clip-path="url(#' + clipId + ')">' +
                '<path d="M30 52 C14 46 14 24 29 22 C33 29 29 35 35 35 C39 27 48 27 48 40 C48 51 39 56 30 52 Z" fill="#EB5A3C" stroke="#2A2022" stroke-width="4" stroke-linejoin="round"/>' +
              "</g>" +
            "</g>" +
            // Eye stalks
            '<line x1="65" y1="70" x2="63" y2="56" stroke="#2A2022" stroke-width="5.5" stroke-linecap="round"/>' +
            '<line x1="95" y1="70" x2="97" y2="56" stroke="#2A2022" stroke-width="5.5" stroke-linecap="round"/>' +
            // Full crab shell + lower apron: RAW FRESH BLUE-TEAL BASE
            '<path d="M68 122 L92 122 L86 132 L74 132 Z" fill="#8FE0E6" stroke="#2A2022" stroke-width="3.5" stroke-linejoin="round"/>' +
            '<ellipse cx="80" cy="96" rx="42" ry="28" fill="#46B8C6" stroke="#2A2022" stroke-width="4"/>' +
            '<ellipse cx="80" cy="103" rx="28" ry="15" fill="#9EE8EE" opacity="0.62"/>' +
            // COOKED RED-ORANGE PROGRESSIVE LAYER (creeps over shell as crab puffs cigarette!)
            '<g clip-path="url(#' + clipId + ')">' +
              '<path d="M68 122 L92 122 L86 132 L74 132 Z" fill="#F79B72" stroke="#2A2022" stroke-width="3.5" stroke-linejoin="round"/>' +
              '<ellipse cx="80" cy="96" rx="42" ry="28" fill="#EB5A3C" stroke="#2A2022" stroke-width="4"/>' +
              '<ellipse cx="80" cy="103" rx="28" ry="15" fill="#F79B72" opacity="0.65"/>' +
            "</g>" +
            // Wide PANICKED bulging eyes (chicken.png horror expression!)
            '<g class="animal-eyes">' +
              '<circle cx="62" cy="50" r="15" fill="#FFFFFF" stroke="#2A2022" stroke-width="3.8"/>' +
              '<path d="M48 55 A15 15 0 0 0 76 55 Z" fill="#8A7492"/>' +
              '<circle cx="98" cy="51" r="14" fill="#FFFFFF" stroke="#2A2022" stroke-width="3.8"/>' +
              '<path d="M85 56 A14 14 0 0 0 111 56 Z" fill="#8A7492"/>' +
              '<g class="animal-pupils">' +
                '<circle cx="64" cy="48" r="2.4" fill="#2A2022"/>' +
                '<circle cx="96" cy="49" r="2.4" fill="#2A2022"/>' +
              "</g>" +
            "</g>" +
            // Panicked open O-mouth blowing smoke!
            '<ellipse cx="80" cy="100" rx="10" ry="8" fill="#5F090E" stroke="#2A2022" stroke-width="3.6"/>' +
            '<ellipse cx="80" cy="104" rx="5.5" ry="3" fill="#F6A5B5"/>' +
            // Right claw arm holding lit cigarette & bringing to mouth!
            '<g class="cua-cig-arm">' +
              '<path d="M114 86 C128 84 134 74 128 66" stroke="#2A2022" stroke-width="6" stroke-linecap="round"/>' +
              '<path d="M126 68 C138 64 144 48 130 44 C126 50 129 56 123 56 C119 49 112 50 113 61 C114 69 120 71 126 68 Z" fill="#46B8C6" stroke="#2A2022" stroke-width="3.8" stroke-linejoin="round"/>' +
              '<g clip-path="url(#' + clipId + ')">' +
                '<path d="M126 68 C138 64 144 48 130 44 C126 50 129 56 123 56 C119 49 112 50 113 61 C114 69 120 71 126 68 Z" fill="#EB5A3C" stroke="#2A2022" stroke-width="3.8" stroke-linejoin="round"/>' +
              "</g>" +
              // Lit cigarette pinched in claw
              '<g class="cig-stick">' +
                '<rect x="128" y="45" width="23" height="6" rx="2" transform="rotate(-22 138 48)" fill="#FFFFFF" stroke="#2A2022" stroke-width="2.4"/>' +
                '<rect x="127" y="49" width="7" height="6" rx="1.5" transform="rotate(-22 130 52)" fill="#E89D4A" stroke="#2A2022" stroke-width="2"/>' +
                '<circle class="cig-ember" cx="149" cy="43" r="3.6" fill="#FF5722" stroke="#2A2022" stroke-width="1.8"/>' +
              "</g>" +
            "</g>" +
            // Panicked sweat drop + big exhaled smoke clouds!
            '<path class="anim-drop" d="M36 62 C40 68 41 73 36 75 C31 73 32 68 36 62 Z" fill="#D4F0FF" stroke="#2A2022" stroke-width="2.4"/>' +
            '<g class="smoke-puffs panic-smoke" aria-hidden="true">' +
              '<circle cx="78" cy="88" r="6" fill="#EEF2F5" stroke="#2A2022" stroke-width="2.2"/>' +
              '<circle cx="72" cy="72" r="9.5" fill="#F5F7F9" stroke="#2A2022" stroke-width="2.2"/>' +
              '<circle cx="88" cy="64" r="11" fill="#FFFFFF" stroke="#2A2022" stroke-width="2.2"/>' +
              '<circle cx="80" cy="48" r="12.5" fill="#F0F4F7" stroke="#2A2022" stroke-width="2.2"/>' +
            "</g>" +
          "</g>" +
        "</svg>"
      );
    },

    // 3. TOM (FULL BODY) - Raw fresh blue-green shrimp smoking -> creeps to cooked red-orange -> panics & blows smoke!
    tom: function buildTomSVG(includeDizzy, uid) {
      const clipId = "tom-cook-" + uid;
      return (
        '<svg viewBox="0 0 160 160" class="animal-svg animal-svg--tom" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
          "<defs>" +
            '<clipPath id="' + clipId + '">' +
              '<rect class="cook-fill-rect" x="0" y="0" width="160" height="160"/>' +
            "</clipPath>" +
          "</defs>" +
          (includeDizzy ? DIZZY_STARS_MARKUP : "") +
          '<g class="animal-whole">' +
            // Long whipping antennae
            '<g class="tom-ant-l">' +
              '<path d="M62 44 C36 20 16 24 12 44" stroke="#2A2022" stroke-width="3.6" stroke-linecap="round"/>' +
            "</g>" +
            '<g class="tom-ant-r">' +
              '<path d="M72 40 C54 12 28 8 20 24" stroke="#2A2022" stroke-width="3.6" stroke-linecap="round"/>' +
            "</g>" +
            // Kicking swimmeret legs along belly
            '<g class="tom-legs">' +
              '<path d="M84 90 L70 100 L66 108" stroke="#2A2022" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>' +
              '<path d="M82 102 L68 112 L64 120" stroke="#2A2022" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>' +
              '<path d="M74 114 L60 124 L56 132" stroke="#2A2022" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>' +
            "</g>" +
            // Full fanned shrimp tail (raw blue-green base + cooked red-orange clip overlay)
            '<g class="tom-tail">' +
              '<path d="M58 118 C38 118 24 128 28 140 C42 140 54 134 62 126 Z" fill="#4EB8AE" stroke="#2A2022" stroke-width="4" stroke-linejoin="round"/>' +
              '<path d="M64 124 C52 138 54 148 68 148 C76 142 76 132 70 124 Z" fill="#7CD3CA" stroke="#2A2022" stroke-width="4" stroke-linejoin="round"/>' +
              '<g clip-path="url(#' + clipId + ')">' +
                '<path d="M58 118 C38 118 24 128 28 140 C42 140 54 134 62 126 Z" fill="#FF6E4A" stroke="#2A2022" stroke-width="4" stroke-linejoin="round"/>' +
                '<path d="M64 124 C52 138 54 148 68 148 C76 142 76 132 70 124 Z" fill="#FF8C69" stroke="#2A2022" stroke-width="4" stroke-linejoin="round"/>' +
              "</g>" +
            "</g>" +
            // Curvy segmented C-body: RAW FRESH BLUE-GREEN BASE
            '<path d="M52 60 C52 34 86 28 110 46 C132 64 130 106 102 124 C84 134 62 130 56 118 C72 114 90 104 92 86 C94 72 80 68 62 74 Z" fill="#4EB8AE" stroke="#2A2022" stroke-width="4" stroke-linejoin="round"/>' +
            '<path d="M100 50 C110 58 114 70 110 80 M112 76 C116 88 110 102 100 110 M94 108 C86 118 76 122 66 122" stroke="#A7EAE2" stroke-width="4" stroke-linecap="round"/>' +
            // COOKED RED-ORANGE PROGRESSIVE LAYER (creeps from head down to tail as shrimp smokes!)
            '<g clip-path="url(#' + clipId + ')">' +
              '<path d="M52 60 C52 34 86 28 110 46 C132 64 130 106 102 124 C84 134 62 130 56 118 C72 114 90 104 92 86 C94 72 80 68 62 74 Z" fill="#FF6E4A" stroke="#2A2022" stroke-width="4" stroke-linejoin="round"/>' +
              '<path d="M100 50 C110 58 114 70 110 80 M112 76 C116 88 110 102 100 110 M94 108 C86 118 76 122 66 122" stroke="#FFD15C" stroke-width="4.2" stroke-linecap="round"/>' +
            "</g>" +
            // Front shrimp arms holding lit cigarette!
            '<g class="tom-cig-arm">' +
              '<path d="M62 84 L42 92 L34 88 M42 92 L38 98" stroke="#2A2022" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>' +
              '<path d="M54 78 L34 82 L28 76" stroke="#2A2022" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' +
              // Lit cigarette held out in front claw
              '<g class="cig-stick">' +
                '<rect x="11" y="74" width="22" height="5.8" rx="2" transform="rotate(-12 22 77)" fill="#FFFFFF" stroke="#2A2022" stroke-width="2.4"/>' +
                '<rect x="26" y="72" width="7" height="5.8" rx="1.5" transform="rotate(-12 29 75)" fill="#E89D4A" stroke="#2A2022" stroke-width="2"/>' +
                '<circle class="cig-ember" cx="11" cy="79" r="3.4" fill="#FF5722" stroke="#2A2022" stroke-width="1.8"/>' +
              "</g>" +
            "</g>" +
            // Wide PANICKED googly eyes
            '<g class="animal-eyes">' +
              '<circle cx="58" cy="54" r="14.5" fill="#FFFFFF" stroke="#2A2022" stroke-width="3.8"/>' +
              '<path d="M44 58 A14.5 14.5 0 0 0 72 58 Z" fill="#8A7492"/>' +
              '<circle cx="85" cy="51" r="12.5" fill="#FFFFFF" stroke="#2A2022" stroke-width="3.8"/>' +
              '<path d="M73 55 A12.5 12.5 0 0 0 97 55 Z" fill="#8A7492"/>' +
              '<g class="animal-pupils">' +
                '<circle cx="56" cy="52" r="2.4" fill="#2A2022"/>' +
                '<circle cx="87" cy="50" r="2.3" fill="#2A2022"/>' +
              "</g>" +
            "</g>" +
            // Panicked gasping mouth exhaling smoke
            '<ellipse cx="66" cy="74" rx="8.5" ry="6.5" fill="#750D12" stroke="#2A2022" stroke-width="3.2"/>' +
            '<path d="M62 77 Q66 74 70 77" stroke="#F6A5B5" stroke-width="2.5" stroke-linecap="round"/>' +
            '<path class="anim-drop" d="M126 38 C130 44 131 49 126 51 C121 49 122 44 126 38 Z" fill="#D4F0FF" stroke="#2A2022" stroke-width="2.5"/>' +
            // Panicked exhaled smoke clouds!
            '<g class="smoke-puffs panic-smoke" aria-hidden="true">' +
              '<circle cx="52" cy="70" r="5.5" fill="#EEF2F5" stroke="#2A2022" stroke-width="2.2"/>' +
              '<circle cx="38" cy="60" r="8.5" fill="#F5F7F9" stroke="#2A2022" stroke-width="2.2"/>' +
              '<circle cx="24" cy="48" r="10.5" fill="#FFFFFF" stroke="#2A2022" stroke-width="2.2"/>' +
            "</g>" +
          "</g>" +
        "</svg>"
      );
    },

    // 4. CA (FULL BODY) - Dragon tattoo across chest, holding a silver 3-prong fork!
    ca: function buildCaSVG(includeDizzy) {
      return (
        '<svg viewBox="0 0 160 160" class="animal-svg animal-svg--ca" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
          (includeDizzy ? DIZZY_STARS_MARKUP : "") +
          '<g class="animal-whole">' +
            // Rising bubbles
            '<g class="ca-bubbles">' +
              '<circle cx="20" cy="58" r="5.5" fill="#D4F0FF" stroke="#2A2022" stroke-width="2.4"/>' +
              '<circle cx="15" cy="40" r="4" fill="#D4F0FF" stroke="#2A2022" stroke-width="2.2"/>' +
            "</g>" +
            // Far-side fin
            '<path class="ca-fin-back" d="M44 114 C36 128 48 134 56 122 Z" fill="#E67E22" stroke="#2A2022" stroke-width="3.6" stroke-linejoin="round"/>' +
            // Bottom pelvic fin
            '<path class="ca-fin-bottom" d="M78 120 C82 136 98 138 100 118 Z" fill="#FF9F43" stroke="#2A2022" stroke-width="3.8" stroke-linejoin="round"/>' +
            // Big flapping tail fin
            '<g class="ca-tail">' +
              '<path d="M114 88 L146 60 C150 78 148 104 140 122 L114 98 Z" fill="#FF9F43" stroke="#2A2022" stroke-width="4" stroke-linejoin="round"/>' +
              '<line x1="122" y1="90" x2="138" y2="80" stroke="#2A2022" stroke-width="2.8" stroke-linecap="round"/>' +
              '<line x1="122" y1="96" x2="136" y2="106" stroke="#2A2022" stroke-width="2.8" stroke-linecap="round"/>' +
            "</g>" +
            // Tall dorsal fin
            '<path d="M62 50 C72 28 100 30 106 54 Z" fill="#FF9F43" stroke="#2A2022" stroke-width="4" stroke-linejoin="round"/>' +
            '<line x1="80" y1="40" x2="82" y2="52" stroke="#2A2022" stroke-width="2.5" stroke-linecap="round"/>' +
            '<line x1="92" y1="42" x2="92" y2="53" stroke="#2A2022" stroke-width="2.5" stroke-linecap="round"/>' +
            // Full plump fish body
            '<path d="M30 88 C30 56 64 44 94 52 C116 58 124 78 120 94 C116 114 92 126 64 124 C42 122 30 106 30 88 Z" fill="#3DB2C1" stroke="#2A2022" stroke-width="4" stroke-linejoin="round"/>' +
            // Exposed light cream chest patch so the DRAGON TATTOO pops super clearly!
            '<path d="M40 90 C54 122 96 124 112 96 C100 84 68 82 40 90 Z" fill="#FFF3D6"/>' +
            // Coiled Dragon Tattoo across chest (crisp ink #163242 + fiery red crest & eye!)
            '<g class="ca-dragon-tattoo" stroke="#163242" stroke-linecap="round" stroke-linejoin="round">' +
              '<path d="M58 104 C66 90 78 102 86 91 C94 84 104 92 98 102 C92 110 78 111 72 116" stroke-width="3.4"/>' +
              // Dragon head + horns + fiery red eye & flame
              '<path d="M57 103 L49 99 L54 94 L62 98 Z" fill="#163242" stroke-width="2"/>' +
              '<path d="M52 95 L48 89 M56 94 L55 88" stroke-width="2"/>' +
              '<circle cx="55" cy="99" r="1.5" fill="#FF3D00" stroke="none"/>' +
              // Dorsal dragon spikes along tattooed spine
              '<path d="M67 94 L69 88 M77 96 L80 91 M90 87 L93 82 M100 95 L105 94 M84 108 L87 113" stroke="#D9262E" stroke-width="2.2"/>' +
            "</g>" +
            // Googly fierce-tired eyes
            '<g class="animal-eyes">' +
              '<circle cx="48" cy="70" r="14.5" fill="#FFFFFF" stroke="#2A2022" stroke-width="3.8"/>' +
              '<path d="M34 74 A14.5 14.5 0 0 0 62 74 Z" fill="#8A7492"/>' +
              '<path d="M35 64 L61 68" stroke="#2A2022" stroke-width="3" stroke-linecap="round"/>' +
              '<circle cx="74" cy="72" r="12.5" fill="#FFFFFF" stroke="#2A2022" stroke-width="3.8"/>' +
              '<path d="M62 76 A12.5 12.5 0 0 0 86 76 Z" fill="#8A7492"/>' +
              '<path d="M63 69 L86 65" stroke="#2A2022" stroke-width="3" stroke-linecap="round"/>' +
              '<g class="animal-pupils">' +
                '<circle cx="45" cy="69" r="2.7" fill="#2A2022"/>' +
                '<circle cx="76" cy="71" r="2.5" fill="#2A2022"/>' +
              "</g>" +
            "</g>" +
            // Tough fish lips
            '<ellipse cx="32" cy="92" rx="7" ry="8.5" fill="#FF7E6B" stroke="#2A2022" stroke-width="3.5"/>' +
            '<ellipse cx="32" cy="92" rx="3" ry="4.2" fill="#5F090E"/>' +
            // Front pectoral fin/arm HOLDING A SILVER 3-PRONG FORK!
            '<g class="ca-fork-arm">' +
              // Silver 3-prong fork
              '<g class="ca-fork">' +
                '<line x1="20" y1="64" x2="34" y2="112" stroke="#2A2022" stroke-width="7.5" stroke-linecap="round"/>' +
                '<line x1="20" y1="64" x2="34" y2="112" stroke="#D7E0E6" stroke-width="3.5" stroke-linecap="round"/>' +
                // Fork head + 3 sharp prongs
                '<path d="M10 46 L14 64 C16 70 28 67 27 60 L23 42" fill="#D7E0E6" stroke="#2A2022" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>' +
                '<line x1="16.5" y1="44" x2="20" y2="62" stroke="#2A2022" stroke-width="3.2" stroke-linecap="round"/>' +
                '<line x1="16.5" y1="44" x2="19.5" y2="60" stroke="#F4F8FA" stroke-width="1.2" stroke-linecap="round"/>' +
              "</g>" +
              // Fish pectoral fin gripping the fork handle
              '<path d="M54 98 C44 102 32 104 26 98 C22 94 26 86 35 88 C43 90 50 92 56 92 Z" fill="#FF9F43" stroke="#2A2022" stroke-width="3.6" stroke-linejoin="round"/>' +
            "</g>" +
          "</g>" +
        "</svg>"
      );
    },

    // 5. GA (FULL BODY + EXHAUSTED DRINKING LIQUOR BOTTLE - KEPT INTACT!)
    ga: function buildGaSVG(includeDizzy) {
      return (
        '<svg viewBox="0 0 160 160" class="animal-svg animal-svg--ga" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
          (includeDizzy ? DIZZY_STARS_MARKUP : "") +
          '<g class="animal-whole">' +
            '<g class="ga-tail">' +
              '<path d="M44 102 C24 92 20 106 32 112 C22 114 24 124 44 118 Z" fill="#ECE6DC" stroke="#2A2022" stroke-width="3.8" stroke-linejoin="round"/>' +
            "</g>" +
            '<g class="ga-leg-l">' +
              '<path d="M62 124 L56 144 M56 144 L45 148 M56 144 L56 151 M56 144 L66 148" stroke="#2A2022" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>' +
              '<path d="M62 124 L56 144 M56 144 L45 148 M56 144 L56 151 M56 144 L66 148" stroke="#F2A63B" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
            "</g>" +
            '<g class="ga-leg-r">' +
              '<path d="M86 124 L92 144 M92 144 L82 148 M92 144 L92 151 M92 144 L103 148" stroke="#2A2022" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>' +
              '<path d="M86 124 L92 144 M92 144 L82 148 M92 144 L92 151 M92 144 L103 148" stroke="#F2A63B" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
            "</g>" +
            '<g class="ga-wing-l">' +
              '<path d="M52 92 C34 100 32 122 44 128 C52 128 54 112 55 100 Z" fill="#EFEAE2" stroke="#2A2022" stroke-width="3.8" stroke-linejoin="round"/>' +
            "</g>" +
            '<path d="M56 64 C52 84 42 100 46 122 C50 130 98 130 100 120 C102 98 90 84 86 64 Z" fill="#FFFDF8" stroke="#2A2022" stroke-width="4" stroke-linejoin="round"/>' +
            '<path d="M64 102 L62 112 M72 105 L73 114 M80 100 L82 109" stroke="#2A2022" stroke-width="2.4" stroke-linecap="round" opacity="0.72"/>' +
            '<g class="ga-head">' +
              '<path class="ga-comb" d="M58 38 C48 22 60 14 66 26 C72 8 88 12 80 30 C94 20 99 32 82 42 Z" fill="#9E2A2B" stroke="#2A2022" stroke-width="3.8" stroke-linejoin="round"/>' +
              '<path d="M68 78 C63 89 70 98 76 91 C78 86 76 80 72 78 Z" fill="#9E2A2B" stroke="#2A2022" stroke-width="3.2" stroke-linejoin="round"/>' +
              '<g class="animal-eyes">' +
                '<circle cx="56" cy="52" r="16.5" fill="#FFFFFF" stroke="#2A2022" stroke-width="3.8"/>' +
                '<path d="M40 55 A16.5 16.5 0 0 0 72 55 Z" fill="#84708E"/>' +
                '<path d="M40 48 L72 52" stroke="#2A2022" stroke-width="3.2" stroke-linecap="round"/>' +
                '<line x1="40" y1="55" x2="72" y2="55" stroke="#2A2022" stroke-width="2.8"/>' +
                '<circle cx="87" cy="54" r="14.5" fill="#FFFFFF" stroke="#2A2022" stroke-width="3.8"/>' +
                '<path d="M73 57 A14.5 14.5 0 0 0 101 57 Z" fill="#84708E"/>' +
                '<path d="M73 52 L101 49" stroke="#2A2022" stroke-width="3.2" stroke-linecap="round"/>' +
                '<line x1="73" y1="57" x2="101" y2="57" stroke="#2A2022" stroke-width="2.8"/>' +
                '<g class="animal-pupils">' +
                  '<circle cx="62" cy="52" r="2.5" fill="#2A2022"/>' +
                  '<circle cx="89" cy="53" r="2.4" fill="#2A2022"/>' +
                "</g>" +
              "</g>" +
              '<ellipse cx="45" cy="65" rx="6" ry="3.5" fill="#F2798F" opacity="0.72"/>' +
              '<ellipse cx="95" cy="67" rx="5.5" ry="3.2" fill="#F2798F" opacity="0.72"/>' +
              '<path d="M53 56 L51 73 C51 77 57 77 57 73 L57 56 Z" fill="#FFFFFF" stroke="#2A2022" stroke-width="2.6" stroke-linejoin="round"/>' +
              '<path d="M68 60 C77 56 91 61 95 72 C85 69 76 72 68 77 Z" fill="#F2B84B" stroke="#2A2022" stroke-width="3.6" stroke-linejoin="round"/>' +
              '<path d="M74 74 C80 78 88 78 92 73" stroke="#2A2022" stroke-width="3" stroke-linecap="round"/>' +
              '<path class="anim-drop" d="M84 78 C87 85 88 91 84 93 C80 91 81 85 84 78 Z" fill="#FFFFFF" stroke="#2A2022" stroke-width="2.4"/>' +
            "</g>" +
            '<g class="ga-drink-arm">' +
              '<g class="ga-bottle">' +
                '<path d="M116 74 L110 61 L117 57 L123 70 Z" fill="#3B8C52" stroke="#2A2022" stroke-width="3.2" stroke-linejoin="round"/>' +
                '<rect x="108" y="55" width="9" height="4.5" rx="2" transform="rotate(-28 112 57)" fill="#C97A40" stroke="#2A2022" stroke-width="2.4"/>' +
                '<path d="M114 75 C116 80 123 94 125 100 C128 107 134 110 142 106 C149 102 151 96 148 89 C145 83 139 71 135 66 C131 62 123 64 118 68 C115 70 113 72 114 75 Z" fill="#2E7D47" stroke="#2A2022" stroke-width="3.6" stroke-linejoin="round"/>' +
                '<polygon points="120,82 139,73 146,87 127,96" fill="#FFF3D1" stroke="#2A2022" stroke-width="2.4"/>' +
                '<text x="133" y="88" text-anchor="middle" fill="#9E1418" font-size="8.5" font-weight="900" font-family="sans-serif" transform="rotate(-25 133 88)">XXX</text>' +
                '<path d="M141 75 L146 86" stroke="#A6E3B7" stroke-width="2.6" stroke-linecap="round" opacity="0.8"/>' +
                '<circle class="ga-sip-drop" cx="107" cy="58" r="3.2" fill="#BCE8C9" stroke="#2A2022" stroke-width="1.8"/>' +
              "</g>" +
              '<path d="M92 92 C104 92 118 90 126 92 C131 94 130 103 122 104 C112 105 100 102 90 99 Z" fill="#FFFDF8" stroke="#2A2022" stroke-width="3.8" stroke-linejoin="round"/>' +
              '<path d="M117 94 L125 94 M116 99 L124 99" stroke="#2A2022" stroke-width="2.4" stroke-linecap="round"/>' +
            "</g>" +
          "</g>" +
        "</svg>"
      );
    },

    // 6. NAI (FULL BODY - PITIFUL BANDAGED HEAD WITH THROBBING RED BUMPS, BAND-AID & TEARS!)
    nai: function buildNaiSVG(includeDizzy) {
      return (
        '<svg viewBox="0 0 160 160" class="animal-svg animal-svg--nai" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
          (includeDizzy ? DIZZY_STARS_MARKUP : "") +
          '<g class="animal-whole">' +
            // Drooping sad white-tipped deer tail
            '<g class="nai-tail">' +
              '<path d="M102 114 C116 116 124 122 120 128 C112 128 106 122 100 118 Z" fill="#FFF6E5" stroke="#2A2022" stroke-width="3.6" stroke-linejoin="round"/>' +
            "</g>" +
            // Trembling hind legs with hooves
            '<g class="nai-leg-l">' +
              '<path d="M66 122 L62 144" stroke="#2A2022" stroke-width="9" stroke-linecap="round"/>' +
              '<path d="M66 122 L62 140" stroke="#C98A4B" stroke-width="4.2" stroke-linecap="round"/>' +
              '<rect x="54" y="140" width="14" height="8.5" rx="4" fill="#3B2B23" stroke="#2A2022" stroke-width="2.8"/>' +
            "</g>" +
            '<g class="nai-leg-r">' +
              '<path d="M94 122 L98 144" stroke="#2A2022" stroke-width="9" stroke-linecap="round"/>' +
              '<path d="M94 122 L98 140" stroke="#C98A4B" stroke-width="4.2" stroke-linecap="round"/>' +
              '<rect x="92" y="140" width="14" height="8.5" rx="4" fill="#3B2B23" stroke="#2A2022" stroke-width="2.8"/>' +
            "</g>" +
            // Full spotted deer body (slouched pitifully)
            '<ellipse cx="80" cy="110" rx="25" ry="21" fill="#C98A4B" stroke="#2A2022" stroke-width="4"/>' +
            '<ellipse cx="80" cy="114" rx="13" ry="12" fill="#F9E3C6"/>' +
            '<circle cx="64" cy="106" r="3" fill="#FFF3D6"/>' +
            '<circle cx="96" cy="110" r="3.2" fill="#FFF3D6"/>' +
            // Pitiful drooping ears
            '<g class="nai-ear-l">' +
              '<path d="M48 64 C28 66 22 80 34 84 C42 84 48 76 50 70 Z" fill="#C98A4B" stroke="#2A2022" stroke-width="3.8" stroke-linejoin="round"/>' +
            "</g>" +
            '<g class="nai-ear-r">' +
              '<path d="M112 64 C132 66 138 80 126 84 C118 84 112 76 110 70 Z" fill="#C98A4B" stroke="#2A2022" stroke-width="3.8" stroke-linejoin="round"/>' +
            "</g>" +
            // Crooked/broken tiny antlers poking around bandages
            '<g class="nai-antlers">' +
              '<path d="M58 42 L48 22 M52 32 L42 32" stroke="#6E4423" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>' +
              '<path d="M104 44 L114 26 L122 34" stroke="#6E4423" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>' +
            "</g>" +
            // THROBBING RED HEAD BUMPS (cục u to sưng đỏ!) poking out of the head!
            '<g class="nai-bumps">' +
              // Big central-left bump
              '<path d="M62 42 C58 24 80 20 82 40 Z" fill="#E86252" stroke="#2A2022" stroke-width="3.8" stroke-linejoin="round"/>' +
              '<path d="M66 32 C68 28 73 28 75 31" stroke="#FFC2B8" stroke-width="2.4" stroke-linecap="round"/>' +
              // Secondary right bump
              '<path d="M84 42 C86 27 104 28 100 44 Z" fill="#F07566" stroke="#2A2022" stroke-width="3.6" stroke-linejoin="round"/>' +
              // Tiny third side bump
              '<circle cx="54" cy="46" r="6.5" fill="#E86252" stroke="#2A2022" stroke-width="3.2"/>' +
              // Pain throb lines pulsing above bumps!
              '<path class="nai-pain-lines" d="M66 16 L64 10 M74 15 L77 9 M95 21 L99 15" stroke="#FF5252" stroke-width="2.8" stroke-linecap="round"/>' +
            "</g>" +
            // Deer head
            '<ellipse cx="80" cy="68" rx="29" ry="26" fill="#D49557" stroke="#2A2022" stroke-width="4"/>' +
            // WHITE HEAD BANDAGES wrapped tightly around forehead & crown
            '<g class="nai-bandage">' +
              '<path d="M51 54 Q80 42 109 54 L109 64 Q80 52 51 64 Z" fill="#FFFFFF" stroke="#2A2022" stroke-width="3.4" stroke-linejoin="round"/>' +
              '<path d="M56 49 Q80 39 104 49 L106 56 Q80 46 54 56 Z" fill="#F2F4F7" stroke="#2A2022" stroke-width="3" stroke-linejoin="round"/>' +
              // Bandage wrap fold lines & knotted tail
              '<line x1="66" y1="47" x2="72" y2="57" stroke="#B8C2CC" stroke-width="2.4" stroke-linecap="round"/>' +
              '<line x1="88" y1="46" x2="82" y2="56" stroke="#B8C2CC" stroke-width="2.4" stroke-linecap="round"/>' +
              '<path d="M108 55 L120 49 L118 59 L108 61 Z" fill="#FFFFFF" stroke="#2A2022" stroke-width="2.8" stroke-linejoin="round"/>' +
            "</g>" +
            // Pitiful tearful eyes with heavy purple bags (chicken.png vibe)
            '<g class="animal-eyes">' +
              '<circle cx="66" cy="67" r="12.5" fill="#FFFFFF" stroke="#2A2022" stroke-width="3.6"/>' +
              '<path d="M54 71 A12.5 12.5 0 0 0 78 71 Z" fill="#8A7492"/>' +
              '<path d="M54 62 L78 58" stroke="#2A2022" stroke-width="3" stroke-linecap="round"/>' +
              '<circle cx="94" cy="67" r="12" fill="#FFFFFF" stroke="#2A2022" stroke-width="3.6"/>' +
              '<path d="M82 71 A12 12 0 0 0 106 71 Z" fill="#8A7492"/>' +
              '<path d="M82 58 L106 62" stroke="#2A2022" stroke-width="3" stroke-linecap="round"/>' +
              '<g class="animal-pupils">' +
                '<circle cx="68" cy="67" r="2.4" fill="#2A2022"/>' +
                '<circle cx="92" cy="67" r="2.4" fill="#2A2022"/>' +
              "</g>" +
            "</g>" +
            // Streaming tears from BOTH eyes!
            '<path class="nai-tears" d="M60 72 L58 86 C58 89 63 89 63 86 L63 72 Z M97 72 L97 86 C97 89 102 89 102 86 L100 72 Z" fill="#D4F0FF" stroke="#2A2022" stroke-width="2.4" stroke-linejoin="round"/>' +
            // Band-aid (Urgo) stuck on right cheek
            '<rect x="92" y="77" width="14" height="6.5" rx="3" transform="rotate(-18 99 80)" fill="#F7CFA0" stroke="#2A2022" stroke-width="2.2"/>' +
            '<circle cx="99" cy="80" r="1.2" fill="#C48F58"/>' +
            // Trembling sad quivering snout
            '<ellipse cx="80" cy="83" rx="13.5" ry="9.5" fill="#F9E3C6" stroke="#2A2022" stroke-width="3.4"/>' +
            '<ellipse cx="80" cy="79" rx="4.5" ry="3.4" fill="#2A2022"/>' +
            '<path d="M72 88 Q80 82 88 88" stroke="#2A2022" stroke-width="3" stroke-linecap="round"/>' +
            // Left arm clutching hurting bruised head, right arm trembling pitifully!
            '<g class="nai-arm-l">' +
              '<path d="M58 100 C40 94 36 74 48 56" stroke="#2A2022" stroke-width="9" stroke-linecap="round"/>' +
              '<path d="M58 100 C40 94 36 74 48 56" stroke="#C98A4B" stroke-width="4.2" stroke-linecap="round"/>' +
              '<circle cx="49" cy="54" r="5" fill="#3B2B23" stroke="#2A2022" stroke-width="2.8"/>' +
            "</g>" +
            '<g class="nai-arm-r">' +
              '<path d="M102 102 C114 108 114 120 104 122" stroke="#2A2022" stroke-width="9" stroke-linecap="round"/>' +
              '<path d="M102 102 C114 108 114 120 104 122" stroke="#C98A4B" stroke-width="4.2" stroke-linecap="round"/>' +
              '<circle cx="103" cy="122" r="5" fill="#3B2B23" stroke="#2A2022" stroke-width="2.8"/>' +
            "</g>" +
          "</g>" +
        "</svg>"
      );
    },
  };

  function createAnimalElement(key, options) {
    const opts = options || {};
    const spec = BY_KEY[key] || LIST[0];
    const mode = opts.mode || "stage"; // "stage" | "mini"
    const wrap = document.createElement("div");
    wrap.className = "animal-art animal-art--" + spec.key + (mode === "mini" ? " animal-art--mini" : "");

    svgUidCounter += 1;
    const uid = "a" + svgUidCounter;
    const builder = SVG_MAP[spec.key] || SVG_MAP.bo;
    const svgHTML = builder(mode === "stage", uid);

    if (USE_CUSTOM_PNG && spec.pngPath) {
      const img = document.createElement("img");
      img.src = spec.pngPath;
      img.alt = spec.name;
      img.className = "animal-custom-img";
      img.addEventListener("error", function fallbackToSVG() {
        wrap.innerHTML = svgHTML;
      });
      wrap.appendChild(img);
    } else {
      wrap.innerHTML = svgHTML;
    }

    return wrap;
  }

  global.BoCuaAnimals = {
    LIST: LIST,
    BY_KEY: BY_KEY,
    createAnimalElement: createAnimalElement,
  };
})(window);
