import { useState, useCallback } from 'react';

type WorkflowTrigger = 'sale' | 'stockCritical' | 'goalReached' | 'paymentReceived' | 'newCustomer';
type WorkflowAction = 'whatsapp' | 'email' | 'nfe' | 'notification' | 'inventory';

interface Workflow {
  id: string;
  name: string;
  trigger: WorkflowTrigger;
  actions: WorkflowAction[];
  enabled: boolean;
  createdAt: string;
  lastRun?: string;
  runCount: number;
}

interface WorkflowExecution {
  id: string;
  workflowId: string;
  status: 'pending' | 'running' | 'success' | 'failed';
  startTime: string;
  endTime?: string;
  result?: string;
}

export function useWorkflowAutomation() {
  const [workflows, setWorkflows] = useState<Workflow[]>([
    {
      id: 'wf_1',
      name: 'Enviar Recibo via WhatsApp',
      trigger: 'sale',
      actions: ['whatsapp', 'nfe'],
      enabled: true,
      createdAt: new Date().toISOString(),
      runCount: 142,
      lastRun: new Date().toISOString(),
    },
    {
      id: 'wf_2',
      name: 'Alertar Estoque Crítico',
      trigger: 'stockCritical',
      actions: ['notification', 'email'],
      enabled: true,
      createdAt: new Date().toISOString(),
      runCount: 8,
      lastRun: new Date().toISOString(),
    },
    {
      id: 'wf_3',
      name: 'Notificar Meta Atingida',
      trigger: 'goalReached',
      actions: ['whatsapp', 'notification'],
      enabled: true,
      createdAt: new Date().toISOString(),
      runCount: 3,
    },
    {
      id: 'wf_4',
      name: 'Gerar NF-e Automática',
      trigger: 'paymentReceived',
      actions: ['nfe', 'email'],
      enabled: false,
      createdAt: new Date().toISOString(),
      runCount: 0,
    },
  ]);

  const [executions, setExecutions] = useState<WorkflowExecution[]>([]);

  const createWorkflow = useCallback((
    name: string,
    trigger: WorkflowTrigger,
    actions: WorkflowAction[]
  ): Workflow => {
    const workflow: Workflow = {
      id: `wf_${Date.now()}`,
      name,
      trigger,
      actions,
      enabled: true,
      createdAt: new Date().toISOString(),
      runCount: 0,
    };

    setWorkflows([...workflows, workflow]);
    return workflow;
  }, [workflows]);

  const updateWorkflow = useCallback((workflowId: string, updates: Partial<Workflow>) => {
    setWorkflows(workflows.map(w => {
      if (w.id === workflowId) {
        return { ...w, ...updates };
      }
      return w;
    }));
  }, [workflows]);

  const deleteWorkflow = useCallback((workflowId: string) => {
    setWorkflows(workflows.filter(w => w.id !== workflowId));
    setExecutions(executions.filter(e => e.workflowId !== workflowId));
  }, [workflows, executions]);

  const toggleWorkflow = useCallback((workflowId: string) => {
    setWorkflows(workflows.map(w => {
      if (w.id === workflowId) {
        return { ...w, enabled: !w.enabled };
      }
      return w;
    }));
  }, [workflows]);

  const executeWorkflow = useCallback((workflowId: string) => {
    const workflow = workflows.find(w => w.id === workflowId);
    if (!workflow) return;

    const execution: WorkflowExecution = {
      id: `exec_${Date.now()}`,
      workflowId,
      status: 'running',
      startTime: new Date().toISOString(),
    };

    setExecutions([...executions, execution]);

    // Simular execução
    setTimeout(() => {
      setExecutions(execs =>
        execs.map(e => {
          if (e.id === execution.id) {
            return {
              ...e,
              status: 'success',
              endTime: new Date().toISOString(),
              result: `${workflow.actions.length} ação(ões) executada(s) com sucesso`,
            };
          }
          return e;
        })
      );

      // Incrementar contador
      updateWorkflow(workflowId, {
        runCount: workflow.runCount + 1,
        lastRun: new Date().toISOString(),
      });
    }, 2000);

    return execution;
  }, [workflows, executions, updateWorkflow]);

  const getWorkflowsByTrigger = useCallback((trigger: WorkflowTrigger): Workflow[] => {
    return workflows.filter(w => w.trigger === trigger && w.enabled);
  }, [workflows]);

  const getExecutionHistory = useCallback((workflowId?: string) => {
    if (workflowId) {
      return executions.filter(e => e.workflowId === workflowId);
    }
    return executions;
  }, [executions]);

  const getWorkflowStats = useCallback(() => {
    return {
      totalWorkflows: workflows.length,
      enabledWorkflows: workflows.filter(w => w.enabled).length,
      totalExecutions: executions.length,
      successfulExecutions: executions.filter(e => e.status === 'success').length,
      failedExecutions: executions.filter(e => e.status === 'failed').length,
      totalRuns: workflows.reduce((sum, w) => sum + w.runCount, 0),
    };
  }, [workflows, executions]);

  const getTriggerOptions = (): { value: WorkflowTrigger; label: string; icon: string }[] => {
    return [
      { value: 'sale', label: 'Nova Venda', icon: '🛒' },
      { value: 'stockCritical', label: 'Estoque Crítico', icon: '⚠️' },
      { value: 'goalReached', label: 'Meta Atingida', icon: '🎯' },
      { value: 'paymentReceived', label: 'Pagamento Recebido', icon: '💰' },
      { value: 'newCustomer', label: 'Novo Cliente', icon: '👤' },
    ];
  };

  const getActionOptions = (): { value: WorkflowAction; label: string; icon: string }[] => {
    return [
      { value: 'whatsapp', label: 'Enviar WhatsApp', icon: '💬' },
      { value: 'email', label: 'Enviar Email', icon: '📧' },
      { value: 'nfe', label: 'Gerar NF-e', icon: '📄' },
      { value: 'notification', label: 'Notificação Push', icon: '🔔' },
      { value: 'inventory', label: 'Atualizar Estoque', icon: '📦' },
    ];
  };

  return {
    workflows,
    executions,
    createWorkflow,
    updateWorkflow,
    deleteWorkflow,
    toggleWorkflow,
    executeWorkflow,
    getWorkflowsByTrigger,
    getExecutionHistory,
    getWorkflowStats,
    getTriggerOptions,
    getActionOptions,
  };
}
