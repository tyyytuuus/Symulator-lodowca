// Dane merytoryczne (na podstawie Glacjopedii dr. J. Małeckiego oraz podręcznika prof. J. Jani)

const STAGES = [
  {
    tag: "ETAP 01 / AKUMULACJA ŚNIEGU",
    title: "Gromadzenie świeżego śniegu w cyrku",
    densityNum: 120,
    desc: "Powyżej granicy wieloletniego śniegu w górskim zagłębieniu (cyrku) gromadzi się śnieg z opadów atmosferycznych, przewiewania przez wiatr oraz lawin. Niska temperatura lata sprawia, że opad przewyższa topnienie."
  },
  {
    tag: "ETAP 02 / POWSTANIE FIRNU",
    title: "Przetrwanie lata i przeobrażenie w firn",
    densityNum: 580,
    desc: "Śnieg, który przetrwał przynajmniej jeden sezon letni, staje się firnem (400–830 kg/m³). Pod naciskiem kolejnych warstw kryształki przekształcają się w złączone ziarna, a przestrzenie powietrzne zwężają się w kanaliki."
  },
  {
    tag: "ETAP 03 / METAMORFOZA W LÓD",
    title: "Zamknięcie porów – lód lodowcowy",
    densityNum: 860,
    desc: "Po przekroczeniu gęstości ok. 830 kg/m³ kanaliki powietrzne ulegają całkowitemu zamknięciu, więżąc powietrze w odizolowanych pęcherzykach. Powstaje masywny, błękitny lód lodowcowy o dużych kryształach."
  },
  {
    tag: "ETAP 04 / GRUBOŚĆ KRYTYCZNA I RUCH",
    title: "Przekroczenie grubości krytycznej i start ruchu",
    densityNum: 890,
    desc: "Lód lodowcowy jest materiałem lepkoplastycznym. Po osiągnięciu kilkudziesięciu metrów miąższości naprężenia przekraczają granicę wytrzymałości i cała masa zaczyna pełzać w dół pod własnym ciężarem."
  },
  {
    tag: "ETAP 05 / DOJRZAŁY LODOWIEC DOLINNY",
    title: "Wypływ jęzora i obieg masy w dolinie",
    densityNum: 905,
    desc: "Lód przekracza rygiel skalny cyrku i spływa dnem doliny jako jęzor lodowcowy. Górna część gromadzi masę w strefie akumulacji, natomiast w dolnej strefie ablacji dominuje ubytek masy przez topnienie."
  }
];

const ELEMENTS = {
  cyrk: {
    label: "Cyrk",
    tag: "ELEMENT MORFOLOGICZNY 01/07",
    title: "Cyrk lodowcowy (kar / kocioł)",
    desc: "Półkoliste zagłębienie w stoku górskim otoczone z trzech stron stromymi ścianami i zamknięte od dołu ryglem skalnym. Miejsce wieloletniej akumulacji śniegu, firnu i narodzin lodowca."
  },
  akumulacja: {
    label: "Strefa akumulacji",
    tag: "ELEMENT MORFOLOGICZNY 02/07",
    title: "Strefa akumulacji",
    desc: "Górna część lodowca położona powyżej linii równowagi, w której roczny przychód masy (opady śniegu, nawiewanie, lawiny) przewyższa ablację. Stale pokryta warstwą śniegu i firnu."
  },
  ela: {
    label: "Linia równowagi",
    isEla: true,
    tag: "ELEMENT MORFOLOGICZNY 03/07",
    title: "Linia równowagi (ELA)",
    desc: "Linia na powierzchni lodowca oddzielająca strefę akumulacji od strefy ablacji, wzdłuż której roczny bilans masy jest zerowy (akumulacja równoważy ablację)."
  },
  ablacja: {
    label: "Strefa ablacji",
    tag: "ELEMENT MORFOLOGICZNY 04/07",
    title: "Strefa ablacji",
    desc: "Dolna część lodowca położona poniżej linii równowagi, w której roczne straty masy (topnienie powierzchniowe, wewnętrzne, sublimacja) przewyższają zimową akumulację śniegu."
  },
  jezor: {
    label: "Jęzor",
    tag: "ELEMENT MORFOLOGICZNY 05/07",
    title: "Jęzor lodowcowy",
    desc: "Wydłużona masa lodu wypływająca ze strefy zasilania i spływająca grawitacyjnie dnem doliny górskiej. Ruch lodu odbywa się wskutek deformacji wewnętrznej oraz poślizgu po podłożu."
  },
  szczeliny: {
    label: "Szczeliny",
    tag: "ELEMENT MORFOLOGICZNY 06/07",
    title: "Szczeliny lodowcowe",
    desc: "Pęknięcia otwierające się w górnej, sztywnej warstwie lodowca (zwykle do głębokości 30–50 m) wskutek naprężeń rozciągających na progach skalnych podłoża oraz tarcia o zbocza doliny."
  },
  czolo: {
    label: "Czoło",
    tag: "ELEMENT MORFOLOGICZNY 07/07",
    title: "Czoło lodowca",
    desc: "Najniżej położone zakończenie jęzora lodowcowego. W zależności od wieloletniego bilansu masy wykazuje awans (przesuwanie w dół), stan równowagi lub recesję aż do zaniku."
  }
};

const state = {
  playing: true,
  mass: 0.05,            // 0.0 = całkowity brak lodu, 1.0 = maksymalnie rozwinięty lodowiec dolinny
  hasFormedIce: false,   // czy w obecnym cyklu śnieg przeobraził się już w lód lodowcowy
  hasMoraine: false,     // czy jęzor usypał już morenę czołową w dolinie
  maxMoraineU: 0.35,
  snowInput: 72,         // Akumulacja (0..100)
  summerTemp: 38,        // Ablacja (0..100)
  showLabels: true,
  showVectors: true,
  panelOpen: true,
  dockReservePx: 155,
  selectedElement: null,
  activeStageIdx: 0,
  narrativeKey: "",
  width: window.innerWidth,
  height: window.innerHeight,
  time: 0
};

const canvas = document.getElementById("glacier-canvas");
const ctx = canvas.getContext("2d");
const labelsLayer = document.getElementById("labels-layer");
const bottomDock = document.getElementById("bottom-dock");

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  state.width = window.innerWidth;
  state.height = window.innerHeight;
  canvas.width = Math.floor(state.width * dpr);
  canvas.height = Math.floor(state.height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

// Dopasowanie kadru tak, aby góra i dolina ZAWSZE znajdowały się pomiędzy górnym paskiem a dolnym dokiem
function getViewportTransform() {
  const W = state.width;
  const H = state.height;
  const x0 = Math.max(36, W * 0.08);
  const spanW = Math.max(320, W - x0 - Math.max(32, W * 0.06));
  const topY = 68;
  const bottomLimit = H - state.dockReservePx - 22;
  const spanH = Math.max(200, (bottomLimit - topY) / 0.9);
  return { W, H, x0, spanW, topY, spanH };
}

// Profil podłoża skalnego dla znormalizowanego u (-0.2 .. 1.08)
function bedrockNorm(u) {
  if (u < 0.0) {
    return 0.04 - u * 0.22;
  }
  if (u < 0.11) {
    const t = u / 0.11;
    return 0.04 + Math.pow(t, 0.84) * 0.37;
  }
  if (u < 0.31) {
    const t = (u - 0.11) / 0.20;
    const bowl = Math.sin(t * Math.PI) * 0.048;
    return 0.41 + t * 0.014 + bowl;
  }
  if (u < 0.44) {
    const t = (u - 0.31) / 0.13;
    return 0.424 + (1 - Math.cos(t * Math.PI)) * 0.5 * 0.19;
  }
  const t = (u - 0.44) / 0.56;
  return 0.614 + t * 0.27;
}

// Bilans masy bezpośrednio z różnicy: Akumulacja minus Ablacja
function getClimateMetrics() {
  const diff = state.snowInput - state.summerTemp;
  const netBalance = diff / 35; // > 0 gdy akumulacja > ablacji, < 0 gdy ablacja > akumulacji
  const elaNormY = 0.46 + netBalance * 0.17;
  const elaMeters = Math.round(2880 - netBalance * 360);
  return { diff, netBalance, elaNormY, elaMeters };
}

function getGlacierModel() {
  const vt = getViewportTransform();
  const { diff, netBalance, elaNormY, elaMeters } = getClimateMetrics();
  const m = state.mass;

  function bedY(u) {
    return vt.topY + bedrockNorm(u) * vt.spanH;
  }

  function screenX(u) {
    return vt.x0 + u * vt.spanW;
  }

  // Gdy lodowiec stopniał niemal do zera – kurczy się również od góry w dnie kotła
  const startU = m < 0.18 ? 0.032 + (0.18 - m) * 0.42 : 0.032;
  let snoutU;
  if (m <= 0.002) {
    snoutU = startU;
  } else if (m < 0.62) {
    // Masa ograniczona do misy cyrku (kurczy się ku środkowi kotła przy zaniku)
    snoutU = 0.21 + (m / 0.62) * 0.105;
  } else {
    // Faza jęzora dolinnego (u od 0.315 do 0.90)
    const flowPhase = (m - 0.62) / 0.38;
    snoutU = 0.315 + flowPhase * 0.585;
  }

  function iceTopNorm(u) {
    if (m <= 0.002 || u < startU || u > snoutU || snoutU <= startU + 0.005) {
      return bedrockNorm(u);
    }
    const bed = bedrockNorm(u);
    if (m < 0.62) {
      const fill = m / 0.62;
      const rel = (u - startU) / (snoutU - startU);
      const arch = Math.sin(Math.pow(rel, 0.78) * Math.PI);
      return bed - fill * 0.142 * arch;
    }
    const flowPhase = (m - 0.62) / 0.38;
    const rel = (u - startU) / Math.max(0.01, snoutU - startU);
    const cirqueThick = u < 0.34 ? Math.sin(((u - startU) / 0.308) * Math.PI) * 0.055 : 0;
    const tongueThick = Math.pow(1 - Math.pow(rel, 1.52), 0.58) * (0.11 + flowPhase * 0.06);
    const headTaper = rel < 0.08 ? rel / 0.08 : 1;
    return bed - Math.max(0, (tongueThick + cirqueThick) * headTaper);
  }

  function iceY(u) {
    return vt.topY + iceTopNorm(u) * vt.spanH;
  }

  // Przecięcie powierzchni lodowca z wysokością linii równowagi (ELA)
  let elaU = startU;
  let elaOnGlacier = false;
  if (m > 0.02) {
    for (let u = startU + 0.008; u <= snoutU - 0.008; u += 0.006) {
      if (iceTopNorm(u) >= elaNormY) {
        elaU = u;
        elaOnGlacier = true;
        break;
      }
      elaU = snoutU;
    }
    if (iceTopNorm(startU + 0.01) > elaNormY) {
      // Cały lodowiec znalazł się poniżej wywindowanej linii równowagi (100% w strefie ablacji!)
      elaU = startU;
      elaOnGlacier = false;
    }
  }

  let maxNormThick = 0;
  if (m > 0.002) {
    for (let u = startU; u <= snoutU; u += 0.012) {
      maxNormThick = Math.max(maxNormThick, bedrockNorm(u) - iceTopNorm(u));
    }
  }
  const thicknessMeters = m <= 0.002 ? 0 : Math.round(maxNormThick * 640);

  return {
    vt,
    diff,
    netBalance,
    startU,
    snoutU,
    elaU,
    elaOnGlacier,
    elaScreenY: vt.topY + elaNormY * vt.spanH,
    elaMeters,
    thicknessMeters,
    bedY,
    iceY,
    screenX
  };
}

const snowflakes = Array.from({ length: 105 }, () => ({
  rx: Math.random(),
  ry: Math.random(),
  r: 1.1 + Math.random() * 1.8,
  vy: 0.0012 + Math.random() * 0.002,
  vx: -0.0003 + Math.random() * 0.0006
}));

const flowTracers = Array.from({ length: 28 }, (_, i) => ({
  rel: (i / 28) % 1,
  depth: 0.24 + (i % 3) * 0.24
}));

const pinRefs = {};
function initElementsUI() {
  labelsLayer.innerHTML = "";
  const listWrap = document.getElementById("elements-buttons");
  listWrap.innerHTML = "";

  Object.entries(ELEMENTS).forEach(([key, item]) => {
    const pin = document.createElement("div");
    pin.className = "pin-label" + (item.isEla ? " ela-pin" : "");
    pin.innerHTML = `
      <div class="pin-tag">${item.label}</div>
      <div class="pin-stem"></div>
      <div class="pin-dot"></div>
    `;
    pin.addEventListener("click", () => selectElement(key));
    labelsLayer.appendChild(pin);
    pinRefs[key] = pin;

    const btn = document.createElement("button");
    btn.className = "elem-pill";
    btn.id = "elem-pill-" + key;
    btn.textContent = item.label;
    btn.addEventListener("click", () => selectElement(key));
    listWrap.appendChild(btn);
  });
}

function clearElementSelection() {
  state.selectedElement = null;
  Object.keys(ELEMENTS).forEach((k) => {
    pinRefs[k].classList.remove("selected");
    document.getElementById("elem-pill-" + k).classList.remove("active");
  });
}

function selectElement(key) {
  state.selectedElement = key;
  if (state.mass < 0.88 && ["ablacja", "jezor", "szczeliny", "czolo"].includes(key)) {
    state.mass = 0.92;
    state.hasFormedIce = true;
    state.playing = false;
    updatePlayBtn();
  }

  const info = ELEMENTS[key];
  document.getElementById("info-tag").textContent = info.tag;
  document.getElementById("info-title").textContent = info.title;
  document.getElementById("info-desc").textContent = info.desc;

  Object.keys(ELEMENTS).forEach((k) => {
    pinRefs[k].classList.toggle("selected", k === key);
    document.getElementById("elem-pill-" + k).classList.toggle("active", k === key);
  });
}

function stageIndexFromMass(m) {
  if (m < 0.20) return 0;
  if (m < 0.40) return 1;
  if (m < 0.60) return 2;
  if (m < 0.78) return 3;
  return 4;
}

function syncNarrativeAndStage(model) {
  const idx = stageIndexFromMass(state.mass);
  state.activeStageIdx = idx;

  document.querySelectorAll(".stage-pill").forEach((el, i) => {
    el.classList.toggle("active", state.mass > 0.003 && i === idx);
  });

  // Odczyt gęstości (podczas recesji starego lodowca zostaje wytopiony lód ~890 kg/m³, aż do 0 przy całkowitym zaniku)
  let densityVal = 0;
  if (state.mass > 0.003) {
    densityVal = state.hasFormedIce && idx < 2 ? 885 : STAGES[idx].densityNum;
  }
  document.getElementById("stat-density").innerHTML = `${densityVal} <span>kg/m³</span>`;

  if (state.selectedElement) return;

  let key;
  if (state.mass <= 0.003) {
    key = "vanished";
  } else if (model.diff < 0) {
    key = "retreating";
  } else {
    key = "stage-" + idx;
  }

  if (key === state.narrativeKey) return;
  state.narrativeKey = key;

  if (key === "vanished") {
    document.getElementById("info-tag").textContent = "BILANS UJEMNY / CAŁKOWITY ZANIK";
    document.getElementById("info-title").textContent = "Lodowiec uległ całkowitemu wytopieniu";
    document.getElementById("info-desc").textContent =
      "Długotrwała przewaga ablacji nad akumulacją doprowadziła do całkowitego zaniku masy lodowej. W rzeźbie pozostał pusty skalny cyrk, dolina U-kształtna oraz wał moreny czołowej.";
  } else if (key === "retreating") {
    document.getElementById("info-tag").textContent = "BILANS UJEMNY / RECESJA I ZANIK";
    document.getElementById("info-title").textContent = "Przewaga ablacji nad akumulacją – kurczenie się lodowca";
    document.getElementById("info-desc").textContent =
      "Ablacja przewyższa dostawę śniegu. Linia równowagi przesuwa się w górę, miąższość lodu spada, a czoło lodowca stopniowo wycofuje się w górę doliny aż do całkowitego wytopienia.";
  } else {
    const st = STAGES[idx];
    document.getElementById("info-tag").textContent = st.tag;
    document.getElementById("info-title").textContent = st.title;
    document.getElementById("info-desc").textContent = st.desc;
  }
}

function updatePins(m) {
  const hasIce = state.mass > 0.005;
  const hasTongue = state.mass >= 0.66;
  const jezorU = m.startU + (m.snoutU - m.startU) * 0.62;
  const ablU = Math.max(m.elaU + 0.07, (m.elaU + m.snoutU) * 0.54);

  const defs = {
    cyrk: { u: 0.14, y: (hasIce ? m.iceY(0.14) : m.bedY(0.14)) - 4, show: true },
    akumulacja: {
      u: Math.min(0.23, (m.startU + Math.max(m.startU + 0.06, m.elaU)) * 0.52),
      y: m.iceY(0.19) - 2,
      show: hasIce && m.elaU > m.startU + 0.05
    },
    ela: {
      u: Math.max(0.12, Math.min(m.snoutU - 0.02, m.elaU)),
      y: Math.min(m.iceY(m.elaU), m.elaScreenY) - 5,
      show: hasIce && m.elaOnGlacier
    },
    szczeliny: { u: 0.375, y: m.iceY(0.375) - 3, show: hasTongue && m.snoutU > 0.43 },
    jezor: { u: jezorU, y: m.iceY(jezorU) - 3, show: hasTongue && m.snoutU > 0.50 },
    ablacja: { u: ablU, y: m.iceY(ablU) - 2, show: hasIce && m.snoutU > m.elaU + 0.09 },
    czolo: { u: m.snoutU, y: m.bedY(m.snoutU) - 7, show: state.mass >= 0.25 }
  };

  Object.entries(defs).forEach(([key, d]) => {
    const el = pinRefs[key];
    if (!d.show || !state.showLabels) {
      el.style.display = "none";
      return;
    }
    el.style.display = "flex";
    el.style.left = `${m.screenX(d.u)}px`;
    el.style.top = `${d.y}px`;
  });
}

function drawAlpineBackground(W, H) {
  const sky = ctx.createLinearGradient(0, 0, 0, H * 0.76);
  sky.addColorStop(0, "#5981aa");
  sky.addColorStop(0.54, "#95b5d0");
  sky.addColorStop(1, "#d5e4ef");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  const ridges = [
    { x: 0.07, y: 0.23 },
    { x: 0.21, y: 0.12 },
    { x: 0.36, y: 0.27 },
    { x: 0.53, y: 0.14 },
    { x: 0.69, y: 0.28 },
    { x: 0.84, y: 0.16 },
    { x: 0.97, y: 0.29 }
  ];

  ctx.fillStyle = "#dce8f2";
  ctx.beginPath();
  ctx.moveTo(0, H * 0.34);
  ridges.forEach((pt) => ctx.lineTo(W * pt.x, H * pt.y));
  ctx.lineTo(W, H * 0.35);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#8aa7c2";
  for (let i = 1; i < ridges.length; i += 2) {
    const peak = ridges[i];
    const next = ridges[i + 1] || { x: 1, y: 0.35 };
    ctx.beginPath();
    ctx.moveTo(W * peak.x, H * peak.y);
    ctx.lineTo(W * next.x, H * next.y);
    ctx.lineTo(W * (peak.x + 0.03), H * 0.62);
    ctx.closePath();
    ctx.fill();
  }

  const mist = ctx.createLinearGradient(0, H * 0.2, 0, H * 0.68);
  mist.addColorStop(0, "rgba(213, 228, 239, 0.14)");
  mist.addColorStop(1, "rgba(196, 215, 230, 0.62)");
  ctx.fillStyle = mist;
  ctx.fillRect(0, 0, W, H);
}

function drawScene(m) {
  const { W, H } = m.vt;
  const mass = state.mass;

  drawAlpineBackground(W, H);

  const uLeft = -0.18;
  const uRight = 1.12;

  // Rzeka wód roztopowych (silniejsza przy dużej ablacji, zanika po całkowitym wytopieniu lodowca)
  if (mass > 0.015) {
    ctx.strokeStyle = "#3b8fd9";
    const meltBoost = state.summerTemp / 28;
    ctx.lineWidth = Math.min(6, 1.8 + meltBoost * Math.min(1, mass * 3));
    ctx.beginPath();
    const sx = m.screenX(m.snoutU);
    ctx.moveTo(sx - 2, m.bedY(m.snoutU) - 1);
    for (let u = m.snoutU; u <= uRight; u += 0.02) {
      const wave = Math.sin(u * 90 + state.time * 0.14) * 1.5;
      ctx.lineTo(m.screenX(u), m.bedY(u) - 1 + wave);
    }
    ctx.stroke();
  }

  // Bryła lodowca (znika płynnie do 0 gdy ablacja > akumulacji)
  if (mass > 0.003 && m.snoutU > m.startU + 0.005) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(m.screenX(m.startU), m.bedY(m.startU));
    for (let u = m.startU; u <= m.snoutU; u += 0.006) {
      ctx.lineTo(m.screenX(u), m.iceY(u));
    }
    ctx.lineTo(m.screenX(m.snoutU), m.bedY(m.snoutU));
    for (let u = m.snoutU; u >= m.startU; u -= 0.01) {
      ctx.lineTo(m.screenX(u), m.bedY(u));
    }
    ctx.closePath();
    ctx.clip();

    const gx0 = m.screenX(m.startU);
    const gx1 = m.screenX(m.snoutU);
    const bodyGrad = ctx.createLinearGradient(gx0, m.iceY((m.startU + m.snoutU) * 0.4), gx1, m.bedY(m.snoutU));

    if (!state.hasFormedIce && mass < 0.20) {
      bodyGrad.addColorStop(0, "#ffffff");
      bodyGrad.addColorStop(1, "#e3eff8");
    } else if (!state.hasFormedIce && mass < 0.40) {
      bodyGrad.addColorStop(0, "#f8fbff");
      bodyGrad.addColorStop(1, "#8cc8f0");
    } else {
      // Masywny lód lodowcowy (również podczas wytapiania i zaniku aż do 0 m)
      bodyGrad.addColorStop(0, "#7ec1ee");
      bodyGrad.addColorStop(0.5, "#2b8cbe");
      bodyGrad.addColorStop(1, "#135589");
    }
    ctx.fillStyle = bodyGrad;
    ctx.fillRect(0, 0, W, H);

    // Warstwa firnu i śniegu utrzymuje się tylko powyżej linii równowagi (znika, gdy ELA ucieka ponad lodowiec!)
    if (m.elaU > m.startU + 0.015) {
      if (mass >= 0.20 || state.hasFormedIce) {
        const firnEnd = Math.min(m.snoutU, m.elaU + 0.03);
        ctx.fillStyle = "rgba(202, 232, 252, 0.84)";
        ctx.beginPath();
        ctx.moveTo(m.screenX(m.startU), m.iceY(m.startU));
        for (let u = m.startU; u <= firnEnd; u += 0.008) {
          ctx.lineTo(m.screenX(u), m.iceY(u));
        }
        for (let u = firnEnd; u >= m.startU; u -= 0.008) {
          const taper = Math.max(0, 1 - (u - m.startU) / Math.max(0.04, firnEnd - m.startU));
          ctx.lineTo(m.screenX(u), m.iceY(u) + 22 * taper);
        }
        ctx.closePath();
        ctx.fill();
      }

      const snowEnd = Math.min(m.snoutU, m.elaU);
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(m.screenX(m.startU), m.iceY(m.startU));
      for (let u = m.startU; u <= snowEnd; u += 0.008) {
        ctx.lineTo(m.screenX(u), m.iceY(u));
      }
      for (let u = snowEnd; u >= m.startU; u -= 0.008) {
        const taper = Math.max(0, 1 - (u - m.startU) / Math.max(0.03, snowEnd - m.startU));
        ctx.lineTo(m.screenX(u), m.iceY(u) + 11 * taper);
      }
      ctx.closePath();
      ctx.fill();
    }

    // Linie prądu i ruch lodu (aktywne powyżej miąższości krytycznej ~40 m)
    if (state.showVectors && m.thicknessMeters >= 40) {
      ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";
      ctx.lineWidth = 1.2;
      [0.3, 0.58, 0.82].forEach((df) => {
        ctx.beginPath();
        let started = false;
        for (let u = m.startU + 0.015; u <= m.snoutU - 0.012; u += 0.012) {
          const top = m.iceY(u);
          const bed = m.bedY(u);
          const y = top + (bed - top) * df;
          if (!started) {
            ctx.moveTo(m.screenX(u), y);
            started = true;
          } else {
            ctx.lineTo(m.screenX(u), y);
          }
        }
        ctx.stroke();
      });

      ctx.fillStyle = "#ffffff";
      flowTracers.forEach((tr) => {
        const u = m.startU + 0.015 + tr.rel * Math.max(0.02, m.snoutU - m.startU - 0.025);
        const top = m.iceY(u);
        const bed = m.bedY(u);
        if (bed - top > 9) {
          const curve = Math.sin(tr.rel * Math.PI) * 0.2;
          const y = top + (bed - top) * Math.min(0.9, tr.depth + curve);
          ctx.fillRect(m.screenX(u) - 2, y - 2, 4, 4);
        }
      });
    }

    // Szczeliny lodowcowe (gdy lodowiec płynie)
    if (m.thicknessMeters >= 40) {
      ctx.fillStyle = "#0a2744";
      if (m.startU < 0.06) {
        const bu = 0.062;
        const bx = m.screenX(bu);
        const by = m.iceY(bu);
        ctx.beginPath();
        ctx.moveTo(bx - 3, by);
        ctx.lineTo(bx + 4, by + 2);
        ctx.lineTo(bx - 1, by + Math.min(26, (m.bedY(bu) - by) * 0.6));
        ctx.closePath();
        ctx.fill();
      }

      [0.325, 0.35, 0.375, 0.40, 0.425].forEach((cu) => {
        if (cu < m.snoutU - 0.025) {
          const cx = m.screenX(cu);
          const cy = m.iceY(cu);
          const depth = Math.min(26, (m.bedY(cu) - cy) * 0.46);
          ctx.beginPath();
          ctx.moveTo(cx - 3.5, cy);
          ctx.lineTo(cx + 3.5, cy + 1.5);
          ctx.lineTo(cx - 1, cy + depth);
          ctx.closePath();
          ctx.fill();
        }
      });
    }

    if (mass >= 0.45) {
      ctx.fillStyle = "#081b33";
      ctx.beginPath();
      ctx.arc(m.screenX(m.snoutU) - 3, m.bedY(m.snoutU) - 1, 7, Math.PI, 0);
      ctx.fill();
    }

    ctx.restore();

    // Górny kontur lodu
    ctx.strokeStyle = m.elaU > m.startU + 0.02 ? "#ffffff" : "#9bd1f5";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let u = m.startU; u <= m.snoutU; u += 0.006) {
      const x = m.screenX(u);
      const y = m.iceY(u);
      if (u === m.startU) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Podłoże skalne (dolna ciemna część stanowi tło pod niskim panelem)
  const rockGrad = ctx.createLinearGradient(0, m.vt.topY, 0, H);
  rockGrad.addColorStop(0, "#41566e");
  rockGrad.addColorStop(0.55, "#243548");
  rockGrad.addColorStop(1, "#0f1b2b");
  ctx.fillStyle = rockGrad;
  ctx.beginPath();
  ctx.moveTo(0, m.bedY(uLeft));
  for (let u = uLeft; u <= uRight; u += 0.01) {
    ctx.lineTo(m.screenX(u), m.bedY(u));
  }
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  // Ośnieżona grań szczytowa (tylko powyżej aktualnej linii śniegu ELA)
  if (m.bedY(0) < m.elaScreenY) {
    ctx.strokeStyle = "#eef6fc";
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let u = uLeft; u <= 0.03; u += 0.01) {
      const x = m.screenX(u);
      const y = m.bedY(u);
      if (u === uLeft) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  ctx.strokeStyle = "#6c85a1";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  for (let u = 0.02; u <= uRight; u += 0.01) {
    const x = m.screenX(u);
    const y = m.bedY(u);
    if (u === 0.02) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Wał moreny czołowej pozostawiony w miejscu maksymalnego zasięgu lodowca
  if (mass >= 0.72) {
    state.hasMoraine = true;
    state.maxMoraineU = Math.max(state.maxMoraineU, m.snoutU + 0.006);
  }
  if (state.hasMoraine) {
    const mx = m.screenX(state.maxMoraineU);
    const my = m.bedY(state.maxMoraineU);
    ctx.fillStyle = "#5c6470";
    ctx.beginPath();
    ctx.moveTo(mx - 15, my + 2);
    ctx.lineTo(mx - 1, my - 11);
    ctx.lineTo(mx + 16, my + 4);
    ctx.closePath();
    ctx.fill();
  }

  // Pozioma linia wysokości równowagi (ELA)
  const clampedElaY = Math.max(58, Math.min(H - state.dockReservePx - 12, m.elaScreenY));
  ctx.save();
  ctx.strokeStyle = "rgba(223, 48, 77, 0.85)";
  ctx.lineWidth = 1.5;
  ctx.setLineDash([7, 5]);
  ctx.beginPath();
  ctx.moveTo(18, clampedElaY);
  ctx.lineTo(W - 18, clampedElaY);
  ctx.stroke();
  ctx.restore();

  // Opad śniegu powyżej linii równowagi
  const activeCount = Math.floor((state.snowInput / 100) * snowflakes.length);
  ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
  for (let i = 0; i < activeCount; i++) {
    const f = snowflakes[i];
    const fx = f.rx * W;
    const fy = f.ry * H;
    if (fy < clampedElaY + 8) {
      ctx.fillRect(fx, fy, f.r, f.r);
    }
  }

  // Telemetria na górnym pasku
  document.getElementById("stat-thickness").innerHTML = `${m.thicknessMeters} <span>m</span>`;
  document.getElementById("stat-ela").innerHTML = `${m.elaMeters} <span>m n.p.m.</span>`;

  const balEl = document.getElementById("stat-balance");
  const tagEl = document.getElementById("state-tag");
  const sign = m.netBalance >= 0 ? "+" : "";
  balEl.innerHTML = `${sign}${m.netBalance.toFixed(2)} <span>m/rok</span>`;

  if (mass <= 0.003 && m.diff < 0) {
    balEl.className = "bad";
    tagEl.textContent = "ZANIK";
  } else if (m.diff > 0) {
    balEl.className = "good";
    tagEl.textContent = mass >= 0.995 ? "MAKSIMUM" : "AWANS";
  } else if (m.diff < 0) {
    balEl.className = "bad";
    tagEl.textContent = "RECESJA";
  } else {
    balEl.className = "neutral";
    tagEl.textContent = "RÓWNOWAGA";
  }
}

function tick() {
  state.time += 1;

  // Dynamiczna rezerwa wysokości dla dolnego panelu, aby lodowiec nigdy nie był zasłonięty
  const targetReserve = state.panelOpen ? (bottomDock.offsetHeight + 14) : 18;
  state.dockReservePx += (targetReserve - state.dockReservePx) * 0.18;

  const { diff } = getClimateMetrics();

  if (state.playing) {
    if (diff > 0) {
      // Akumulacja > Ablacji: powstawanie i rozrost lodowca
      const growRate = 0.00022 + (diff / 100) * 0.0014;
      state.mass = Math.min(1.0, state.mass + growRate);
      if (state.mass >= 0.44) {
        state.hasFormedIce = true;
      }
    } else if (diff < 0) {
      // Ablacja > Akumulacji: powolne kurczenie się i całkowite znikanie lodowca do zera
      const meltRate = 0.00022 + (Math.abs(diff) / 100) * 0.00135;
      state.mass = Math.max(0.0, state.mass - meltRate);
      if (state.mass <= 0.001) {
        state.mass = 0.0;
        state.hasFormedIce = false;
      }
    }
    // Gdy diff === 0 (Akumulacja == Ablacja): idealna równowaga (masa stała)
  }

  snowflakes.forEach((f) => {
    f.ry += f.vy * (0.6 + state.snowInput / 95);
    f.rx += f.vx;
    if (f.ry > 0.8 || f.rx < 0 || f.rx > 1) {
      f.ry = -0.02;
      f.rx = Math.random();
    }
  });

  const model = getGlacierModel();

  // Ruch wewnętrzny lodu trwa tak długo, jak miąższość przekracza próg ~40 m
  if (model.thicknessMeters >= 40) {
    const flowSpeed = 0.0008 + Math.min(1, model.thicknessMeters / 110) * 0.0016;
    flowTracers.forEach((tr) => {
      tr.rel += flowSpeed;
      if (tr.rel > 0.985) tr.rel = 0.015;
    });
  }

  syncNarrativeAndStage(model);
  drawScene(model);
  updatePins(model);

  requestAnimationFrame(tick);
}

// Obsługa kontrolek
function updatePlayBtn() {
  document.getElementById("btn-play").textContent = state.playing ? "PAUZA" : "START";
}

document.getElementById("btn-play").addEventListener("click", () => {
  if (!state.playing && state.mass >= 0.995 && state.snowInput > state.summerTemp) {
    state.mass = 0.02;
    state.hasFormedIce = false;
  }
  state.playing = !state.playing;
  updatePlayBtn();
});

document.getElementById("btn-reset").addEventListener("click", () => {
  state.mass = 0.03;
  state.hasFormedIce = false;
  state.hasMoraine = false;
  state.maxMoraineU = 0.35;
  state.narrativeKey = "";
  clearElementSelection();
  if (state.snowInput <= state.summerTemp) {
    applyClimatePreset(72, 38);
  }
  state.playing = true;
  updatePlayBtn();
});

document.querySelectorAll(".stage-pill").forEach((btn) => {
  btn.addEventListener("click", () => {
    const idx = Number(btn.dataset.stage);
    const targets = [0.12, 0.30, 0.50, 0.70, 0.94];
    state.mass = targets[idx];
    state.hasFormedIce = idx >= 2;
    state.playing = false;
    state.narrativeKey = "";
    clearElementSelection();
    updatePlayBtn();
  });
});

function resumeOnClimateChange() {
  if (!state.playing) {
    state.playing = true;
    updatePlayBtn();
  }
  clearElementSelection();
}

document.getElementById("slider-snow").addEventListener("input", (e) => {
  state.snowInput = Number(e.target.value);
  document.getElementById("val-snow").textContent = `${state.snowInput}%`;
  resumeOnClimateChange();
});

document.getElementById("slider-temp").addEventListener("input", (e) => {
  state.summerTemp = Number(e.target.value);
  document.getElementById("val-temp").textContent = `${state.summerTemp}%`;
  resumeOnClimateChange();
});

function applyClimatePreset(snow, temp) {
  state.snowInput = snow;
  state.summerTemp = temp;
  document.getElementById("slider-snow").value = snow;
  document.getElementById("slider-temp").value = temp;
  document.getElementById("val-snow").textContent = `${snow}%`;
  document.getElementById("val-temp").textContent = `${temp}%`;
  // Jeśli włączamy scenariusz ujemny (Ablacja > Akumulacji), a lodowca jeszcze nie ma – pokaż jego zanik od pełnej formy
  if (temp > snow && state.mass < 0.25) {
    state.mass = 0.92;
    state.hasFormedIce = true;
  }
  resumeOnClimateChange();
}
window.applyClimatePreset = applyClimatePreset;

document.getElementById("btn-toggle-panel").addEventListener("click", (e) => {
  state.panelOpen = !state.panelOpen;
  bottomDock.classList.toggle("collapsed", !state.panelOpen);
  e.currentTarget.setAttribute("aria-pressed", String(state.panelOpen));
});

document.getElementById("btn-labels").addEventListener("click", (e) => {
  state.showLabels = !state.showLabels;
  e.currentTarget.setAttribute("aria-pressed", String(state.showLabels));
});

document.getElementById("btn-vectors").addEventListener("click", (e) => {
  state.showVectors = !state.showVectors;
  e.currentTarget.setAttribute("aria-pressed", String(state.showVectors));
});

// Inicjalizacja
initElementsUI();
requestAnimationFrame(tick);
