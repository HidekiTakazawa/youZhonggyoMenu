# PWA 実装説明書（プログラマー向け）

このドキュメントは、本アプリ（游中国学習アプリ紹介）に実装されている PWA（Progressive Web App）および Service Worker によるバージョン管理の仕組みを、ソースコードベースで解説した技術説明書です。  
末尾には、**他の自作アプリへそのまま流用する際の注意点・問題点**もまとめています。

---

## 1. 全体アーキテクチャ

本アプリの PWA は、以下の4ファイルの連携で成り立っています。

| ファイル | 役割 |
| :--- | :--- |
| `manifest.json` | アプリ名・アイコン・起動URL・表示モード（`standalone`）など、OS に「アプリとしてインストール可能」と伝える設定ファイル。 |
| `index.html` | `<head>` の PWA メタタグ、更新通知UI、Service Worker の登録・更新監視・リロード制御を行う **クライアント側（ページ側）**。 |
| `service-worker.js` | ブラウザの裏側（別スレッド）で常駐し、通信の仲介（キャッシュ制御）とバージョン単位のキャッシュ管理を行う **プロキシ側**。 |
| `style.css` | 更新通知バナー（`.update-notification`）やフッターのバージョン表示・手動更新ボタンのスタイル。 |

### Service Worker のライフサイクルと更新の流れ

Service Worker は通常の JavaScript と異なり、**新しいファイルがサーバーに置かれても、すぐには切り替わりません**。開いている画面が途中で壊れるのを防ぐため、「待機（`waiting`）」状態を挟む仕様になっています。

```mermaid
sequenceDiagram
    participant U as ユーザー / 画面 (index.html)
    participant B as ブラウザ
    participant OldSW as 旧 Service Worker (例: v22)
    participant NewSW as 新 Service Worker (例: v23)
    participant Net as サーバー (GitHub Pages)

    Note over U,OldSW: アプリ起動 / バックグラウンド復帰 (visibilitychange 等)
    U->>B: registration.update() を実行
    B->>Net: service-worker.js を取得 (updateViaCache: 'none')
    Net-->>B: 1バイトでも差分あり → 新バージョン検知！

    B->>NewSW: install イベント発火
    NewSW->>Net: CORE_URLS を cache:'reload' で最新取得
    Net-->>NewSW: 最新の HTML/CSS/JS 等
    NewSW->>NewSW: 新キャッシュ (v23) に保存完了
    Note over NewSW: installed (waiting 状態) で待機

    B-->>U: updatefound / statechange('installed') を通知
    U->>U: 画面下部に「新しいバージョンが利用可能です [更新]」を表示

    U->>NewSW: 「更新」クリック → postMessage({ action: 'skipWaiting' })
    NewSW->>NewSW: self.skipWaiting() 実行
    NewSW->>NewSW: activate イベント発火（旧キャッシュ削除 + clients.claim()）
    B-->>U: controllerchange / statechange('activated') 発火
    U->>U: window.location.reload() で最新画面に切り替え
```

---

## 2. `service-worker.js` の詳細解説

`service-worker.js` はブラウザのバックグラウンドスレッドで動作します（`window` や `document` にはアクセスできず、`self` を通じてイベントを待ち受けます）。

### 2-1. バージョン定数とプリキャッシュ対象（1〜17行目）

```javascript
const APP_VERSION = 'v24';
const CACHE_PREFIX = 'youzhongguo-app-showcase-';
const CACHE_NAME = `${CACHE_PREFIX}${APP_VERSION}`;

const CORE_URLS = [
  './',
  './index.html',
  './style.css',
  './script.js',
  './manifest.json',
  './icons/icon-192x192.png',
  './icons/icon-512x512.png'
];
```

- **`APP_VERSION`**：ブラウザは `service-worker.js` の内容を **1バイト単位で比較** して更新を検知します。ここを `'v24'` → `'v25'` に書き換えることで、ブラウザに「新しい Service Worker だ」と認識させます。
- **`CACHE_PREFIX`**：このアプリ固有のキャッシュ接頭辞です。同一ドメイン（GitHub Pages 等）上の別アプリのキャッシュと混同・誤削除しないために使用します。
- **`CACHE_NAME`**：キャッシュ領域（Cache Storage）の名前です。`CACHE_PREFIX` と `APP_VERSION` を連結して、アプリごと・バージョンごとに分離管理します。
- **`CORE_URLS`**：インストール時にあらかじめ端末へ保存（プリキャッシュ）しておく必須ファイル一覧です。画像はサイズが大きいため含めず、表示された時に都度キャッシュする設計にしています。

### 2-2. `install` イベント：最新ファイルの強制取得（18〜33行目）

```javascript
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await Promise.all(
        CORE_URLS.map(async (url) => {
          const request = new Request(url, { cache: 'reload' });
          const response = await fetch(request);
          if (!response || !response.ok) {
            throw new Error(`Failed to fetch ${url}: ...`);
          }
          await cache.put(url, response.clone());
        })
      );
    })
  );
});
```

- **`event.waitUntil(...)`**：中の非同期処理（Promise）が終わるまでインストール完了を待たせます。1つでも失敗（`throw`）するとインストール全体が中止され、壊れたキャッシュが適用されるのを防ぎます。
- **なぜ `cache.addAll(CORE_URLS)` を使わないのか（重要）**：
  - 通常の `cache.addAll()` はブラウザの **HTTPキャッシュ**（GitHub Pages の場合は最大10分程度）をそのまま参照してしまいます。
  - その結果、「バージョンを上げたのに古い `script.js` や `style.css` が新キャッシュに入ってしまう」現象がスマホで頻発します。
  - `new Request(url, { cache: 'reload' })` を指定することで、HTTPキャッシュを無視して**必ずサーバーから最新ファイルを取得**するようにしています。

### 2-3. `message` イベント：ページ側との通信（36〜52行目）

```javascript
self.addEventListener('message', (event) => {
  if (!event.data) return;

  if (event.data.action === 'skipWaiting') {
    self.skipWaiting();
    return;
  }

  if (event.data.action === 'getVersion') {
    const payload = { action: 'version', version: APP_VERSION };
    if (event.ports && event.ports[0]) {
      event.ports[0].postMessage(payload);
    } else if (event.source) {
      event.source.postMessage(payload);
    }
  }
});
```

- **`skipWaiting`**：ページ側でユーザーが「更新」ボタンを押したときに送られます。待機中（`waiting`）の Service Worker を強制的にアクティブ（`activate`）へ進めます。
- **`getVersion`**：ページ側のフッターに `Ver: v23` を表示するため、`MessageChannel` 経由で現在の `APP_VERSION` を返却します。

### 2-4. `fetch` イベント：2種類のキャッシュ戦略（55〜123行目）

ページから発生するすべてのHTTPリクエストを横取りし、種類に応じて処理を切り替えています。

1. **対象外リクエストの除外（70〜75行目）**
   - `GET` 以外（POST送信など）、`http/https` 以外（`chrome-extension://` など）、外部オリジン（Google Apps Script や他ドメインのアプリなど）は介入せずブラウザ標準の通信に任せます。
2. **コアファイル（HTML / CSS / JS / `manifest.json`）→ ネットワークファースト（80〜104行目）**
   - `fetch(request.url, { cache: 'no-cache' })` でまずサーバーへ確認し、成功したら最新を返しつつキャッシュも更新します。
   - オフライン時や通信失敗時のみ `.catch()` でキャッシュを返します。
   - **設計意図**：以前は HTML だけネットワーク優先・CSS/JS がキャッシュ優先だったため、HTMLとJSの不整合が起きるリスクがありました。コア資産をすべてネットワークファーストに統一することで、オンライン時は常に整合した最新版が動作します。
   - **技術補足**：`request.mode === 'navigate'` の `Request` オブジェクトを `new Request(request, { cache: 'no-cache' })` に渡すとブラウザ仕様上 `TypeError` になるため、URL文字列 `request.url` を渡しています。
3. **画像・アイコン等 → キャッシュファースト（107〜122行目）**
   - まずキャッシュを探し、あれば即座に返します（通信量ゼロ・高速表示）。なければネットワークから取得してキャッシュに保存します。

### 2-5. `activate` イベント：自アプリの旧キャッシュのみ掃除＋制御引き継ぎ（129〜147行目）

```javascript
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName.startsWith(CACHE_PREFIX) && cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});
```

- 新バージョンが有効になったタイミングで、**`CACHE_PREFIX` で始まる自アプリの古いキャッシュだけ**を削除します（同一ドメインの他アプリのキャッシュは保護されます）。
- その後、`self.clients.claim()` によって開いているタブの制御権を新しい Service Worker に引き継ぎます。

---

## 3. `index.html`（PWA部分）の詳細解説

### 3-1. `<head>` 内の PWA メタタグ（7〜17行目）

- `<link rel="manifest" href="manifest.json">`：PWA 構成情報の読み込み。
- `<meta name="theme-color" content="#333333">`：Android のステータスバー等の色。
- `apple-mobile-web-app-*` / `apple-touch-icon`：iPhone（Safari）で「ホーム画面に追加」した際に全画面表示・アプリアイコンを有効にするための iOS 専用指定。

### 3-2. 画面側の UI 要素（45〜61行目）

スクリプトは以下の `id` を参照して動作します。

| ID | 役割 |
| :--- | :--- |
| `#sw-version` | フッターに稼働中の SW バージョン（例：`Ver: v23`）を表示。 |
| `#check-update-button` | ユーザーが手動で「更新を確認」できるボタン。 |
| `#update-status` | 手動確認の結果（「確認中...」「最新バージョンです」等）を表示。 |
| `#update-notification` | 新バージョン検知時に画面下部に表示する更新バナー（初期状態は CSS で `display: none`）。 |
| `#update-button` | バナー内の「更新」ボタン。押下で新 SW を有効化してリロード。 |
| `#install-button` | Android / PC Chrome でインストール可能なときだけ表示するボタン。 |

### 3-3. Service Worker 登録・更新監視スクリプト（63〜276行目）

スマホ（Android / iPhone）で更新を検知できなかった原因をすべて潰すため、以下の仕組みを組み込んでいます。

#### ① `load` を待たずに即時登録する（246行目）
- `window.addEventListener('load', registerSW)` だと、画像の多いページや低速回線で読み込み完了前に離脱した場合に登録・更新チェックが走りません。`<script>` を `<body>` 末尾に置き、即座に `registerSW()` を実行しています。
- 登録オプション `{ updateViaCache: 'none' }` を指定し、`service-worker.js` 自体がブラウザの HTTP キャッシュに引っかかるのを防いでいます。

#### ② `waiting` と `installing` の取りこぼしをゼロにする（150〜175行目）
- `trackInstallingWorker(worker, registration)`：`installing` 状態のワーカーを監視し、`state === 'installed'` かつ既存コントローラーあり（＝初回インストールではなく**更新**）なら更新バナーを表示します。重複監視を防ぐため `WeakSet`（`trackedWorkers`）で記録しています。
- `inspectRegistration(registration)`：`register()` や `update()` の完了時点で、すでに `registration.waiting` になっている場合だけでなく、`registration.installing` が進行中の場合も拾い上げます。
- `updatefound` リスナーは `waiting` が存在しても `return` せず**常に登録**するため、連続アップデートにも対応できます。

#### ③ Android / iPhone のバックグラウンド復帰で自動チェック（221〜236行目）
スマホの PWA は一度開くとメモリ上に残り続け、翌日アイコンをタップしてもページ再読み込み（`load`）が起きません。そのため以下のイベントすべてで `checkForUpdate()`（内部で `swRegistration.update()`）を実行しています。

| イベント | 発火タイミング |
| :--- | :--- |
| `visibilitychange` (`visible`) | **最重要**。スマホで別アプリやホーム画面から PWA に戻ったとき。 |
| `pageshow` (`event.persisted`) | iOS Safari 等の bfcache（戻る/進むキャッシュ）から復元されたとき。 |
| `focus` | PC / タブレットでウィンドウにフォーカスが戻ったとき。 |
| `online` | オフラインからオンラインに復帰したとき。 |

- 短時間に複数イベントが連続発火するのを防ぐため、`lastUpdateCheckAt` による **10秒間のスロットル（連打防止）** を入れています。手動の「更新を確認」ボタン時は `manual: true` でスロットルを無視して即座にチェックします。

#### ④ iOS Safari でも確実にリロードする三重の安全策（70〜74, 123〜143, 215〜218行目）
「更新」ボタン押下後、以下のいずれかが最初に発火した時点で `reloadOnce()` により1回だけリロードします。
1. `navigator.serviceWorker` の `controllerchange` イベント（標準ルート）
2. `waitingWorker` の `statechange` で `state === 'activated'`（iOS で `controllerchange` が発火しない端末対策）
3. `setTimeout(reloadOnce, 2000)`（万が一どちらも発火しない環境への最終フォールバック）

#### ⑤ 稼働バージョンの表示（89〜103行目）
- `requestActiveVersion()` が `MessageChannel` を作成し、稼働中の SW へ `{ action: 'getVersion' }` を送信して返答された `v23` を `#sw-version` に表示します。これにより、開発ツールが使えないスマホ実機でも「いま何番が動いているか」を目視確認できます。

#### ⑥ インストールプロンプト制御（249〜274行目）
- Chrome / Edge 等で発生する `beforeinstallprompt` イベントを保留し、独自の「アプリをインストール」ボタンから任意のタイミングでプロンプトを表示します（※iOS Safari はこのイベントに非対応のため、ボタンは表示されず「共有 → ホーム画面に追加」で追加します）。

---

## 4. 日常のアップデート手順（チェックリスト）

プログラムやデータを修正して公開する際は、以下の順で作業します。

1. 必要なファイル（`index.html`, `style.css`, `script.js` 等）を修正する。
2. `service-worker.js` の 2行目 `APP_VERSION` を 1つ上げる（例：`'v23'` → `'v24'`）。
3. GitHub Pages 等へプッシュ・デプロイする。
4. 公開後 1〜2 分ほど待ってからアプリを開き（またはスマホでアプリに復帰して）、更新バナーが出てフッターの `Ver:` が新しい番号に変わることを確認する。

> **デバッグのコツ（PC Chrome）**  
> DevTools（`F12`）→ `Application` タブ → `Service Workers` で現在の状態（`activated` / `waiting`）を確認でき、`Cache Storage` で保存されているキャッシュ名と中身を直接確認できます。

---

## 5. 他のアプリへそのまま適用する際の問題点と注意点【重要】

本アプリの `index.html`（PWA部分）と `service-worker.js` を他のアプリへ流用する場合、**`APP_VERSION` と `CACHE_NAME` を変えるだけでは致命的な問題が起きるケースがあります**。以下6点を必ず確認・調整してください。

### 🚨 問題1（最重要）：同じドメイン（GitHub Pages）の別アプリのキャッシュを消さないようにする

`Cache Storage` はアプリごと（パスごと）ではなく **ドメイン（オリジン）単位** で共有されます。  
例えば、以下のアプリはすべて同じオリジン `https://hidekitakazawa.github.io` 上にあります。

- `https://hidekitakazawa.github.io/youZhonggyoMenu/`
- `https://hidekitakazawa.github.io/youzhongguo4Taku/`
- `https://hidekitakazawa.github.io/youZhongguoHuihua/`

もし `activate` イベントで `if (cacheName !== CACHE_NAME)` のように全削除していると、**アプリAを更新した瞬間に、同じドメイン上のアプリB・アプリCのキャッシュまで丸ごと削除してしまいます**。

#### ✅ 対策（本アプリ `v24` 以降に適用済み）：`CACHE_PREFIX` をアプリ固有にする

本アプリの `service-worker.js` はすでに `CACHE_PREFIX` 方式に対応済みです。他アプリへコピーするときは、**`CACHE_PREFIX` を必ずそのアプリ固有の名前に書き換えてください**。

```javascript
const APP_VERSION = 'v1';
const CACHE_PREFIX = 'youzhongguo-4taku-'; // ★アプリごとに固有の接頭辞にする
const CACHE_NAME = `${CACHE_PREFIX}${APP_VERSION}`;

// activate イベント内（本アプリ実装済み）
if (cacheName.startsWith(CACHE_PREFIX) && cacheName !== CACHE_NAME) {
  console.log(`[SW ${APP_VERSION}] Deleting old cache:`, cacheName);
  return caches.delete(cacheName);
}
```

---

### ⚠️ 問題2：`CORE_URLS` に存在しないファイルが1つでもあると更新が丸ごと失敗する

`install` イベントでは `CORE_URLS` に記載されたすべてのファイルを `fetch` します。  
他のアプリで例えば `script.js` ではなく `main.js` だったり、`icons/icon-192x192.png` のファイル名が違ったりして **1つでも 404 エラーになると、`install` 全体が失敗して新バージョンが一切検知・適用されなくなります**。

- **対策**：流用先のアプリに実在するファイルパスに合わせて `CORE_URLS` を必ず書き換えてください。

---

### ⚠️ 問題3：外部データファイル（`.json` / `.csv` / `.txt` 等）を使うアプリのキャッシュ戦略

現在の `isCoreAssetRequest()` は `.html`, `.css`, `.js`, `manifest.json` だけをネットワークファーストにしています。  
もし他のアプリ（4択クイズや文法・会話アプリなど）が問題データを `questions.json` や `words.csv` 等の別ファイルから `fetch` している場合、今のままだと **キャッシュファースト（古いデータを優先）** 扱いになり、問題を修正してもスマホに反映されません。

- **対策**：データファイルを使うアプリでは `isCoreAssetRequest()` に拡張子を追加してください。

```javascript
function isCoreAssetRequest(request, url) {
  if (request.mode === 'navigate') return true;
  const pathname = url.pathname;
  return (
    pathname.endsWith('/') ||
    pathname.endsWith('.html') ||
    pathname.endsWith('.css') ||
    pathname.endsWith('.js') ||
    pathname.endsWith('.json') || // ★JSONデータを使う場合
    pathname.endsWith('.csv')     // ★CSVデータを使う場合
  );
}
```

---

### ⚠️ 問題4：`index.html` の UI 要素と `style.css` の移植漏れ

`index.html` のスクリプトは以下の要素・CSS とセットで機能します。

- **必須要素**：`#update-notification`、`#update-button`（これらが無いと更新通知が出ません）
- **任意だが推奨**：`#sw-version`、`#check-update-button`、`#update-status`、`#install-button`
- **必須 CSS**：`.update-notification`（特に `display: none; position: fixed; ...` を入れ忘れると、通常時から通知バーが表示されっぱなしになります）

---

### ⚠️ 問題5：`manifest.json` の `scope` / `start_url` とホスティング先の制約

1. **GitHub Pages のサブパス運用**：`manifest.json` の `start_url` と `scope` は必ず相対パス（`"./index.html"`, `"./"`）にしてください。`"/index.html"` や `"/"` になっていると、同じドメインの別アプリと衝突します。
2. **Google Apps Script（GAS）製アプリは対象外**：GAS の Web アプリ（`script.google.com/macros/s/.../exec`）はサンドボックス化された iframe 内で動作するため、Service Worker を登録できません。本仕組みが適用できるのは **GitHub Pages 等で直接ホストしている静的 Web アプリ** です。

---

### ⚠️ 問題6：既存スマホ端末への「初回導入」時の挙動

すでに古い Service Worker（復帰時の `update()` がない版）が入っているスマホ端末では、今回の新しい `index.html` を取り込む **最初の1回だけ**、以下の操作が必要です。

- ホーム画面の PWA を一度タスク終了（スワイプで閉じる）して開き直す、またはブラウザで再読み込みする。

一度新しい `index.html` が取り込まれれば、その次のバージョンアップからは Android / iPhone でもアプリを開き直すだけで自動的に更新を検知できるようになります。
