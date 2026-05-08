/**
 * Hook para gerenciar upload de imagens para DigitalOcean Spaces
 */

import { useState, useCallback } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { digitalOceanSpaces } from '@/lib/digitalocean-spaces-client';

export interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

export interface UploadResult {
  url: string;
  fileName: string;
  size: number;
  type: string;
  uploadedAt: string;
}

export function useImageUpload() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<UploadProgress | null>(null);

  /**
   * Seleciona imagem da galeria e faz upload
   */
  const pickAndUploadImage = useCallback(async (path: string = 'uploads/') => {
    try {
      setError(null);
      setIsLoading(true);

      // Pedir permissão
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        throw new Error('Permissão para acessar galeria foi negada');
      }

      // Selecionar imagem
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (result.canceled) {
        setIsLoading(false);
        return null;
      }

      const asset = result.assets[0];
      
      // Converter URI para Blob
      const response = await fetch(asset.uri);
      const blob = await response.blob();

      // Fazer upload
      setProgress({ loaded: 0, total: 100, percentage: 0 });
      
      const url = await digitalOceanSpaces.upload(
        blob,
        path,
        asset.fileName || 'image.jpg'
      );

      setProgress({ loaded: 100, total: 100, percentage: 100 });

      const uploadResult: UploadResult = {
        url,
        fileName: asset.fileName || 'image.jpg',
        size: blob.size,
        type: blob.type,
        uploadedAt: new Date().toISOString(),
      };

      return uploadResult;
    } catch (err: any) {
      const errorMessage = err.message || 'Erro ao fazer upload';
      setError(errorMessage);
      console.error('Erro no upload:', err);
      return null;
    } finally {
      setIsLoading(false);
      setProgress(null);
    }
  }, []);

  /**
   * Captura foto com câmera e faz upload
   */
  const captureAndUploadPhoto = useCallback(async (path: string = 'uploads/') => {
    try {
      setError(null);
      setIsLoading(true);

      // Pedir permissão
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        throw new Error('Permissão para acessar câmera foi negada');
      }

      // Capturar foto
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (result.canceled) {
        setIsLoading(false);
        return null;
      }

      const asset = result.assets[0];

      // Converter URI para Blob
      const response = await fetch(asset.uri);
      const blob = await response.blob();

      // Fazer upload
      setProgress({ loaded: 0, total: 100, percentage: 0 });

      const url = await digitalOceanSpaces.upload(
        blob,
        path,
        asset.fileName || `photo-${Date.now()}.jpg`
      );

      setProgress({ loaded: 100, total: 100, percentage: 100 });

      const uploadResult: UploadResult = {
        url,
        fileName: asset.fileName || `photo-${Date.now()}.jpg`,
        size: blob.size,
        type: blob.type,
        uploadedAt: new Date().toISOString(),
      };

      return uploadResult;
    } catch (err: any) {
      const errorMessage = err.message || 'Erro ao capturar foto';
      setError(errorMessage);
      console.error('Erro na captura:', err);
      return null;
    } finally {
      setIsLoading(false);
      setProgress(null);
    }
  }, []);

  /**
   * Faz upload de arquivo genérico
   */
  const uploadFile = useCallback(async (file: File | Blob, path: string = 'uploads/') => {
    try {
      setError(null);
      setIsLoading(true);

      setProgress({ loaded: 0, total: 100, percentage: 0 });

      const url = await digitalOceanSpaces.upload(file, path);

      setProgress({ loaded: 100, total: 100, percentage: 100 });

      const uploadResult: UploadResult = {
        url,
        fileName: (file as any).name || 'file',
        size: file.size,
        type: file.type,
        uploadedAt: new Date().toISOString(),
      };

      return uploadResult;
    } catch (err: any) {
      const errorMessage = err.message || 'Erro ao fazer upload';
      setError(errorMessage);
      console.error('Erro no upload:', err);
      return null;
    } finally {
      setIsLoading(false);
      setProgress(null);
    }
  }, []);

  /**
   * Deleta arquivo do DigitalOcean
   */
  const deleteFile = useCallback(async (filePath: string) => {
    try {
      setError(null);
      await digitalOceanSpaces.delete(filePath);
      return true;
    } catch (err: any) {
      const errorMessage = err.message || 'Erro ao deletar arquivo';
      setError(errorMessage);
      console.error('Erro ao deletar:', err);
      return false;
    }
  }, []);

  return {
    isLoading,
    error,
    progress,
    pickAndUploadImage,
    captureAndUploadPhoto,
    uploadFile,
    deleteFile,
  };
}
