/**
 * Componente para upload de CSV com suporte a arrastar e soltar
 */

import { useRef, useState } from "react";

interface CsvUploadProps {
  onUpload: (files: Array<{ content: string; fileName: string }>) => void;
  disabled?: boolean;
  multiple?: boolean;
  title?: string;
  description?: string;
  hint?: string;
  icon?: string;
  onUploadError?: (message: string) => void;
}

export function CsvUpload({
  onUpload,
  disabled = false,
  multiple = true,
  title = "Selecione ou arraste seus CSVs aqui",
  description = "Você pode enviar vários arquivos de uma vez",
  hint = "Formatos suportados: CSV com separador ; (ponto-e-vírgula)",
  icon = "📁",
  onUploadError,
}: CsvUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);

  const reportError = (message: string) => {
    if (onUploadError) {
      onUploadError(message);
      return;
    }

    alert(message);
  };

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const validFiles: Array<{ content: string; fileName: string }> = [];
    let processedCount = 0;

    Array.from(files).forEach((file) => {
      if (!file.name.toLowerCase().endsWith(".csv")) {
        reportError(`${file.name} não é um arquivo CSV válido`);
        processedCount += 1;
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        validFiles.push({ content, fileName: file.name });
        processedCount += 1;

        if (processedCount === files.length && validFiles.length > 0) {
          onUpload(validFiles);
        }
      };

      reader.onerror = () => {
        reportError(`Erro ao ler arquivo: ${file.name}`);
        processedCount += 1;
      };

      reader.readAsText(file);
    });
  };

  const handleDrag = (event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();

    if (event.type === "dragenter" || event.type === "dragover") {
      setDragActive(true);
      return;
    }

    if (event.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setDragActive(false);

    if (disabled) return;

    handleFiles(event.dataTransfer?.files ?? null);
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    handleFiles(event.currentTarget.files);
  };

  const handleClick = () => {
    if (!disabled) {
      fileInputRef.current?.click();
    }
  };

  return (
    <div className="csv-upload">
      <div
        className={`upload-area ${dragActive ? "drag-active" : ""} ${disabled ? "disabled" : ""}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={handleClick}
        role="button"
        tabIndex={disabled ? -1 : 0}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          onChange={handleInputChange}
          style={{ display: "none" }}
          disabled={disabled}
          multiple={multiple}
        />

        <div className="upload-icon">{icon}</div>
        <h3>{title}</h3>
        <p>{description}</p>
        <p className="upload-hint">{hint}</p>
      </div>
    </div>
  );
}
