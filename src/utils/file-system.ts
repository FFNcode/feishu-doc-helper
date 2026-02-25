/**
 * File System Access API 工具
 * 用于将导出文件直接保存到用户选择的本地目录，支持实时可见、断点续传
 * 支持：Chrome 86+、Edge 86+
 */

import type { ExportTaskErrorDetail } from '../types/feishu';

export interface ExportProgressData {
  exportTime: string;
  total: number;
  success: number;
  failed: number;
  cacheReused?: number;
  newlyDownloaded?: number;
  items: Array<{
    objToken: string;
    name: string;
    path: string;
    status: 'success' | 'failed';
    source?: 'cache' | 'download';
    errorMessage?: string;
    /** 失败时的完整错误详情（含 curl 回放命令） */
    errorDetails?: ExportTaskErrorDetail;
    /** 文件 obj_type，便于分析不支持导出的类型 */
    objType?: number;
  }>;
}

/** 是否支持 File System Access API */
export function isFileSystemAccessSupported(): boolean {
  return 'showDirectoryPicker' in window;
}

/**
 * 让用户选择保存目录
 */
export async function showDirectoryPicker(): Promise<FileSystemDirectoryHandle | null> {
  if (!isFileSystemAccessSupported()) {
    throw new Error('当前浏览器不支持选择文件夹，请使用 Chrome 或 Edge 86+');
  }
  try {
    const handle = await (window as any).showDirectoryPicker({
      mode: 'readwrite',
      startIn: 'downloads',
    });
    return handle;
  } catch (err) {
    if ((err as Error).name === 'AbortError') {
      return null;
    }
    throw err;
  }
}

/**
 * 在目录中创建子路径并写入文件
 * @param dirHandle 根目录 handle
 * @param relativePath 相对路径，如 "我的文件夹/广告/文档.docx"
 * @param blob 文件内容
 */
export async function writeFileToFolder(
  dirHandle: FileSystemDirectoryHandle,
  relativePath: string,
  blob: Blob
): Promise<void> {
  const parts = relativePath.split('/').filter(Boolean);
  if (parts.length === 0) return;

  let currentHandle: FileSystemDirectoryHandle = dirHandle;

  for (let i = 0; i < parts.length - 1; i++) {
    const dirName = parts[i];
    currentHandle = await currentHandle.getDirectoryHandle(dirName, { create: true });
  }

  const fileName = parts[parts.length - 1];
  const fileHandle = await currentHandle.getFileHandle(fileName, { create: true });
  const writable = await fileHandle.createWritable();
  await writable.write(blob);
  await writable.close();
}

/**
 * 读取目录中的 导出进度.json
 */
export async function readProgressFile(
  dirHandle: FileSystemDirectoryHandle
): Promise<ExportProgressData | null> {
  try {
    const fileHandle = await dirHandle.getFileHandle('导出进度.json');
    const file = await fileHandle.getFile();
    const text = await file.text();
    return JSON.parse(text) as ExportProgressData;
  } catch {
    return null;
  }
}

/**
 * 写入 导出进度.json 到目录
 */
export async function writeProgressFile(
  dirHandle: FileSystemDirectoryHandle,
  data: ExportProgressData
): Promise<void> {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json',
  });
  await writeFileToFolder(dirHandle, '导出进度.json', blob);
}

/**
 * 获取已成功导出的 obj_token 集合（用于跳过重复下载）
 */
export function getSuccessObjTokens(progress: ExportProgressData): Set<string> {
  const set = new Set<string>();
  for (const item of progress.items) {
    if (item.status === 'success') {
      set.add(item.objToken);
    }
  }
  return set;
}

/**
 * 生成失败记录的 curl 回放文件内容
 * 每个失败项一行注释 + curl 命令，便于批量重试
 */
export function generateFailureReplayContent(progress: ExportProgressData): string {
  const lines: string[] = [
    '# 飞书文档导出 - 失败记录 curl 回放',
    '# 使用前：将 COOKIE_PLACEHOLDER 全局替换为实际 Cookie（浏览器开发者工具 > Application > Cookies > feishu.cn）',
    '# 然后可逐条执行 curl 命令进行重试',
    '',
  ];
  const failedWithDetails = progress.items.filter(
    (i) => i.status === 'failed' && i.errorDetails?.curlCommand
  );
  for (const item of failedWithDetails) {
    const detail = item.errorDetails!;
    lines.push(`# === ${item.name} (${item.path}) ===`);
    lines.push(`# objToken: ${item.objToken}, objType: ${item.objType ?? '?'}`);
    lines.push(`# 失败原因: HTTP ${detail.httpStatus}${detail.apiCode ? `, API code: ${detail.apiCode}` : ''}${detail.apiMsg ? ` - ${detail.apiMsg}` : ''}`);
    lines.push(detail.curlCommand);
    lines.push('');
  }
  return lines.join('\n');
}
