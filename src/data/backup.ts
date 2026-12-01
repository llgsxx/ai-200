import { db, TABLE_NAMES, type TableName } from './db';

const APP_ID = 'ai-200-study';
const BACKUP_VERSION = 1;

export interface BackupFile {
  app: typeof APP_ID;
  version: number;
  exportedAt: string;
  tables: Record<TableName, unknown[]>;
}

export async function exportBackup(): Promise<BackupFile> {
  const entries = await Promise.all(TABLE_NAMES.map(async (name) => [name, await db.table(name).toArray()] as const));
  return {
    app: APP_ID,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    tables: Object.fromEntries(entries) as Record<TableName, unknown[]>,
  };
}

export function parseBackup(text: string): BackupFile {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('O arquivo não é um JSON válido.');
  }
  const file = data as Partial<BackupFile>;
  if (file?.app !== APP_ID) throw new Error('Este arquivo não é um backup do app de estudo AI-200.');
  if (file.version !== BACKUP_VERSION) throw new Error(`Versão de backup não suportada: ${String(file.version)}.`);
  for (const name of TABLE_NAMES) {
    if (!Array.isArray(file.tables?.[name])) throw new Error(`Backup incompleto: falta a tabela "${name}".`);
  }
  return file as BackupFile;
}

/** Replaces all local progress with the backup content. */
export async function importBackup(file: BackupFile): Promise<void> {
  const tables = TABLE_NAMES.map((name) => db.table(name));
  await db.transaction('rw', tables, async () => {
    for (const name of TABLE_NAMES) {
      await db.table(name).clear();
      await db.table(name).bulkAdd(file.tables[name]);
    }
  });
}

export async function resetAll(): Promise<void> {
  const tables = TABLE_NAMES.map((name) => db.table(name));
  await db.transaction('rw', tables, async () => {
    for (const table of tables) await table.clear();
  });
}

export function downloadJson(data: unknown, filename: string): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
