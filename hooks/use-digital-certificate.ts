import { useState, useCallback } from 'react';
import * as SecureStore from 'expo-secure-store';

export interface DigitalCertificate {
  id: string;
  cnpj: string;
  companyName: string;
  certificateType: 'A1' | 'A3';
  issuer: string;
  validFrom: Date;
  validUntil: Date;
  status: 'valid' | 'expired' | 'revoked' | 'pending';
  thumbprint: string;
  serialNumber: string;
}

export interface CertificateUploadResult {
  success: boolean;
  certificate?: DigitalCertificate;
  error?: string;
  validationErrors?: string[];
}

export function useDigitalCertificate() {
  const [certificate, setCertificate] = useState<DigitalCertificate | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Validar formato do certificado
  const validateCertificate = useCallback((cert: any): string[] => {
    const errors: string[] = [];

    if (!cert.cnpj || cert.cnpj.length !== 14) {
      errors.push('CNPJ inválido');
    }

    if (!cert.companyName || cert.companyName.trim().length === 0) {
      errors.push('Nome da empresa obrigatório');
    }

    if (cert.certificateType !== 'A1' && cert.certificateType !== 'A3') {
      errors.push('Tipo de certificado inválido');
    }

    const now = new Date();
    if (new Date(cert.validFrom) > now) {
      errors.push('Certificado ainda não é válido');
    }

    if (new Date(cert.validUntil) < now) {
      errors.push('Certificado expirado');
    }

    if (!cert.thumbprint || cert.thumbprint.length < 40) {
      errors.push('Thumbprint inválido');
    }

    if (!cert.serialNumber || cert.serialNumber.length === 0) {
      errors.push('Número de série obrigatório');
    }

    return errors;
  }, []);

  // Fazer upload do certificado
  const uploadCertificate = useCallback(
    async (certificateData: any): Promise<CertificateUploadResult> => {
      setLoading(true);
      setError(null);

      try {
        // Validar certificado
        const validationErrors = validateCertificate(certificateData);
        if (validationErrors.length > 0) {
          return {
            success: false,
            error: 'Certificado inválido',
            validationErrors,
          };
        }

        // Verificar se certificado já existe
        const existing = await SecureStore.getItemAsync('digital_certificate');
        if (existing) {
          return {
            success: false,
            error: 'Já existe um certificado registrado. Delete o anterior primeiro.',
          };
        }

        // Criar objeto do certificado
        const newCertificate: DigitalCertificate = {
          id: `cert_${Date.now()}`,
          cnpj: certificateData.cnpj,
          companyName: certificateData.companyName,
          certificateType: certificateData.certificateType,
          issuer: certificateData.issuer || 'AC Raiz',
          validFrom: new Date(certificateData.validFrom),
          validUntil: new Date(certificateData.validUntil),
          status: 'valid',
          thumbprint: certificateData.thumbprint,
          serialNumber: certificateData.serialNumber,
        };

        // Salvar certificado de forma segura
        await SecureStore.setItemAsync(
          'digital_certificate',
          JSON.stringify(newCertificate)
        );

        setCertificate(newCertificate);
        return { success: true, certificate: newCertificate };
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Erro ao fazer upload';
        setError(errorMsg);
        return { success: false, error: errorMsg };
      } finally {
        setLoading(false);
      }
    },
    [validateCertificate]
  );

  // Carregar certificado
  const loadCertificate = useCallback(async () => {
    setLoading(true);
    try {
      const stored = await SecureStore.getItemAsync('digital_certificate');
      if (stored) {
        const cert = JSON.parse(stored) as DigitalCertificate;
        cert.validFrom = new Date(cert.validFrom);
        cert.validUntil = new Date(cert.validUntil);

        // Verificar se expirou
        if (cert.validUntil < new Date()) {
          cert.status = 'expired';
        }

        setCertificate(cert);
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Erro ao carregar certificado';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  }, []);

  // Deletar certificado
  const deleteCertificate = useCallback(async () => {
    setLoading(true);
    try {
      await SecureStore.deleteItemAsync('digital_certificate');
      setCertificate(null);
      return { success: true };
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Erro ao deletar certificado';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  }, []);

  // Verificar status do certificado
  const checkCertificateStatus = useCallback(async () => {
    if (!certificate) return null;

    const now = new Date();
    const daysUntilExpiry = Math.floor(
      (certificate.validUntil.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    );

    return {
      isValid: certificate.status === 'valid' && daysUntilExpiry > 0,
      daysUntilExpiry,
      status: daysUntilExpiry <= 0 ? 'expired' : daysUntilExpiry <= 30 ? 'expiring_soon' : 'valid',
    };
  }, [certificate]);

  // Renovar certificado
  const renewCertificate = useCallback(async (newCertificateData: any) => {
    // Deletar certificado antigo
    await deleteCertificate();
    // Fazer upload do novo
    return uploadCertificate(newCertificateData);
  }, [deleteCertificate, uploadCertificate]);

  return {
    certificate,
    loading,
    error,
    uploadCertificate,
    loadCertificate,
    deleteCertificate,
    checkCertificateStatus,
    renewCertificate,
  };
}
