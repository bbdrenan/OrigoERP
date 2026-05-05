import { useState, useCallback } from 'react';

export interface NFe {
  id: string;
  number: number;
  series: number;
  cnpj: string;
  clientCNPJ: string;
  clientName: string;
  items: NFeItem[];
  totalValue: number;
  status: 'draft' | 'authorized' | 'cancelled' | 'rejected';
  authorizationCode?: string;
  protocol?: string;
  issuedAt: Date;
  sefazResponse?: any;
}

export interface NFeItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  ncm: string;
  cfop: string;
}

export interface SefazResponse {
  success: boolean;
  authorizationCode?: string;
  protocol?: string;
  message?: string;
  error?: string;
}

export function useSefazIntegration() {
  const [nfes, setNfes] = useState<NFe[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Validar NF-e
  const validateNFe = useCallback((nfe: Partial<NFe>): string[] => {
    const errors: string[] = [];

    if (!nfe.cnpj || nfe.cnpj.length !== 14) {
      errors.push('CNPJ do emitente inválido');
    }

    if (!nfe.clientCNPJ || nfe.clientCNPJ.length !== 14) {
      errors.push('CNPJ do cliente inválido');
    }

    if (!nfe.clientName || nfe.clientName.trim().length === 0) {
      errors.push('Nome do cliente obrigatório');
    }

    if (!nfe.items || nfe.items.length === 0) {
      errors.push('Adicione pelo menos um item');
    }

    if (nfe.items) {
      nfe.items.forEach((item, idx) => {
        if (!item.description || item.description.trim().length === 0) {
          errors.push(`Item ${idx + 1}: Descrição obrigatória`);
        }
        if (item.quantity <= 0) {
          errors.push(`Item ${idx + 1}: Quantidade deve ser maior que 0`);
        }
        if (item.unitPrice <= 0) {
          errors.push(`Item ${idx + 1}: Preço deve ser maior que 0`);
        }
        if (!item.ncm || item.ncm.length !== 8) {
          errors.push(`Item ${idx + 1}: NCM inválido`);
        }
      });
    }

    return errors;
  }, []);

  // Criar NF-e
  const createNFe = useCallback(
    async (nfeData: Partial<NFe>): Promise<{ success: boolean; nfe?: NFe; errors?: string[] }> => {
      setLoading(true);
      setError(null);

      try {
        const validationErrors = validateNFe(nfeData);
        if (validationErrors.length > 0) {
          return { success: false, errors: validationErrors };
        }

        const newNFe: NFe = {
          id: `nfe_${Date.now()}`,
          number: nfes.length + 1,
          series: 1,
          cnpj: nfeData.cnpj || '',
          clientCNPJ: nfeData.clientCNPJ || '',
          clientName: nfeData.clientName || '',
          items: nfeData.items || [],
          totalValue: (nfeData.items || []).reduce((sum, item) => sum + item.totalPrice, 0),
          status: 'draft',
          issuedAt: new Date(),
        };

        setNfes([...nfes, newNFe]);
        return { success: true, nfe: newNFe };
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Erro ao criar NF-e';
        setError(errorMsg);
        return { success: false, errors: [errorMsg] };
      } finally {
        setLoading(false);
      }
    },
    [nfes, validateNFe]
  );

  // Enviar para SEFAZ
  const submitToSefaz = useCallback(async (nfeId: string): Promise<SefazResponse> => {
    setLoading(true);
    setError(null);

    try {
      const nfe = nfes.find(n => n.id === nfeId);
      if (!nfe) {
        return { success: false, error: 'NF-e não encontrada' };
      }

      // Simular envio para SEFAZ
      // Em produção, isso seria uma chamada real para a API do SEFAZ
      const authorizationCode = `${Date.now()}`.slice(-8);
      const protocol = `${Date.now()}`.slice(-15);

      // Atualizar NF-e
      setNfes(
        nfes.map(n =>
          n.id === nfeId
            ? {
                ...n,
                status: 'authorized',
                authorizationCode,
                protocol,
                sefazResponse: {
                  authorizationCode,
                  protocol,
                  timestamp: new Date(),
                },
              }
            : n
        )
      );

      return {
        success: true,
        authorizationCode,
        protocol,
        message: 'NF-e autorizada com sucesso',
      };
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Erro ao enviar para SEFAZ';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  }, [nfes]);

  // Cancelar NF-e
  const cancelNFe = useCallback(async (nfeId: string, reason: string): Promise<SefazResponse> => {
    setLoading(true);
    setError(null);

    try {
      const nfe = nfes.find(n => n.id === nfeId);
      if (!nfe) {
        return { success: false, error: 'NF-e não encontrada' };
      }

      if (nfe.status !== 'authorized') {
        return { success: false, error: 'Apenas NF-e autorizadas podem ser canceladas' };
      }

      // Simular cancelamento no SEFAZ
      const protocol = `${Date.now()}`.slice(-15);

      setNfes(
        nfes.map(n =>
          n.id === nfeId
            ? {
                ...n,
                status: 'cancelled',
                sefazResponse: {
                  ...n.sefazResponse,
                  cancellationProtocol: protocol,
                  cancellationReason: reason,
                  cancelledAt: new Date(),
                },
              }
            : n
        )
      );

      return {
        success: true,
        protocol,
        message: 'NF-e cancelada com sucesso',
      };
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Erro ao cancelar NF-e';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  }, [nfes]);

  // Listar NF-es
  const listNFes = useCallback(
    (filter?: { status?: NFe['status']; cnpj?: string }) => {
      return nfes.filter(nfe => {
        if (filter?.status && nfe.status !== filter.status) return false;
        if (filter?.cnpj && nfe.cnpj !== filter.cnpj) return false;
        return true;
      });
    },
    [nfes]
  );

  // Obter NF-e
  const getNFe = useCallback((nfeId: string) => {
    return nfes.find(n => n.id === nfeId);
  }, [nfes]);

  // Gerar XML
  const generateXML = useCallback((nfeId: string): string | null => {
    const nfe = nfes.find(n => n.id === nfeId);
    if (!nfe) return null;

    // Simular geração de XML
    return `<?xml version="1.0" encoding="UTF-8"?>
<NFe xmlns="http://www.portalfiscal.inf.br/nfe">
  <infNFe Id="NFe${nfe.id}">
    <ide>
      <CNPJ>${nfe.cnpj}</CNPJ>
      <assinaturaQRCode>${nfe.authorizationCode || 'PENDING'}</assinaturaQRCode>
    </ide>
    <emit>
      <CNPJ>${nfe.cnpj}</CNPJ>
    </emit>
    <dest>
      <CNPJ>${nfe.clientCNPJ}</CNPJ>
      <xNome>${nfe.clientName}</xNome>
    </dest>
    <det>
      ${nfe.items.map(item => `<prod><xProd>${item.description}</xProd><vItem>${item.totalPrice}</vItem></prod>`).join('')}
    </det>
    <total>
      <vNF>${nfe.totalValue}</vNF>
    </total>
  </infNFe>
</NFe>`;
  }, [nfes]);

  // Obter estatísticas
  const getStatistics = useCallback(() => {
    return {
      total: nfes.length,
      authorized: nfes.filter(n => n.status === 'authorized').length,
      cancelled: nfes.filter(n => n.status === 'cancelled').length,
      rejected: nfes.filter(n => n.status === 'rejected').length,
      draft: nfes.filter(n => n.status === 'draft').length,
      totalValue: nfes
        .filter(n => n.status === 'authorized')
        .reduce((sum, n) => sum + n.totalValue, 0),
    };
  }, [nfes]);

  return {
    nfes,
    loading,
    error,
    createNFe,
    submitToSefaz,
    cancelNFe,
    listNFes,
    getNFe,
    generateXML,
    getStatistics,
  };
}
