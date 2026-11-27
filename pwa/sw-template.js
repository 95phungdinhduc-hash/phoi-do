/* Service worker của Phối Đồ — được sinh tự động khi build (xem vite.config.ts). */
const VERSION = '__VERSION__'
const CACHE = 'phoi-do-' + VERSION
const PRECACHE = __PRECACHE__

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('phoi-do-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

/** Mở trang: ưu tiên mạng (để luôn có bản mới), mạng chậm quá 3 giây hoặc mất mạng thì dùng bản đã lưu. */
async function handleNavigation(request) {
  const cache = await caches.open(CACHE)
  try {
    const network = fetch(request)
    const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 3000))
    const response = await Promise.race([network, timeout])
    if (response && response.ok) cache.put('/', response.clone())
    return response
  } catch {
    const cached = await cache.match('/', { ignoreVary: true })
    if (cached) return cached
    return fetch(request)
  }
}

/** Icon, manifest… (tên file không đổi khi cập nhật): lấy bản mới nếu có mạng, mất mạng thì dùng bản đã lưu. */
async function handleFresh(request) {
  const cache = await caches.open(CACHE)
  try {
    const response = await fetch(request)
    if (response.ok) cache.put(request, response.clone())
    return response
  } catch (err) {
    const cached = await cache.match(request, { ignoreVary: true })
    if (cached) return cached
    throw err
  }
}

/** File trong /assets/ (tên có mã băm, không bao giờ đổi nội dung): dùng bản đã lưu nếu có. */
async function handleAsset(request) {
  const cache = await caches.open(CACHE)
  // ignoreVary: máy chủ có thể gửi "Vary: Origin", còn file JS dạng module lại gửi kèm Origin
  // → nếu không bỏ qua Vary thì sẽ không tìm thấy bản đã lưu khi mất mạng.
  const cached = await cache.match(request, { ignoreVary: true })
  if (cached) return cached
  const response = await fetch(request)
  if (response.ok) cache.put(request, response.clone())
  return response
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  if (request.mode === 'navigate') {
    event.respondWith(handleNavigation(request))
  } else if (url.pathname.startsWith('/assets/')) {
    event.respondWith(handleAsset(request))
  } else {
    event.respondWith(handleFresh(request))
  }
})
