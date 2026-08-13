import type { DRPDisplayRow } from "./drp";

/**
 * Representa um dataset importado (arquivo CSV)
 * Cada dataset mantém dados isolados de um arquivo/mês específico
 */
export interface UploadedDataset {
  /** ID único do dataset (baseado em timestamp + nome do arquivo) */
  id: string;
  
  /** Nome original do arquivo */
  fileName: string;
  
  /** Lote identificado no nome do arquivo */
  lot: string;
  
  /** Mês identificado no nome do arquivo */
  month: string;
  
  /** Número do mês (1-12) para ordenação, ou 0 se não identificado */
  monthNumber: number;
  
  /** Ano extraído do nome do arquivo, ou ano atual se não encontrado */
  year: number;
  
  /** Registros DRP do arquivo */
  data: DRPDisplayRow[];
  
  /** Timestamp do upload */
  uploadedAt: Date;
  
  /** Número de registros importados */
  recordCount: number;
  
  /** Indicação se o lote e mês foram identificados automaticamente */
  lotAndMonthAutoDetected: boolean;
}

/**
 * Estado da aplicação com suporte a múltiplos datasets
 */
export interface AppDataState {
  /** Lista de todos os datasets carregados */
  datasets: UploadedDataset[];
  
  /** ID do dataset atualmente ativo */
  activeDatasetId: string | null;
  
  /** Dataset atualmente ativo (derivado) */
  activeDataset: UploadedDataset | null;
}
