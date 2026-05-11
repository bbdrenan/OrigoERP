import { useState, useCallback } from 'react';

interface GoogleSheetSync {
  id: string;
  spreadsheetId: string;
  sheetName: string;
  dataType: 'sales' | 'inventory' | 'financial' | 'customers';
  lastSync: string;
  status: 'idle' | 'syncing' | 'success' | 'error';
  rowsSync: number;
}

interface SyncLog {
  id: string;
  timestamp: string;
  action: 'sync' | 'upload' | 'download';
  dataType: string;
  rowsAffected: number;
  status: 'success' | 'error';
  message?: string;
}

export function useGoogleSheetsSync() {
  const [syncs, setSyncs] = useState<GoogleSheetSync[]>([]);
  const [logs, setLogs] = useState<SyncLog[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Conectar com Google Sheets
  const conectarGoogleSheets = useCallback(async (spreadsheetId: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      setError(null);

      // Simular autenticação com Google Sheets API
      const response = await fetch('https://sheets.googleapis.com/v4/spreadsheets/' + spreadsheetId, {
        headers: {
          Authorization: `Bearer ${process.env.NEXT_PUBLIC_GOOGLE_SHEETS_TOKEN}`,
        },
      });

      if (!response.ok) {
        throw new Error('Erro ao conectar com Google Sheets');
      }

      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao conectar';
      setError(errorMessage);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Sincronizar vendas
  const sincronizarVendas = useCallback(
    async (spreadsheetId: string, vendas: any[]): Promise<GoogleSheetSync | null> => {
      try {
        setIsLoading(true);
        setError(null);

        const sync: GoogleSheetSync = {
          id: `sync_${Date.now()}`,
          spreadsheetId,
          sheetName: 'Vendas',
          dataType: 'sales',
          lastSync: new Date().toISOString(),
          status: 'syncing',
          rowsSync: 0,
        };

        // Preparar dados para Google Sheets
        const values = [
          ['Data', 'Cliente', 'Produto', 'Quantidade', 'Valor Unitário', 'Total'],
          ...vendas.map((v) => [
            new Date(v.date).toLocaleDateString('pt-BR'),
            v.clienteName,
            v.productName,
            v.quantity,
            `R$ ${v.price.toFixed(2)}`,
            `R$ ${v.total.toFixed(2)}`,
          ]),
        ];

        // Simular envio para Google Sheets
        const response = await fetch(
          `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Vendas!A1`,
          {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${process.env.NEXT_PUBLIC_GOOGLE_SHEETS_TOKEN}`,
            },
            body: JSON.stringify({
              values,
              majorDimension: 'ROWS',
            }),
          }
        );

        if (!response.ok) {
          throw new Error('Erro ao sincronizar vendas');
        }

        sync.status = 'success';
        sync.rowsSync = vendas.length;

        setSyncs((prev) => [...prev, sync]);

        const log: SyncLog = {
          id: `log_${Date.now()}`,
          timestamp: new Date().toISOString(),
          action: 'sync',
          dataType: 'sales',
          rowsAffected: vendas.length,
          status: 'success',
          message: `${vendas.length} vendas sincronizadas com sucesso`,
        };

        setLogs((prev) => [...prev, log]);
        return sync;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Erro ao sincronizar';
        setError(errorMessage);

        const log: SyncLog = {
          id: `log_${Date.now()}`,
          timestamp: new Date().toISOString(),
          action: 'sync',
          dataType: 'sales',
          rowsAffected: 0,
          status: 'error',
          message: errorMessage,
        };

        setLogs((prev) => [...prev, log]);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  // Sincronizar estoque
  const sincronizarEstoque = useCallback(
    async (spreadsheetId: string, produtos: any[]): Promise<GoogleSheetSync | null> => {
      try {
        setIsLoading(true);
        setError(null);

        const sync: GoogleSheetSync = {
          id: `sync_${Date.now()}`,
          spreadsheetId,
          sheetName: 'Estoque',
          dataType: 'inventory',
          lastSync: new Date().toISOString(),
          status: 'syncing',
          rowsSync: 0,
        };

        const values = [
          ['Produto', 'Quantidade', 'Mínimo', 'Preço Unitário', 'Valor Total'],
          ...produtos.map((p) => [
            p.name,
            p.quantity,
            p.minimumQuantity,
            `R$ ${p.price.toFixed(2)}`,
            `R$ ${(p.quantity * p.price).toFixed(2)}`,
          ]),
        ];

        // Simular envio para Google Sheets
        const response = await fetch(
          `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Estoque!A1`,
          {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${process.env.NEXT_PUBLIC_GOOGLE_SHEETS_TOKEN}`,
            },
            body: JSON.stringify({
              values,
              majorDimension: 'ROWS',
            }),
          }
        );

        if (!response.ok) {
          throw new Error('Erro ao sincronizar estoque');
        }

        sync.status = 'success';
        sync.rowsSync = produtos.length;

        setSyncs((prev) => [...prev, sync]);

        const log: SyncLog = {
          id: `log_${Date.now()}`,
          timestamp: new Date().toISOString(),
          action: 'sync',
          dataType: 'inventory',
          rowsAffected: produtos.length,
          status: 'success',
          message: `${produtos.length} produtos sincronizados com sucesso`,
        };

        setLogs((prev) => [...prev, log]);
        return sync;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Erro ao sincronizar';
        setError(errorMessage);

        const log: SyncLog = {
          id: `log_${Date.now()}`,
          timestamp: new Date().toISOString(),
          action: 'sync',
          dataType: 'inventory',
          rowsAffected: 0,
          status: 'error',
          message: errorMessage,
        };

        setLogs((prev) => [...prev, log]);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  // Sincronizar dados financeiros
  const sincronizarFinanceiro = useCallback(
    async (spreadsheetId: string, dados: any): Promise<GoogleSheetSync | null> => {
      try {
        setIsLoading(true);
        setError(null);

        const sync: GoogleSheetSync = {
          id: `sync_${Date.now()}`,
          spreadsheetId,
          sheetName: 'Financeiro',
          dataType: 'financial',
          lastSync: new Date().toISOString(),
          status: 'syncing',
          rowsSync: 1,
        };

        const values = [
          ['Métrica', 'Valor'],
          ['Faturamento', `R$ ${dados.faturamento.toFixed(2)}`],
          ['Custos', `R$ ${dados.custos.toFixed(2)}`],
          ['Lucro', `R$ ${dados.lucro.toFixed(2)}`],
          ['Margem', `${dados.margem.toFixed(1)}%`],
          ['Ponto de Equilíbrio', `R$ ${dados.pontoEquilibrio.toFixed(2)}`],
        ];

        // Simular envio para Google Sheets
        const response = await fetch(
          `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Financeiro!A1`,
          {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${process.env.NEXT_PUBLIC_GOOGLE_SHEETS_TOKEN}`,
            },
            body: JSON.stringify({
              values,
              majorDimension: 'ROWS',
            }),
          }
        );

        if (!response.ok) {
          throw new Error('Erro ao sincronizar dados financeiros');
        }

        sync.status = 'success';

        setSyncs((prev) => [...prev, sync]);

        const log: SyncLog = {
          id: `log_${Date.now()}`,
          timestamp: new Date().toISOString(),
          action: 'sync',
          dataType: 'financial',
          rowsAffected: 1,
          status: 'success',
          message: 'Dados financeiros sincronizados com sucesso',
        };

        setLogs((prev) => [...prev, log]);
        return sync;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Erro ao sincronizar';
        setError(errorMessage);

        const log: SyncLog = {
          id: `log_${Date.now()}`,
          timestamp: new Date().toISOString(),
          action: 'sync',
          dataType: 'financial',
          rowsAffected: 0,
          status: 'error',
          message: errorMessage,
        };

        setLogs((prev) => [...prev, log]);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  return {
    syncs,
    logs,
    isLoading,
    error,
    conectarGoogleSheets,
    sincronizarVendas,
    sincronizarEstoque,
    sincronizarFinanceiro,
  };
}
