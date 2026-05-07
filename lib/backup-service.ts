import AWS from 'aws-sdk';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { gzip } from 'zlib';
import { promisify } from 'util';

/**
 * Serviço de Backup com DigitalOcean Spaces
 * 
 * Responsável por:
 * - Criar backups comprimidos dos dados locais
 * - Fazer upload para DigitalOcean Spaces
 * - Listar backups disponíveis
 * - Restaurar dados de backups anteriores
 */

const gzipAsync = promisify(gzip);

// Configurar cliente S3 para DigitalOcean Spaces
const spacesEndpoint = new AWS.Endpoint(process.env.EXPO_PUBLIC_SPACES_ENDPOINT || '');
const s3 = new AWS.S3({
  endpoint: spacesEndpoint,
  accessKeyId: process.env.EXPO_PUBLIC_SPACES_ACCESS_KEY || '',
  secretAccessKey: process.env.EXPO_PUBLIC_SPACES_SECRET_KEY || '',
  region: 'nyc3',
  s3ForcePathStyle: false,
});

export interface BackupMetadata {
  id: string;
  userId: string;
  timestamp: number;
  size: number;
  status: 'success' | 'failed';
  error?: string;
}

export interface BackupData {
  products: any[];
  sales: any[];
  customers: any[];
  expenses: any[];
  timestamp: number;
}

const BACKUP_METADATA_KEY = 'backup_metadata';
const BACKUP_HISTORY_KEY = 'backup_history';

/**
 * Criar backup dos dados locais
 */
export async function createBackup(userId: string): Promise<BackupMetadata | null> {
  try {
    console.log('🔄 Iniciando backup...');

    // Obter dados locais
    const backupData = await getLocalData();

    // Converter para JSON
    const jsonData = JSON.stringify(backupData);

    // Comprimir com gzip
    const compressed = await gzipAsync(jsonData);

    // Gerar ID do backup
    const backupId = `backup-${userId}-${Date.now()}`;
    const key = `backups/${userId}/${backupId}.json.gz`;

    // Upload para DigitalOcean Spaces
    const result = await s3
      .putObject({
        Bucket: process.env.EXPO_PUBLIC_SPACES_BUCKET || 'reluiz-business-backups',
        Key: key,
        Body: compressed,
        ContentType: 'application/gzip',
        Metadata: {
          'user-id': userId,
          'backup-date': new Date().toISOString(),
        },
      })
      .promise();

    const metadata: BackupMetadata = {
      id: backupId,
      userId,
      timestamp: Date.now(),
      size: compressed.length,
      status: 'success',
    };

    // Salvar metadados localmente
    await saveBackupMetadata(metadata);

    console.log(`✅ Backup criado com sucesso: ${backupId} (${formatBytes(compressed.length)})`);
    return metadata;
  } catch (error) {
    console.error('❌ Erro ao criar backup:', error);

    const metadata: BackupMetadata = {
      id: `backup-${userId}-${Date.now()}`,
      userId,
      timestamp: Date.now(),
      size: 0,
      status: 'failed',
      error: String(error),
    };

    await saveBackupMetadata(metadata);
    return null;
  }
}

/**
 * Listar backups disponíveis
 */
export async function listBackups(userId: string): Promise<BackupMetadata[]> {
  try {
    const result = await s3
      .listObjects({
        Bucket: process.env.EXPO_PUBLIC_SPACES_BUCKET || 'reluiz-business-backups',
        Prefix: `backups/${userId}/`,
      })
      .promise();

    if (!result.Contents) {
      return [];
    }

    return result.Contents.map((item) => ({
      id: item.Key?.split('/').pop()?.replace('.json.gz', '') || '',
      userId,
      timestamp: item.LastModified?.getTime() || 0,
      size: item.Size || 0,
      status: 'success' as const,
    })).sort((a, b) => b.timestamp - a.timestamp);
  } catch (error) {
    console.error('❌ Erro ao listar backups:', error);
    return [];
  }
}

/**
 * Restaurar dados de um backup
 */
export async function restoreBackup(userId: string, backupId: string): Promise<BackupData | null> {
  try {
    console.log(`🔄 Restaurando backup: ${backupId}...`);

    const key = `backups/${userId}/${backupId}.json.gz`;

    // Download do backup
    const result = await s3
      .getObject({
        Bucket: process.env.EXPO_PUBLIC_SPACES_BUCKET || 'reluiz-business-backups',
        Key: key,
      })
      .promise();

    if (!result.Body) {
      throw new Error('Backup vazio');
    }

    // Descomprimir
    const decompressed = await promisify(require('zlib').gunzip)(result.Body as Buffer);
    const data: BackupData = JSON.parse(decompressed.toString());

    console.log(`✅ Backup restaurado com sucesso`);
    return data;
  } catch (error) {
    console.error('❌ Erro ao restaurar backup:', error);
    return null;
  }
}

/**
 * Deletar um backup
 */
export async function deleteBackup(userId: string, backupId: string): Promise<boolean> {
  try {
    const key = `backups/${userId}/${backupId}.json.gz`;

    await s3
      .deleteObject({
        Bucket: process.env.EXPO_PUBLIC_SPACES_BUCKET || 'reluiz-business-backups',
        Key: key,
      })
      .promise();

    console.log(`✅ Backup deletado: ${backupId}`);
    return true;
  } catch (error) {
    console.error('❌ Erro ao deletar backup:', error);
    return false;
  }
}

/**
 * Obter último backup bem-sucedido
 */
export async function getLastBackup(userId: string): Promise<BackupMetadata | null> {
  try {
    const backups = await listBackups(userId);
    const successfulBackups = backups.filter((b) => b.status === 'success');

    if (successfulBackups.length === 0) {
      return null;
    }

    return successfulBackups[0]; // Já está ordenado por timestamp descendente
  } catch (error) {
    console.error('❌ Erro ao obter último backup:', error);
    return null;
  }
}

/**
 * Obter dados locais para backup
 */
async function getLocalData(): Promise<BackupData> {
  try {
    const products = JSON.parse((await AsyncStorage.getItem('products')) || '[]');
    const sales = JSON.parse((await AsyncStorage.getItem('sales')) || '[]');
    const customers = JSON.parse((await AsyncStorage.getItem('customers')) || '[]');
    const expenses = JSON.parse((await AsyncStorage.getItem('expenses')) || '[]');

    return {
      products,
      sales,
      customers,
      expenses,
      timestamp: Date.now(),
    };
  } catch (error) {
    console.error('❌ Erro ao obter dados locais:', error);
    return {
      products: [],
      sales: [],
      customers: [],
      expenses: [],
      timestamp: Date.now(),
    };
  }
}

/**
 * Salvar metadados do backup localmente
 */
async function saveBackupMetadata(metadata: BackupMetadata): Promise<void> {
  try {
    const history = JSON.parse((await AsyncStorage.getItem(BACKUP_HISTORY_KEY)) || '[]');
    history.push(metadata);

    // Manter apenas os últimos 30 backups
    const recent = history.slice(-30);

    await AsyncStorage.setItem(BACKUP_HISTORY_KEY, JSON.stringify(recent));
  } catch (error) {
    console.error('❌ Erro ao salvar metadados:', error);
  }
}

/**
 * Obter histórico de backups
 */
export async function getBackupHistory(): Promise<BackupMetadata[]> {
  try {
    const history = JSON.parse((await AsyncStorage.getItem(BACKUP_HISTORY_KEY)) || '[]');
    return history.sort((a: BackupMetadata, b: BackupMetadata) => b.timestamp - a.timestamp);
  } catch (error) {
    console.error('❌ Erro ao obter histórico:', error);
    return [];
  }
}

/**
 * Formatar bytes para formato legível
 */
function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Verificar se o serviço está configurado
 */
export function isBackupConfigured(): boolean {
  return !!(
    process.env.EXPO_PUBLIC_SPACES_ENDPOINT &&
    process.env.EXPO_PUBLIC_SPACES_ACCESS_KEY &&
    process.env.EXPO_PUBLIC_SPACES_SECRET_KEY &&
    process.env.EXPO_PUBLIC_SPACES_BUCKET
  );
}
