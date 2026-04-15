/**
 * Componente para upload de CSV
 */

import { useRef, useState } from "react";

interface CsvUploadProps {
  onUpload: (content: string, fileName: string) => void;
  disabled?: boolean;
}

export function CsvUpload({ onUpload, disabled = false }: CsvUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleFile = (file: File) => {
    if (!file.name.toLowerCase().endsWith(".csv")) {
      alert("Por favor, selecione um arquivo CSV");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      onUpload(content, file.name);
    };
    reader.onerror = () => {
      alert("Erro ao ler arquivo");
    };
    reader.readAsText(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (disabled) return;

    const files = e.dataTransfer?.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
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
        <input ref={fileInputRef} type="file" accept=".csv" onChange={handleInputChange} style={{ display: "none" }} disabled={disabled} />

        <div className="upload-icon">📁</div>
        <h3>Selecione ou arraste seu CSV aqui</h3>
        <p>Formatos suportados: CSV com separador ; (ponto-e-vírgula)</p>
      </div>
    </div>
  );
}
