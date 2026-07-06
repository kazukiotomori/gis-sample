import L from 'leaflet';
import { facilities } from '../data/sampleData.js';

// =====================================================================
// 【小学校向け】地域学習・防災マップ
//   ・地理院タイルの切り替え（標準地図／写真）… レイヤーコントロールで
//   ・避難所や公共施設を絵文字アイコン＋ポップアップで表示
//   ・地図をクリックすると「気づき」を書き込めるピンを立てられる
// =====================================================================

export function createElementary({ map, panelEl }) {
  const group = L.layerGroup().addTo(map);

  // --- 施設マーカー（絵文字の divIcon） ---
  facilities.forEach((f) => {
    const icon = L.divIcon({
      className: 'emoji-marker',
      html: `<span>${f.emoji}</span>`,
      iconSize: [36, 36],
      iconAnchor: [18, 18],
      popupAnchor: [0, -16],
    });
    L.marker([f.lat, f.lng], { icon })
      .bindPopup(
        `<div class="popup">
           <b>${f.name}</b>
           <p>${f.note}</p>
           <small>（写真はここに入ります）</small>
         </div>`
      )
      .addTo(group);
  });

  // --- クリックで「気づきピン」を立てる ---
  let noteCount = 0;
  function onMapClick(e) {
    const marker = L.marker(e.latlng, {
      icon: L.divIcon({
        className: 'emoji-marker note',
        html: '<span>📝</span>',
        iconSize: [32, 32],
        iconAnchor: [16, 16],
        popupAnchor: [0, -14],
      }),
      draggable: true,
    }).addTo(group);

    const formHtml =
      `<div class="popup">
         <b>気づきメモ</b>
         <textarea rows="3" placeholder="ここで気づいたことを書こう"></textarea>
         <button type="button" class="save-note">保存</button>
       </div>`;
    marker.bindPopup(formHtml).openPopup();

    marker.on('popupopen', (ev) => {
      const root = ev.popup.getElement();
      const btn = root.querySelector('.save-note');
      const ta = root.querySelector('textarea');
      if (btn && ta) {
        btn.addEventListener('click', () => {
          const text = ta.value.trim() || '（メモなし）';
          noteCount += 1;
          marker.setPopupContent(
            `<div class="popup"><b>気づき #${noteCount}</b><p>${escapeHtml(text)}</p></div>`
          );
          marker.getPopup().update();
        });
      }
    });
  }
  map.on('click', onMapClick);

  // --- サイドパネルの説明 ---
  panelEl.innerHTML = `
    <h2>🏫 小学校：地域学習・防災マップ</h2>
    <p>身近な避難所や公共施設をアイコンで表示しています。
       アイコンをクリックすると、その場所の説明が出ます。</p>
    <ul>
      <li>右上のボタンで <b>標準地図</b> と <b>写真</b> を切り替えられます。</li>
      <li>地図の好きな場所を <b>クリック</b> すると 📝 ピンが立ち、
          気づいたことをメモできます（ピンはドラッグで移動可）。</li>
    </ul>
    <p class="hint">みんなで「危ないところ」「安全なところ」を探して、
       クラスの防災マップを作ってみよう。</p>
  `;

  // --- 後片付け ---
  function destroy() {
    map.off('click', onMapClick);
    map.removeLayer(group);
  }
  return { destroy };
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}
