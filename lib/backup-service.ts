/**
 * Serviço de Backup Automático Diário com DigitalOcean Spaces
 * Faz backup dos dados do app para DigitalOcean Spaces
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { digitalOceanSpaces } from './digitalocean-spaces-client';

const BACKUP_CONFIG_KEY = 'origo_backup_config';
const BACKUP_HISTORY_KEY = 'origo_backup_history';

export interface BackupConfig {
  enabled: boolean;
  lastBackupTime: string | null;
  backupInterval: number; // em milissegundos
  autoBackupEnabled: boolean;
  maxBackups: number; // número máximo de backups a manter
}

export interface BackupRecord {
  id: string;
  timestamp: string;
  url: string;
  size: number;
  status: 'success' | 'failed';
  error?: string;
}

const DEFAULT_CONFIG: BackupConfig = {
  enabled: true,
  lastBackupTime: null,
  backupInterval: 24 * 60 * 60 * 1000, // 24 horas
  autoBackupEnabled: true,
  maxBackups: 10,
};

/**
 * Obtém configuração de backup
 */
export async function getBackupConfig(): Promise<BackupConfig> {
  try {
    const config = await AsyncStorage.getItem(BACKUP_CONFIG_KEY);
    return config ? JSON.parse(config) : DEFAULT_CONFIG;
  } catch (error) {
    console.error('Erro ao obter config de backup:', error);
    return DEFAULT_CONFIG;
  }
}

/**
 * Salva configuração de backup
 */
export async function saveBackupConfig(config: Partial<BackupConfig>): Promise<void> {
  try {
    const current = await getBackupConfig();
    const updated = { ...current, ...config };
    await AsyncStorage.setItem(BACKUP_CONFIG_KEY, JSON.stringify(updated));
  } catch (error) {
    console.error('Erro ao salvar config de backup:', error);
    throw error;
  }
}

/**
 * Obtém histórico de backups
 */
export async function getBackupHistory(): Promise<BackupRecord[]> {
  try {
    const history = await AsyncStorage.getItem(BACKUP_HISTORY_KEY);
    return history ? JSON.parse(history) : [];
  } catch (error) {
    console.error('Erro ao obter histórico de backup:', error);
    return [];
  }
}

/**
 * Adiciona registro de backup ao histórico
 */
export async function addBackupRecord(record: BackupRecord): Promise<void> {
  try {
    const history = await getBackupHistory();
    history.push(record);
    
    // Manter apenas os últimos N backups
    const config = await getBackupConfig();
    if (history.length > config.maxBackups) {
      history.splice(0, history.length - config.maxBackups);
    }
    
    await AsyncStorage.setItem(BACKUP_HISTORY_KEY, JSON.stringify(history));
  } catch (error) {
    console.error('Erro ao adicionar registro de backup:', error);
    throw error;
  }
}

/**
 * Coleta todos os dados do app para backup
 */
export async function collectAppData(): Promise<any> {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const data: Record<string, any> = {};

    for (const key of keys) {
      if (!key.startsWith('origo_backup') && !key.startsWith('origo_auth')) {
        const value = await AsyncStorage.getItem(key);
        if (value) {
          try {
            data[key] = JSON.parse(value);
          } catch {
            data[key] = value;
          }
        }
      }
    }

    return {
      appData: data,
      timestamp: new Date().toISOString(),
      version: '1.0',
    };
  } catch (error) {
    console.error('Erro ao coletar dados do app:', error);
    throw error;
  }
}

/**
 * Faz backup dos dados do app
 */
export async function performBackup(): Promise<BackupRecord> {
  const backupId = `backup-${Date.now()}`;
  
  try {
    console.log('[Backup] Iniciando backup:', backupId);

    // Coletar dados
    const appData = await collectAppData();

    // Fazer backup no DigitalOcean
    const backupUrl = await digitalOceanSpaces.backup(appData, 'origo-app');

    const record: BackupRecord = {
      id: backupId,
      timestamp: new Date().toISOString(),
      url: backupUrl,
      size: JSON.stringify(appData).length,
      status: 'success',
    };

    // Adicionar ao histórico
    await addBackupRecord(record);

    // Atualizar última hora de backup
    await saveBackupConfig({ lastBackupTime: new Date().toISOString() });

    console.log('[Backup] Backup concluído com sucesso:', backupId);
    return record;
  } catch (error: any) {
    console.error('[Backup] Erro ao fazer backup:', error);

    const record: BackupRecord = {
      id: backupId,
      timestamp: new Date().toISOString(),
      url: '',
      size: 0,
      status: 'failed',
      error: error.message,
    };

    await addBackupRecord(record);
    throw error;
  }
}

/**
 * Verifica se é hora de fazer backup automático
 */
export async function shouldPerformAutoBackup(): Promise<boolean> {
  try {
    const config = await getBackupConfig();

    if (!config.enabled || !config.autoBackupEnabled) {
      return false;
    }

    if (!config.lastBackupTime) {
      return true; // Nunca foi feito backup
    }

    const lastBackup = new Date(config.lastBackupTime).getTime();
    const now = Date.now();
    const timeSinceLastBackup = now - lastBackup;

    return timeSinceLastBackup >= config.backupInterval;
  } catch (error) {
    console.error('Erro ao verificar se deve fazer backup:', error);
    return false;
  }
}

/**
 * Restaura dados de um backup
 */
export async function restoreFromBackup(backupUrl: string): Promise<void> {
  try {
    console.log('[Restore] Iniciando restauração de:', backupUrl);

    // Baixar dados do backup
    const backupData = await digitalOceanSpaces.restore(backupUrl);

    // Restaurar dados no AsyncStorage
    if (backupData.appData) {
      for (const [key, value] of Object.entries(backupData.appData)) {
        await AsyncStorage.setItem(key, JSON.stringify(value));
      }
    }

    console.log('[Restore] Restauração concluída com sucesso');
  } catch (error) {
    console.error('[Restore] Erro ao restaurar backup:', error);
    throw error;
  }
}

/**
 * Deleta um backup do histórico e do DigitalOcean
 */
export async function deleteBackup(backupId: string): Promise<void> {
  try {
    const history = await getBackupHistory();
    const backup = history.find((b) => b.id === backupId);

    if (!backup) {
      throw new Error('Backup não encontrado');
    }

    // Deletar do DigitalOcean
    const filePath = backup.url.split('.com/')[1];
    if (filePath) {
      await digitalOceanSpaces.delete(filePath);
    }

    // Remover do histórico
    const updatedHistory = history.filter((b) => b.id !== backupId);
    await AsyncStorage.setItem(BACKUP_HISTORY_KEY, JSON.stringify(updatedHistory));

    console.log('[Backup] Backup deletado:', backupId);
  } catch (error) {
    console.error('[Backup] Erro ao deletar backup:', error);
    throw error;
  }
}

/**
 * Limpa backups antigos mantendo apenas os últimos N
 */
export async function cleanupOldBackups(): Promise<void> {
  try {
    const config = await getBackupConfig();
    const history = await getBackupHistory();

    if (history.length > config.maxBackups) {
      const backupsToDelete = history.slice(0, history.length - config.maxBackups);

      for (const backup of backupsToDelete) {
        try {
          await deleteBackup(backup.id);
        } catch (error) {
          console.error('[Backup] Erro ao deletar backup antigo:', error);
        }
      }
    }
  } catch (error) {
    console.error('[Backup] Erro ao limpar backups antigos:', error);
  }
}

export const backupService = {
  getConfig: getBackupConfig,
  saveConfig: saveBackupConfig,
  getHistory: getBackupHistory,
  addRecord: addBackupRecord,
  collectData: collectAppData,
  performBackup,
  shouldAutoBackup: shouldPerformAutoBackup,
  restore: restoreFromBackup,
  delete: deleteBackup,
  cleanup: cleanupOldBackups,
};
