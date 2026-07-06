import L from 'leaflet';

// 国土地理院（地理院タイル）のベースマップを作成する。
// タイルは利用者のブラウザから https://cyberjapandata.gsi.go.jp に直接読み込まれます。
// 出典表示は地理院タイルの利用規約で必須です。
const GSI_ATTR =
  "<a href='https://maps.gsi.go.jp/development/ichiran.html' target='_blank' rel='noopener'>地理院タイル</a>";

export function createBaseLayers() {
  const std = L.tileLayer('https://cyberjapandata.gsi.go.jp/xyz/std/{z}/{x}/{y}.png', {
    attribution: GSI_ATTR,
    maxZoom: 18,
  });
  const pale = L.tileLayer('https://cyberjapandata.gsi.go.jp/xyz/pale/{z}/{x}/{y}.png', {
    attribution: GSI_ATTR,
    maxZoom: 18,
  });
  const photo = L.tileLayer('https://cyberjapandata.gsi.go.jp/xyz/seamlessphoto/{z}/{x}/{y}.jpg', {
    attribution: GSI_ATTR,
    maxZoom: 18,
  });
  return {
    '標準地図': std,
    '淡色地図': pale,
    '写真（オルソ画像）': photo,
  };
}
