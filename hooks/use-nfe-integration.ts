import { useState, useCallback } from 'react';

interface NFe {
  id: string;
  numero: string;
  serie: string;
  dataEmissao: string;
  cliente: {
    nome: string;
    cnpj: string;
    email: string;
  };
  itens: Array<{
    descricao: string;
    quantidade: number;
    valorUnitario: number;
    valorTotal: number;
  }>;
  valorTotal: number;
  status: 'rascunho' | 'enviada' | 'autorizada' | 'cancelada';
  chaveAcesso?: string;
  protocolo?: string;
}

export function useNFeIntegration() {
  const [nfes, setNFes] = useState<NFe[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Gerar NF-e
  const gerarNFe = useCallback(async (venda: any): Promise<NFe | null> => {
    try {
      setIsLoading(true);
      setError(null);

      // Simular chamada à API de NF-e
      const nfe: NFe = {
        id: `nfe_${Date.now()}`,
        numero: `${Math.floor(Math.random() * 999999)}`,
        serie: '1',
        dataEmissao: new Date().toISOString(),
        cliente: {
          nome: venda.clienteName || 'Cliente Padrão',
          cnpj: venda.clienteCNPJ || '00.000.000/0000-00',
          email: venda.clienteEmail || 'cliente@example.com',
        },
        itens: [
          {
            descricao: venda.productName || 'Produto',
            quantidade: venda.quantity || 1,
            valorUnitario: venda.price || 0,
            valorTotal: (venda.quantity || 1) * (venda.price || 0),
          },
        ],
        valorTotal: venda.total || 0,
        status: 'rascunho',
      };

      setNFes((prev) => [...prev, nfe]);
      return nfe;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao gerar NF-e';
      setError(errorMessage);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Enviar NF-e para SEFAZ
  const enviarNFe = useCallback(async (nfeId: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      setError(null);

      const nfe = nfes.find((n) => n.id === nfeId);
      if (!nfe) throw new Error('NF-e não encontrada');

      // Simular envio para SEFAZ
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Gerar chave de acesso e protocolo
      const chaveAcesso = `${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(new Date().getDate()).padStart(2, '0')}${Math.random().toString().slice(2, 10)}`;
      const protocolo = `${Date.now()}`;

      setNFes((prev) =>
        prev.map((n) =>
          n.id === nfeId
            ? {
                ...n,
                status: 'autorizada',
                chaveAcesso,
                protocolo,
              }
            : n
        )
      );

      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao enviar NF-e';
      setError(errorMessage);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [nfes]);

  // Cancelar NF-e
  const cancelarNFe = useCallback(async (nfeId: string, motivo: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      setError(null);

      const nfe = nfes.find((n) => n.id === nfeId);
      if (!nfe) throw new Error('NF-e não encontrada');
      if (nfe.status !== 'autorizada') throw new Error('Apenas NF-e autorizada pode ser cancelada');

      // Simular cancelamento
      await new Promise((resolve) => setTimeout(resolve, 1000));

      setNFes((prev) =>
        prev.map((n) =>
          n.id === nfeId
            ? {
                ...n,
                status: 'cancelada',
              }
            : n
        )
      );

      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao cancelar NF-e';
      setError(errorMessage);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [nfes]);

  // Gerar XML da NF-e
  const gerarXML = useCallback((nfeId: string): string | null => {
    const nfe = nfes.find((n) => n.id === nfeId);
    if (!nfe) return null;

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<NFe xmlns="http://www.portalfiscal.inf.br/nfe">
  <infNFe Id="NFe${nfe.chaveAcesso}">
    <ide>
      <cUF>35</cUF>
      <AAMM>${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}</AAMM>
      <dEmi>${new Date().toISOString().split('T')[0]}</dEmi>
      <hEmi>${new Date().toTimeString().split(' ')[0]}</hEmi>
      <natOp>VENDA</natOp>
      <indPag>0</indPag>
      <mod>55</mod>
      <serie>${nfe.serie}</serie>
      <nNF>${nfe.numero}</nNF>
      <dhEmi>${new Date().toISOString()}</dhEmi>
      <tpNF>1</tpNF>
      <idDest>1</idDest>
      <cMunFG>3550308</cMunFG>
      <tpImp>1</tpImp>
      <tpEmis>1</tpEmis>
      <cDV>${Math.floor(Math.random() * 10)}</cDV>
      <tpAmb>2</tpAmb>
      <finNFe>1</finNFe>
      <indFinal>1</indFinal>
      <indPres>1</indPres>
      <procEmi>0</procEmi>
      <verProc>1.0.0</verProc>
    </ide>
    <emit>
      <CNPJ>00000000000191</CNPJ>
      <xNome>OrigoERP Ltda</xNome>
      <xFant>OrigoERP</xFant>
    </emit>
    <dest>
      <CNPJ>${nfe.cliente.cnpj.replace(/\D/g, '')}</CNPJ>
      <xNome>${nfe.cliente.nome}</xNome>
    </dest>
    <total>
      <ICMSTot>
        <vBC>0</vBC>
        <vICMS>0</vICMS>
        <vICMSST>0</vICMSST>
        <vProducts>${nfe.valorTotal.toFixed(2)}</vProducts>
        <vFrete>0</vFrete>
        <vSeg>0</vSeg>
        <vDesc>0</vDesc>
        <vII>0</vII>
        <vIPI>0</vIPI>
        <vPIS>0</vPIS>
        <vCOFINS>0</vCOFINS>
        <vOutro>0</vOutro>
        <vNF>${nfe.valorTotal.toFixed(2)}</vNF>
      </ICMSTot>
    </total>
  </infNFe>
</NFe>`;

    return xml;
  }, [nfes]);

  return {
    nfes,
    isLoading,
    error,
    gerarNFe,
    enviarNFe,
    cancelarNFe,
    gerarXML,
  };
}
