import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { CENTER, ZOOM } from './data/sampleData.js';
import { createBaseLayers } from './baseLayers.js';
import { createElementary } from './scenarios/elementary.js';
import { createMiddle } from './scenarios/middle.js';
import { createHigh } from './scenarios/high.js';

// 地図の初期化 -------------------------------------------------------
const map = L.map('map', { zoomControl: true }).setView(CENTER, ZOOM);

const baseLayers = createBaseLayers();
baseLayers['標準地図'].addTo(map); // 既定のベースマップ
const layerControl = L.control.layers(baseLayers, {}, { collapsed: false }).addTo(map);

// モード（小・中・高）の定義 ----------------------------------------
const panelEl = document.getElementById('panel');
const scenarios = {
  elementary: createElementary,
  middle: createMiddle,
  high: createHigh,
};

let current = null; // 現在アクティブなシナリオ（destroy を持つ）

function switchMode(mode) {
  if (current) {
    current.destroy();
    current = null;
  }
  current = scenarios[mode]({ map, panelEl });

  // ボタンの見た目を更新
  document.querySelectorAll('.mode-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.mode === mode);
  });
}

document.querySelectorAll('.mode-btn').forEach((btn) => {
  btn.addEventListener('click', () => switchMode(btn.dataset.mode));
});

// 初期表示は小学校
switchMode('elementary');
