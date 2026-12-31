// キャッシュするファイルの名前とバージョンを定義（更新時はここを上げる）
const APP_VERSION = 'v22';
const CACHE_NAME = `youzhongguo-app-showcase-${APP_VERSION}`;

// キャッシュするコアファイルのリスト
const CORE_URLS = [
  './',
  './index.html',
  './style.css',
  './script.js',
  './manifest.json',
  './icons/icon-192x192.png',
  './icons/icon-512x512.png'
];

// 1. インストール処理
// HTTPキャッシュをバイパス (cache: 'reload') して必ずサーバーから最新ファイルを取得してキャッシュする
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      console.log(`[SW ${APP_VERSION}] Pre-caching core files`);
      await Promise.all(
        CORE_URLS.map(async (url) => {
          const request = new Request(url, { cache: 'reload' });
          const response = await fetch(request);
          if (!response || !response.ok) {
            throw new Error(`Failed to fetch ${url}: ${response ? response.status : 'no response'}`);
          }
          await cache.put(url, response.clone());
        })
      );
    })
  );
});

// ページからのメッセージ処理（即時有効化・バージョン照会）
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

// コアファイル判定（HTML / CSS / JS / manifest）
function isCoreAssetRequest(request, url) {
  if (request.mode === 'navigate') return true;
  const pathname = url.pathname;
  return (
    pathname.endsWith('/') ||
    pathname.endsWith('.html') ||
    pathname.endsWith('.css') ||
    pathname.endsWith('.js') ||
    pathname.endsWith('manifest.json')
  );
}

// 2. フェッチイベントの処理
self.addEventListener('fetch', (event) => {
  const { request } = event;

  // GET 以外や http/https 以外（chrome-extension:// 等）は対象外
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  // 外部オリジン（GAS・他GitHub Pagesなど）はブラウザ標準に任せる
  if (url.origin !== self.location.origin) return;

  // HTML / CSS / JS / manifest はネットワークファースト（cache: 'no-cache'）で統一
  // → HTMLとJS/CSSのバージョン不整合を防ぎ、オンライン時は常に最新を反映
  // ※ navigate モードの Request を new Request(request, init) に渡すと仕様上 TypeError になるため URL 文字列で取得する
  if (isCoreAssetRequest(request, url)) {
    event.respondWith(
      fetch(request.url, { cache: 'no-cache' })
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const responseToCache = networkResponse.clone();
            const cacheKey = request.mode === 'navigate' ? './index.html' : request;
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(cacheKey, responseToCache);
            });
          }
          return networkResponse;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          if (cached) return cached;
          if (request.mode === 'navigate') {
            return caches.match('./index.html');
          }
          throw new Error('Offline and not cached');
        })
    );
    return;
  }

  // 画像・アイコン等の静的アセットはキャッシュファースト
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(request).then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(request, responseToCache);
          });
        }
        return networkResponse;
      });
    })
  );
});

// 3. アクティベート処理（古いキャッシュの削除とクライアント制御の引き継ぎ）
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log(`[SW ${APP_VERSION}] Deleting old cache:`, cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => {
      console.log(`[SW ${APP_VERSION}] Claiming clients.`);
      return self.clients.claim();
    })
  );
});
