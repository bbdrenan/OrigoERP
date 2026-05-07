import AsyncStorage from '@react-native-async-storage/async-storage';
import { createBackup } from './backup-service';

/**
 * Agendador de Backup Automatico
 * 
 * Responsavel por:
 * - Agendar backups periodicos
 * - Executar backups em intervalos regulares
 * - Gerenciar status do agendador
 * - Permitir pausar/retomar backups
 */

export interface BackupScheduleConfig {
  enabled: boolean;
  intervalMinutes: number;
  maxBackupsPerDay: number;
  lastBackupTime: number | null;
  nextBackupTime: number | null;
}

const BACKUP_CONFIG_KEY = 'backup_schedule_config';
const DEFAULT_CONFIG: BackupScheduleConfig = {
  enabled: true,
  intervalMinutes: 60,
  maxBackupsPerDay: 4,
  lastBackupTime: null,
  nextBackupTime: null,
};

let backupInterval: ReturnType<typeof setInterval> | null = null;

/**
 * Inicializar agendador de backup
 */
export async function initializeBackupScheduler(userId: string): Promise<void> {
  try {
    // Verificar se backup está configurado
    const endpoint = process.env.EXPO_PUBLIC_SPACES_ENDPOINT;
    if (!endpoint) {
      console.warn('Backup nao configurado. Configure as variaveis de ambiente.');
      return;
    }

    const config = await getBackupConfig();

    if (!config.enabled) {
      console.log('Agendador de backup desabilitado');
      return;
    }

    const now = Date.now();
    const nextBackupTime = config.lastBackupTime
      ? config.lastBackupTime + config.intervalMinutes * 60 * 1000
      : now;

    if (nextBackupTime <= now) {
      console.log('Executando backup imediato...');
      await createBackup(userId);
      await updateBackupConfig({ lastBackupTime: now, nextBackupTime: now + config.intervalMinutes * 60 * 1000 });
    }

    startBackupScheduler(userId, config);

    console.log('Agendador de backup inicializado');
  } catch (error) {
    console.error('Erro ao inicializar agendador:', error);
  }
}

/**
 * Iniciar agendador de backup
 */
function startBackupScheduler(userId: string, config: BackupScheduleConfig): void {
  if (backupInterval) {
    clearInterval(backupInterval);
  }

  backupInterval = setInterval(async () => {
    try {
      const currentConfig = await getBackupConfig();

      if (!currentConfig.enabled) {
        console.log('Agendador de backup pausado');
        return;
      }

      const now = Date.now();
      const today = new Date(now).toDateString();
      const lastBackupDate = currentConfig.lastBackupTime
        ? new Date(currentConfig.lastBackupTime).toDateString()
        : null;

      if (today === lastBackupDate) {
        const backupsToday = await countBackupsToday();
        if (backupsToday >= currentConfig.maxBackupsPerDay) {
          console.log(`Limite de backups por dia atingido (${backupsToday}/${currentConfig.maxBackupsPerDay})`);
          return;
        }
      }

      console.log('Executando backup agendado...');
      await createBackup(userId);
      await updateBackupConfig({
        lastBackupTime: now,
        nextBackupTime: now + currentConfig.intervalMinutes * 60 * 1000,
      });
    } catch (error) {
      console.error('Erro no backup agendado:', error);
    }
  }, config.intervalMinutes * 60 * 1000);
}

/**
 * Parar agendador de backup
 */
export function stopBackupScheduler(): void {
  if (backupInterval) {
    clearInterval(backupInterval);
    backupInterval = null;
    console.log('Agendador de backup parado');
  }
}

/**
 * Obter configuracao de backup
 */
export async function getBackupConfig(): Promise<BackupScheduleConfig> {
  try {
    const config = await AsyncStorage.getItem(BACKUP_CONFIG_KEY);
    return config ? JSON.parse(config) : DEFAULT_CONFIG;
  } catch (error) {
    console.error('Erro ao obter configuracao:', error);
    return DEFAULT_CONFIG;
  }
}

/**
 * Atualizar configuracao de backup
 */
export async function updateBackupConfig(updates: Partial<BackupScheduleConfig>): Promise<void> {
  try {
    const current = await getBackupConfig();
    const updated = { ...current, ...updates };
    await AsyncStorage.setItem(BACKUP_CONFIG_KEY, JSON.stringify(updated));
  } catch (error) {
    console.error('Erro ao atualizar configuracao:', error);
  }
}

/**
 * Habilitar/desabilitar agendador
 */
export async function setBackupSchedulerEnabled(enabled: boolean): Promise<void> {
  await updateBackupConfig({ enabled });
  console.log(`${enabled ? 'Agendador habilitado' : 'Agendador desabilitado'}`);
}

/**
 * Alterar intervalo de backup
 */
export async function setBackupInterval(intervalMinutes: number): Promise<void> {
  if (intervalMinutes < 5) {
    console.warn('Intervalo minimo e 5 minutos');
    return;
  }

  await updateBackupConfig({ intervalMinutes });
  console.log(`Intervalo de backup alterado para ${intervalMinutes} minutos`);

  stopBackupScheduler();
}

/**
 * Contar backups de hoje
 */
async function countBackupsToday(): Promise<number> {
  try {
    const config = await getBackupConfig();
    if (!config.lastBackupTime) return 0;

    const today = new Date().toDateString();
    const lastBackupDate = new Date(config.lastBackupTime).toDateString();

    return today === lastBackupDate ? 1 : 0;
  } catch (error) {
    console.error('Erro ao contar backups:', error);
    return 0;
  }
}

/**
 * Forcar backup imediato
 */
export async function forceBackupNow(userId: string): Promise<boolean> {
  try {
    console.log('Forcando backup imediato...');
    const result = await createBackup(userId);

    if (result) {
      const now = Date.now();
      const config = await getBackupConfig();
      await updateBackupConfig({
        lastBackupTime: now,
        nextBackupTime: now + config.intervalMinutes * 60 * 1000,
      });
      return true;
    }

    return false;
  } catch (error) {
    console.error('Erro ao forcar backup:', error);
    return false;
  }
}
