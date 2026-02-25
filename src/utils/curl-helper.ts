/**
 * 根据请求参数生成可回放的 curl 命令
 * 用于导出失败时记录完整请求，便于调试和手动重试
 */

export interface CurlRequestParams {
  url: string;
  method: string;
  headers: Record<string, string>;
  body: string;
}

function escapeForShell(s: string): string {
  return s.replace(/'/g, "'\\''");
}

/** 占位符，用户替换为实际 Cookie 后即可回放 */
export const COOKIE_PLACEHOLDER = 'COOKIE_PLACEHOLDER';

/**
 * 生成 curl 命令
 * @param params 请求参数
 * @param cookieValue 实际 Cookie 值；若为空则使用 COOKIE_PLACEHOLDER（用户可全局替换后回放）
 */
export function generateCurlCommand(
  params: CurlRequestParams,
  cookieValue?: string
): string {
  const { url, method, headers, body } = params;
  const lines: string[] = ['curl -X ' + method];

  const effectiveCookie = cookieValue || COOKIE_PLACEHOLDER;

  for (const [k, v] of Object.entries(headers)) {
    if (!v) continue;
    const keyLower = k.toLowerCase();
    if (keyLower === 'cookie') continue; // Cookie 单独处理
    lines.push(`  -H '${k}: ${escapeForShell(v)}'`);
  }

  lines.push(`  -H 'Cookie: ${escapeForShell(effectiveCookie)}'`);

  if (body && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
    lines.push(`  -d '${escapeForShell(body)}'`);
  }

  lines.push(`  '${escapeForShell(url)}'`);
  return lines.join(' \\\n');
}
