/**
 * Cliente para DigitalOcean Spaces usando Token de API
 * Permite fazer upload, download e backup de arquivos
 */

import axios from 'axios';

// Configurações do DigitalOcean Spaces
const DO_SPACES_NAME = process.env.EXPO_PUBLIC_DO_SPACES_NAME || '';
const DO_SPACES_REGION = process.env.EXPO_PUBLIC_DO_SPACES_REGION || 'sfo3';
const DO_SPACES_TOKEN = process.env.EXPO_PUBLIC_DO_SPACES_TOKEN || '';
const DO_SPACES_ENDPOINT = process.env.EXPO_PUBLIC_DO_SPACES_ENDPOINT || '';

/**
 * Verifica se as credenciais do DigitalOcean estão configuradas
 */
export function isDigitalOceanConfigured(): boolean {
  return !!(DO_SPACES_NAME && DO_SPACES_TOKEN && DO_SPACES_ENDPOINT);
}

/**
 * Cria instância do cliente axios com autenticação
 */
function createSpacesClient() {
  if (!isDigitalOceanConfigured()) {
    throw new Error('DigitalOcean Spaces não está configurado. Verifique as variáveis de ambiente.');
  }

  return axios.create({
    baseURL: DO_SPACES_ENDPOINT,
    headers: {
      'Authorization': `Bearer ${DO_SPACES_TOKEN}`,
      'Content-Type': 'application/octet-stream',
    },
  });
}

/**
 * Faz upload de um arquivo para o DigitalOcean Spaces
 * @param file - Arquivo a ser enviado (File ou Blob)
 * @param path - Caminho no Spaces (ex: 'uploads/', 'backups/')
 * @param fileName - Nome do arquivo (opcional, usa nome do file se não fornecido)
 * @returns URL pública do arquivo
 */
export async function uploadToSpaces(
  file: File | Blob,
  path: string = 'uploads/',
  fileName?: string
): Promise<string> {
  if (!isDigitalOceanConfigured()) {
    throw new Error('DigitalOcean Spaces não está configurado');
  }

  try {
    const client = createSpacesClient();

    // Gerar nome único para o arquivo
    const timestamp = Date.now();
    const actualFileName = fileName || (file as any).name || `file-${timestamp}`;
    const fullPath = `${path}${timestamp}-${actualFileName}`;

    // Fazer upload
    await client.put(fullPath, file, {
      headers: {
        'Content-Type': (file as any).type || 'application/octet-stream',
      },
    });

    // Retornar URL pública do arquivo
    return `${DO_SPACES_ENDPOINT}/${fullPath}`;
  } catch (error: any) {
    console.error('Erro ao fazer upload para DigitalOcean Spaces:', error.message);
    throw new Error(`Falha ao fazer upload: ${error.message}`);
  }
}

/**
 * Faz download de um arquivo do DigitalOcean Spaces
 * @param filePath - Caminho completo do arquivo (ex: 'uploads/123-file.txt')
 * @returns Conteúdo do arquivo como Blob
 */
export async function downloadFromSpaces(filePath: string): Promise<Blob> {
  if (!isDigitalOceanConfigured()) {
    throw new Error('DigitalOcean Spaces não está configurado');
  }

  try {
    const client = createSpacesClient();
    const response = await client.get(filePath, {
      responseType: 'blob',
    });

    return response.data;
  } catch (error: any) {
    console.error('Erro ao fazer download do DigitalOcean Spaces:', error.message);
    throw new Error(`Falha ao fazer download: ${error.message}`);
  }
}

/**
 * Deleta um arquivo do DigitalOcean Spaces
 * @param filePath - Caminho completo do arquivo
 */
export async function deleteFromSpaces(filePath: string): Promise<void> {
  if (!isDigitalOceanConfigured()) {
    throw new Error('DigitalOcean Spaces não está configurado');
  }

  try {
    const client = createSpacesClient();
    await client.delete(filePath);
  } catch (error: any) {
    console.error('Erro ao deletar arquivo do DigitalOcean Spaces:', error.message);
    throw new Error(`Falha ao deletar: ${error.message}`);
  }
}

/**
 * Faz backup de dados para o DigitalOcean Spaces
 * @param data - Dados a serem salvos (será convertido para JSON)
 * @param backupName - Nome do backup (ex: 'dados-vendas')
 * @returns URL do backup
 */
export async function backupToSpaces(data: any, backupName: string): Promise<string> {
  if (!isDigitalOceanConfigured()) {
    throw new Error('DigitalOcean Spaces não está configurado');
  }

  try {
    const client = createSpacesClient();

    // Converter dados para JSON
    const jsonData = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonData], { type: 'application/json' });

    // Criar arquivo com timestamp
    const timestamp = new Date().toISOString().split('T')[0];
    const fileName = `backups/${backupName}-${timestamp}.json`;

    // Fazer upload
    await client.put(fileName, blob, {
      headers: {
        'Content-Type': 'application/json',
      },
    });

    return `${DO_SPACES_ENDPOINT}/${fileName}`;
  } catch (error: any) {
    console.error('Erro ao fazer backup para DigitalOcean Spaces:', error.message);
    throw new Error(`Falha ao fazer backup: ${error.message}`);
  }
}

/**
 * Restaura dados de um backup do DigitalOcean Spaces
 * @param backupUrl - URL do backup
 * @returns Dados restaurados
 */
export async function restoreFromSpaces(backupUrl: string): Promise<any> {
  try {
    const response = await axios.get(backupUrl);
    return response.data;
  } catch (error: any) {
    console.error('Erro ao restaurar backup do DigitalOcean Spaces:', error.message);
    throw new Error(`Falha ao restaurar backup: ${error.message}`);
  }
}

/**
 * Gera URL pública para um arquivo
 * @param filePath - Caminho do arquivo
 * @returns URL pública
 */
export function getPublicUrl(filePath: string): string {
  if (!isDigitalOceanConfigured()) {
    throw new Error('DigitalOcean Spaces não está configurado');
  }

  return `${DO_SPACES_ENDPOINT}/${filePath}`;
}

/**
 * Verifica se um arquivo existe no Spaces
 * @param filePath - Caminho do arquivo
 * @returns true se existe, false caso contrário
 */
export async function fileExistsInSpaces(filePath: string): Promise<boolean> {
  if (!isDigitalOceanConfigured()) {
    throw new Error('DigitalOcean Spaces não está configurado');
  }

  try {
    const client = createSpacesClient();
    await client.head(filePath);
    return true;
  } catch (error: any) {
    if (error.response?.status === 404) {
      return false;
    }
    throw error;
  }
}

/**
 * Testa a conexão com DigitalOcean Spaces
 * @returns true se conectado com sucesso
 */
export async function testConnection(): Promise<boolean> {
  if (!isDigitalOceanConfigured()) {
    console.warn('DigitalOcean Spaces não está configurado');
    return false;
  }

  try {
    const client = createSpacesClient();
    
    // Tentar criar um arquivo de teste
    const testData = JSON.stringify({ test: true, timestamp: new Date().toISOString() });
    const blob = new Blob([testData], { type: 'application/json' });
    
    const testPath = `.test-connection-${Date.now()}.json`;
    await client.put(testPath, blob);
    
    // Deletar arquivo de teste
    await client.delete(testPath);
    
    console.log('✅ Conexão com DigitalOcean Spaces estabelecida com sucesso!');
    return true;
  } catch (error: any) {
    console.error('❌ Falha ao conectar com DigitalOcean Spaces:', error.message);
    return false;
  }
}

// Exportar como objeto para facilitar importação
export const digitalOceanSpaces = {
  isConfigured: isDigitalOceanConfigured,
  upload: uploadToSpaces,
  download: downloadFromSpaces,
  delete: deleteFromSpaces,
  backup: backupToSpaces,
  restore: restoreFromSpaces,
  getPublicUrl,
  fileExists: fileExistsInSpaces,
  testConnection,
};
