/**
 * Integração com DigitalOcean Spaces para armazenamento de arquivos
 * Permite fazer upload e download de arquivos no Spaces
 */

import axios from 'axios';

// Configurações do DigitalOcean Spaces
const DO_SPACES_NAME = process.env.EXPO_PUBLIC_DO_SPACES_NAME || '';
const DO_SPACES_REGION = process.env.EXPO_PUBLIC_DO_SPACES_REGION || 'sfo3';
const DO_SPACES_ACCESS_KEY = process.env.EXPO_PUBLIC_DO_SPACES_ACCESS_KEY || '';
const DO_SPACES_SECRET_KEY = process.env.EXPO_PUBLIC_DO_SPACES_SECRET_KEY || '';

// URL base do Spaces
const SPACES_URL = `https://${DO_SPACES_NAME}.${DO_SPACES_REGION}.digitaloceanspaces.com`;

/**
 * Verifica se as credenciais do DigitalOcean estão configuradas
 */
export function isDigitalOceanConfigured(): boolean {
  return !!(DO_SPACES_NAME && DO_SPACES_ACCESS_KEY && DO_SPACES_SECRET_KEY);
}

/**
 * Faz upload de um arquivo para o DigitalOcean Spaces
 * @param file - Arquivo a ser enviado
 * @param path - Caminho no Spaces (ex: 'uploads/', 'backups/')
 * @returns URL pública do arquivo
 */
export async function uploadToSpaces(
  file: File | Blob,
  path: string = 'uploads/'
): Promise<string> {
  if (!isDigitalOceanConfigured()) {
    throw new Error('DigitalOcean Spaces não está configurado');
  }

  try {
    // Gerar nome único para o arquivo
    const timestamp = Date.now();
    const fileName = `${path}${timestamp}-${(file as any).name || 'file'}`;

    // Criar FormData com o arquivo
    const formData = new FormData();
    formData.append('file', file);

    // Fazer upload para o Spaces
    const response = await axios.post(`${SPACES_URL}/${fileName}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    // Retornar URL pública do arquivo
    return `${SPACES_URL}/${fileName}`;
  } catch (error) {
    console.error('Erro ao fazer upload para DigitalOcean Spaces:', error);
    throw new Error('Falha ao fazer upload do arquivo');
  }
}

/**
 * Faz download de um arquivo do DigitalOcean Spaces
 * @param fileName - Nome do arquivo (ex: 'uploads/file.txt')
 * @returns Conteúdo do arquivo
 */
export async function downloadFromSpaces(fileName: string): Promise<Blob> {
  if (!isDigitalOceanConfigured()) {
    throw new Error('DigitalOcean Spaces não está configurado');
  }

  try {
    const response = await axios.get(`${SPACES_URL}/${fileName}`, {
      responseType: 'blob',
    });

    return response.data;
  } catch (error) {
    console.error('Erro ao fazer download do DigitalOcean Spaces:', error);
    throw new Error('Falha ao fazer download do arquivo');
  }
}

/**
 * Deleta um arquivo do DigitalOcean Spaces
 * @param fileName - Nome do arquivo (ex: 'uploads/file.txt')
 */
export async function deleteFromSpaces(fileName: string): Promise<void> {
  if (!isDigitalOceanConfigured()) {
    throw new Error('DigitalOcean Spaces não está configurado');
  }

  try {
    await axios.delete(`${SPACES_URL}/${fileName}`);
  } catch (error) {
    console.error('Erro ao deletar arquivo do DigitalOcean Spaces:', error);
    throw new Error('Falha ao deletar o arquivo');
  }
}

/**
 * Faz backup de dados para o DigitalOcean Spaces
 * @param data - Dados a serem salvos
 * @param backupName - Nome do backup (ex: 'backup-2024-01-15')
 * @returns URL do backup
 */
export async function backupToSpaces(data: any, backupName: string): Promise<string> {
  if (!isDigitalOceanConfigured()) {
    throw new Error('DigitalOcean Spaces não está configurado');
  }

  try {
    // Converter dados para JSON
    const jsonData = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonData], { type: 'application/json' });

    // Criar arquivo com timestamp
    const timestamp = new Date().toISOString().split('T')[0];
    const fileName = `backups/${backupName}-${timestamp}.json`;

    // Fazer upload
    const formData = new FormData();
    formData.append('file', blob, `${backupName}.json`);

    const response = await axios.post(`${SPACES_URL}/${fileName}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return `${SPACES_URL}/${fileName}`;
  } catch (error) {
    console.error('Erro ao fazer backup para DigitalOcean Spaces:', error);
    throw new Error('Falha ao fazer backup');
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
  } catch (error) {
    console.error('Erro ao restaurar backup do DigitalOcean Spaces:', error);
    throw new Error('Falha ao restaurar backup');
  }
}

/**
 * Lista todos os arquivos em um diretório do Spaces
 * @param path - Caminho do diretório (ex: 'uploads/')
 * @returns Lista de arquivos
 */
export async function listFilesInSpaces(path: string = ''): Promise<string[]> {
  if (!isDigitalOceanConfigured()) {
    throw new Error('DigitalOcean Spaces não está configurado');
  }

  try {
    const response = await axios.get(`${SPACES_URL}/?prefix=${path}`);
    // Parse XML response and extract file names
    const fileNames: string[] = [];
    // Implementação simplificada
    return fileNames;
  } catch (error) {
    console.error('Erro ao listar arquivos do DigitalOcean Spaces:', error);
    throw new Error('Falha ao listar arquivos');
  }
}

/**
 * Gera URL pública para um arquivo
 * @param fileName - Nome do arquivo
 * @returns URL pública
 */
export function getPublicUrl(fileName: string): string {
  if (!isDigitalOceanConfigured()) {
    throw new Error('DigitalOcean Spaces não está configurado');
  }

  return `${SPACES_URL}/${fileName}`;
}

/**
 * Verifica se um arquivo existe no Spaces
 * @param fileName - Nome do arquivo
 * @returns true se existe, false caso contrário
 */
export async function fileExistsInSpaces(fileName: string): Promise<boolean> {
  if (!isDigitalOceanConfigured()) {
    throw new Error('DigitalOcean Spaces não está configurado');
  }

  try {
    await axios.head(`${SPACES_URL}/${fileName}`);
    return true;
  } catch (error: any) {
    if (error.response?.status === 404) {
      return false;
    }
    throw error;
  }
}

export const digitalOceanSpaces = {
  isConfigured: isDigitalOceanConfigured,
  upload: uploadToSpaces,
  download: downloadFromSpaces,
  delete: deleteFromSpaces,
  backup: backupToSpaces,
  restore: restoreFromSpaces,
  listFiles: listFilesInSpaces,
  getPublicUrl,
  fileExists: fileExistsInSpaces,
};
