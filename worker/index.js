/**
 * Cloudflare Worker 入口
 * - /api/* 请求 → 转发到上游 NetEase API 服务
 * - 其他请求 → 由 Workers Static Assets 托管前端
 */

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url)

    // ===== API 代理 =====
    if (url.pathname.startsWith('/api/')) {
      return handleApiProxy(request, url, env)
    }

    // ===== 静态资源（SPA fallback 由 wrangler not_found_handling 处理）=====
    return env.ASSETS.fetch(request)
  },
}

async function handleApiProxy(request, url, env) {
  const apiBase = env.API_BASE_URL

  if (!apiBase) {
    return new Response(
      JSON.stringify({
        code: 503,
        message: 'API_BASE_URL 环境变量未配置，请在 Cloudflare Dashboard 中设置',
      }),
      {
        status: 503,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      }
    )
  }

  // /api/xxx → 上游 /xxx
  const targetPath = url.pathname.slice(4) // 去掉 /api 前缀
  const targetUrl = apiBase.replace(/\/$/, '') + targetPath + url.search

  // 构建转发请求头
  const headers = new Headers()
  const skipHeaders = ['host', 'cf-ray', 'cf-connecting-ip', 'cf-visitor', 'cf-worker']
  for (const [key, value] of request.headers.entries()) {
    if (!skipHeaders.includes(key.toLowerCase())) {
      headers.set(key, value)
    }
  }
  headers.set('Referer', 'https://music.163.com')

  try {
    const response = await fetch(targetUrl, {
      method: request.method,
      headers,
      body: request.method !== 'GET' && request.method !== 'HEAD' ? request.body : undefined,
      redirect: 'follow',
    })

    // 克隆响应并添加 CORS 头
    const newHeaders = new Headers(response.headers)
    newHeaders.set('Access-Control-Allow-Origin', '*')
    newHeaders.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
    newHeaders.set('Access-Control-Allow-Headers', 'Content-Type, Cookie')

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: newHeaders,
    })
  } catch (err) {
    return new Response(
      JSON.stringify({
        code: 502,
        message: '上游 API 请求失败: ' + err.message,
      }),
      {
        status: 502,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      }
    )
  }
}

// 处理 OPTIONS 预检请求
export const onRequestOptions = async () => {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Cookie',
      'Access-Control-Max-Age': '86400',
    },
  })
}
