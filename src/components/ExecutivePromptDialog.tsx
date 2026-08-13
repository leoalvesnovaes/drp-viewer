interface ExecutivePromptDialogProps {
  prompt: string;
  copyStatus: string;
  onCopy: () => void;
  onClose: () => void;
}

export function ExecutivePromptDialog({
  prompt,
  copyStatus,
  onCopy,
  onClose,
}: ExecutivePromptDialogProps) {
  return (
    <div className="comparison-prompt-backdrop" role="presentation">
      <section
        className="comparison-prompt-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="comparison-prompt-title"
      >
        <div className="comparison-section-heading">
          <div>
            <h3 id="comparison-prompt-title">Prompt executivo</h3>
            <p>O texto inclui todos os pares comparados na ordem atual.</p>
          </div>
          <button
            type="button"
            className="comparison-control-button"
            onClick={onClose}
            aria-label="Fechar prompt executivo"
          >
            Fechar
          </button>
        </div>

        <textarea
          className="comparison-prompt-textarea"
          value={prompt}
          readOnly
          aria-label="Prompt executivo gerado"
          rows={20}
        />

        <div className="comparison-prompt-actions">
          <button
            type="button"
            className="comparison-prompt-copy-button"
            onClick={onCopy}
          >
            Copiar prompt
          </button>
          <span className="comparison-prompt-copy-status" role="status" aria-live="polite">
            {copyStatus}
          </span>
        </div>
      </section>
    </div>
  );
}
