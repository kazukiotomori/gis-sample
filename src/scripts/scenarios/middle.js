import L from 'leaflet';
import { districts } from '../data/sampleData.js';

// =====================================================================
// 【中学校向け】地理的空間の考察 ＝ 階級区分図（コロプレスマップ）
//   ・統計値（高齢化率）に応じてエリアを自動で色分け（style 関数）
//   ・マウスを載せると境界を強調＋数値パネルに表示（mouseover/mouseout）
//   ・透過度スライダーで下の地図を透かして見る（fillOpacity）
//   ・しきい値スライダーで「注目するエリア」が変わる体験（グラスボックス）
// =====================================================================

// 高齢化率[%] → 色。境界値を変えると見え方が変わる、という学びの核。
function getColor(rate) {
  return rate >= 40 ? '#800026'
       : rate >= 35 ? '#BD0026'
       : rate >= 30 ? '#E31A1C'
       : rate >= 25 ? '#FC4E2A'
       : rate >= 20 ? '#FD8D3C'
       :              '#FED976';
}

export function createMiddle({ map, panelEl }) {
  let fillOpacity = 0.7;
  let threshold = 30; // 注目する高齢化率(%)

  function baseStyle(feature) {
    const rate = feature.properties.elderlyRate;
    const emphasized = rate >= threshold;
    return {
      fillColor: getColor(rate),
      weight: emphasized ? 3 : 1,
      color: emphasized ? '#111' : '#666',
      dashArray: emphasized ? '' : '3',
      fillOpacity,
    };
  }

  const geo = L.geoJSON(districts, {
    style: baseStyle,
    onEachFeature: (feature, layer) => {
      layer.on({
        mouseover: (e) => {
          e.target.setStyle({ weight: 4, color: '#000' });
          e.target.bringToFront();
          updateInfo(feature.properties);
        },
        mouseout: () => {
          geo.resetStyle(layer);
          updateInfo(null);
        },
      });
    },
  }).addTo(map);

  // --- 情報パネル（ホバーした地区の数値をリアルタイム表示） ---
  function updateInfo(props) {
    const el = panelEl.querySelector('#mid-info');
    if (!el) return;
    if (!props) {
      el.innerHTML = '<i>地区にマウスを載せてください</i>';
      return;
    }
    el.innerHTML =
      `<b>${props.name}</b><br>
       高齢化率：<b>${props.elderlyRate}%</b><br>
       人口：${props.population.toLocaleString()}人
       ${props.elderlyRate >= threshold ? '　<span class="tag">注目</span>' : ''}`;
  }

  // --- パネルUI（凡例＋スライダー） ---
  panelEl.innerHTML = `
    <h2>🗺️ 中学校：階級区分図（コロプレス）</h2>
    <p>各地区の <b>高齢化率</b> を色の濃さで表しています。
       マウスを載せると数値が出ます。</p>
    <div class="info-box" id="mid-info"><i>地区にマウスを載せてください</i></div>

    <label class="ctl">注目する高齢化率のしきい値：<b><span id="thr-val">${threshold}</span>%</b>
      <input type="range" id="thr" min="15" max="45" step="1" value="${threshold}">
    </label>
    <p class="hint">スライダーを動かすと、しきい値以上の地区が太い線で強調されます。
       「数値をどこで区切るか」で地図の伝わり方が変わることを体験しよう。</p>

    <label class="ctl">色の透過度：<b><span id="op-val">${Math.round(fillOpacity*100)}</span>%</b>
      <input type="range" id="op" min="10" max="100" step="5" value="${Math.round(fillOpacity*100)}">
    </label>

    <div class="legend" id="legend"></div>
  `;
  renderLegend(panelEl.querySelector('#legend'));

  // しきい値スライダー
  const thr = panelEl.querySelector('#thr');
  thr.addEventListener('input', () => {
    threshold = Number(thr.value);
    panelEl.querySelector('#thr-val').textContent = threshold;
    geo.setStyle(baseStyle);
  });

  // 透過度スライダー
  const op = panelEl.querySelector('#op');
  op.addEventListener('input', () => {
    fillOpacity = Number(op.value) / 100;
    panelEl.querySelector('#op-val').textContent = op.value;
    geo.setStyle(baseStyle);
  });

  function destroy() {
    map.removeLayer(geo);
  }
  return { destroy };
}

function renderLegend(el) {
  const grades = [0, 20, 25, 30, 35, 40];
  el.innerHTML = '<b>高齢化率(%)</b><br>' + grades.map((g, i) => {
    const to = grades[i + 1];
    return `<span class="legend-row">
      <i style="background:${getColor(g + 0.1)}"></i>
      ${g}${to ? '&ndash;' + to : '以上'}
    </span>`;
  }).join('');
}
