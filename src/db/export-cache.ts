/**
 * 导出文件缓存 - 用于复用已下载的文件，避免重复导出
 * 使用 IndexedDB 存储，支持大文件
 */
import Dexie, { type Table } from 'dexie';

export interface ExportCacheItem {
  /** 文件 obj_token，作为唯一标识 */
  objToken: string;
  /** 文件内容 */
  blob: Blob;
  /** 文件名（不含扩展名） */
  fileName: string;
  /** 文件扩展名，如 docx、xlsx */
  fileType: string;
  /** 文件夹路径 */
  path: string;
  /** 缓存时间戳 */
  createdAt: number;
}

class ExportCacheDB extends Dexie {
  cache!: Table<ExportCacheItem, string>;

  constructor() {
    super('FeishuExportCache');
    this.version(1).stores({
      cache: 'objToken, createdAt',
    });
  }
}

const db = new ExportCacheDB();

/** 缓存有效期：7 天，超过则重新下载 */
const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * 从缓存获取已导出的文件
 * @param objToken 文件 token
 * @returns 若存在且未过期则返回缓存项，否则返回 null
 */
export async function getExportCache(objToken: string): Promise<ExportCacheItem | null> {
  try {
    const item = await db.cache.get(objToken);
    if (!item) return null;
    if (Date.now() - item.createdAt > CACHE_TTL_MS) {
      await db.cache.delete(objToken);
      return null;
    }
    return item;
  } catch (error) {
    console.warn('[ExportCache] getExportCache error:', error);
    return null;
  }
}

/**
 * 保存导出文件到缓存
 * @param item 缓存项
 */
export async function setExportCache(item: Omit<ExportCacheItem, 'createdAt'>): Promise<void> {
  try {
    await db.cache.put({
      ...item,
      createdAt: Date.now(),
    });
  } catch (error) {
    console.warn('[ExportCache] setExportCache error:', error);
  }
}

/**
 * 清除指定文件的缓存
 * @param objToken 文件 token
 */
export async function clearExportCache(objToken: string): Promise<void> {
  try {
    await db.cache.delete(objToken);
  } catch (error) {
    console.warn('[ExportCache] clearExportCache error:', error);
  }
}

/**
 * 清空所有导出缓存
 */
export async function clearAllExportCache(): Promise<void> {
  try {
    await db.cache.clear();
  } catch (error) {
    console.warn('[ExportCache] clearAllExportCache error:', error);
  }
}
