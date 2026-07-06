import L from 'leaflet';
import { buffer, booleanPointInPolygon } from '@turf/turf';
import { floodZone, welfareFacilities, river } from '../data/sampleData.js';

// =====================================================================
// 【高校向け】地理総合・探究学習 ＝ ハザード × 福祉施設の空間解析
//   ・浸水想定区域（ポリゴン）と福祉施設（ポイント）を重ね合わせ
//   ・Turf.js の buffer() で川から一定距離の圏域を計算・描画
//   ・booleanPointInPolygon() で「危険域に含まれる施設」を自動判定→赤表示
//   ・バッファ半径スライダーで、判定結果が変わる体験（グラスボックス）
// =====================================================================

export function createHigh({ map, panelEl }) {
  let radius = 200; // 川からのバッファ半径[m]
  const group = L.layerGroup().addTo(map);

  // --- 川（バッファの元になる線） ---
  const riverLayer = L.geoJSON(river, {
    style: { color: '#2b6cb0', weight: 3 },
  }).addTo(group);

  // --- 浸水想定区域ポリゴン ---
  const floodLayer = L.geoJSON(floodZone, {
    style: { color: '#3182ce', weight: 1, fillColor: '#63b3ed', fillOpacity: 0.35 },
  }).addTo(group);

  // バッファと施設マーカーは再描画するので、専用グループに分ける
  let bufferLayer = null;
  const markerGroup = L.layerGroup().addTo(group);

  function evaluate() {
    // 川から radius[m] のバッファを計算（半径0のときは buffer が空を返すので描画しない）
    const buf = radius > 0 ? buffer(river, radius, { units: 'meters' }) : null;

    // バッファ描画を更新
    if (bufferLayer) { group.removeLayer(bufferLayer); bufferLayer = null; }
    if (buf) {
      bufferLayer = L.geoJSON(buf, {
        style: { color: '#dd6b20', weight: 1, dashArray: '4', fillColor: '#f6ad55', fillOpacity: 0.15 },
      }).addTo(group);
    }

    // 施設ごとに「浸水区域内」または「川バッファ内」かを判定
    markerGroup.clearLayers();
    let atRisk = [];
    welfareFacilities.features.forEach((f) => {
      const inFlood = floodZone.features.some((z) => booleanPointInPolygon(f, z));
      const inBuffer = buf ? booleanPointInPolygon(f, buf) : false;
      const danger = inFlood || inBuffer;
      if (danger) atRisk.push(f.properties.name);

      const color = danger ? '#e53e3e' : '#38a169';
      const [lng, lat] = f.geometry.coordinates;
      L.circleMarker([lat, lng], {
        radius: 8, color: '#fff', weight: 2, fillColor: color, fillOpacity: 1,
      })
        .bindPopup(
          `<div class="popup"><b>${f.properties.name}</b><p>${
            danger ? '⚠️ 危険域に含まれます' : '✅ 現在の条件では域外です'
          }</p><small>${inFlood ? '浸水想定区域内' : ''}${
            inFlood && inBuffer ? '／' : ''}${inBuffer ? '川バッファ内' : ''}</small></div>`
        )
        .addTo(markerGroup);
    });

    updateInfo(atRisk);
  }

  function updateInfo(atRisk) {
    const el = panelEl.querySelector('#high-info');
    if (!el) return;
    const total = welfareFacilities.features.length;
    el.innerHTML =
      `危険域内の施設：<b>${atRisk.length} / ${total}</b> 件` +
      (atRisk.length
        ? '<ul>' + atRisk.map((n) => `<li>${n}</li>`).join('') + '</ul>'
        : '<br><i>該当なし</i>');
  }

  // --- パネルUI ---
  panelEl.innerHTML = `
    <h2>🛰️ 高校：ハザード×施設の空間解析</h2>
    <p><span class="sw" style="background:#63b3ed"></span>浸水想定区域、
       <span class="sw" style="background:#f6ad55"></span>川からのバッファ圏域を重ね、
       <b>Turf.js</b> で危険域に入る施設を自動判定します。</p>

    <label class="ctl">川からのバッファ半径：<b><span id="rad-val">${radius}</span> m</b>
      <input type="range" id="rad" min="0" max="600" step="25" value="${radius}">
    </label>
    <p class="hint">半径を変えると <code>turf.buffer()</code> の圏域が広がり、
       <code>booleanPointInPolygon()</code> の判定結果（🔴/🟢）が即座に変わります。
       「条件を少し変えると結論が変わる」ことをコードの裏側と結びつけて考えよう。</p>

    <div class="info-box" id="high-info"></div>
    <p class="hint">🔴 危険域内 ／ 🟢 域外。施設をクリックすると理由が出ます。</p>
  `;

  const rad = panelEl.querySelector('#rad');
  rad.addEventListener('input', () => {
    radius = Number(rad.value);
    panelEl.querySelector('#rad-val').textContent = radius;
    evaluate();
  });

  evaluate();

  function destroy() {
    map.removeLayer(group);
  }
  return { destroy };
}
