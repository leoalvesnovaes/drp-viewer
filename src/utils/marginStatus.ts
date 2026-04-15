/**
 * Calcula o status e estiling de valores de margem com base em faixas predefinidas
 */

export type MarginStatus = "excelente" | "muito-bom" | "atenção" | "alerta" | "crítico";

interface MarginClassification {
  status: MarginStatus;
  className: string;
  label: string;
}

/**
 * Classifica um valor de margem (entre 0 e 1, ex: 0.35 = 35%)
 * Retorna o status para aplicação de estilos visuais
 */
export function getMarginStatus(value: number | null | undefined): MarginClassification {
  if (value === null || value === undefined || isNaN(value)) {
    return {
      status: "crítico",
      className: "margin-status-critico",
      label: "Crítico",
    };
  }

  // Normaliza o valor para escala 0-1 se necessário
  // Se o valor >= 1, assume que está em escala percentual (não normalizada)
  const normalizedValue = value > 1 ? value / 100 : value;

  if (normalizedValue > 0.35) {
    return {
      status: "excelente",
      className: "margin-status-excelente",
      label: "Excelente",
    };
  }

  if (normalizedValue >= 0.3 && normalizedValue <= 0.35) {
    return {
      status: "muito-bom",
      className: "margin-status-muito-bom",
      label: "Muito Bom",
    };
  }

  if (normalizedValue >= 0.2 && normalizedValue < 0.3) {
    return {
      status: "atenção",
      className: "margin-status-atenção",
      label: "Atenção",
    };
  }

  if (normalizedValue >= 0.1 && normalizedValue < 0.2) {
    return {
      status: "alerta",
      className: "margin-status-alerta",
      label: "Alerta",
    };
  }

  // < 0.1
  return {
    status: "crítico",
    className: "margin-status-critico",
    label: "Crítico",
  };
}

/**
 * Verifica se um KPI ID é uma métrica de margem que deve receber destaque
 */
export function isMarginMetric(kpiId: string): boolean {
  return kpiId === "margembruta" || kpiId === "margembrutatreal";
}
