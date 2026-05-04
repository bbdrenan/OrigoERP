import AsyncStorage from '@react-native-async-storage/async-storage';
import { BusinessState } from '@/lib/business-context';

const BACKUP_KEY = 'reluiz_cloud_backup';
const LAST_BACKUP_KEY = 'reluiz_last_backup_time';

export function useCloudBackup() {
  const createBackup = async (state: BusinessState): Promise<boolean> => {
    try {
      const backup = {
        data: state,
        timestamp: new Date().toISOString(),
        version: '1.0',
      };

      await AsyncStorage.setItem(BACKUP_KEY, JSON.stringify(backup));
      await AsyncStorage.setItem(LAST_BACKUP_KEY, new Date().toISOString());

      return true;
    } catch (error) {
      console.error('Erro ao criar backup:', error);
      return false;
    }
  };

  const restoreBackup = async (): Promise<BusinessState | null> => {
    try {
      const backupData = await AsyncStorage.getItem(BACKUP_KEY);
      if (!backupData) return null;

      const backup = JSON.parse(backupData);
      return backup.data;
    } catch (error) {
      console.error('Erro ao restaurar backup:', error);
      return null;
    }
  };

  const getLastBackupTime = async (): Promise<Date | null> => {
    try {
      const lastBackupTime = await AsyncStorage.getItem(LAST_BACKUP_KEY);
      if (!lastBackupTime) return null;

      return new Date(lastBackupTime);
    } catch (error) {
      console.error('Erro ao obter hora do último backup:', error);
      return null;
    }
  };

  const deleteBackup = async (): Promise<boolean> => {
    try {
      await AsyncStorage.removeItem(BACKUP_KEY);
      await AsyncStorage.removeItem(LAST_BACKUP_KEY);
      return true;
    } catch (error) {
      console.error('Erro ao deletar backup:', error);
      return false;
    }
  };

  const exportBackupAsJSON = async (): Promise<string | null> => {
    try {
      const backupData = await AsyncStorage.getItem(BACKUP_KEY);
      if (!backupData) return null;

      const backup = JSON.parse(backupData);
      return JSON.stringify(backup, null, 2);
    } catch (error) {
      console.error('Erro ao exportar backup:', error);
      return null;
    }
  };

  return {
    createBackup,
    restoreBackup,
    getLastBackupTime,
    deleteBackup,
    exportBackupAsJSON,
  };
}
