import { X } from "lucide-react";

function Modal({ open, title, children, onClose }) {
  if (!open) return null;

  function handleBackdropClick(event) {
    // Only close if clicking directly on the backdrop, not on modal content
    if (event.target === event.currentTarget) {
      onClose();
    }
  }

  return (
    <div className="modal-backdrop-nexa" role="presentation" onClick={handleBackdropClick}>
      <section className="modal-panel" role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button 
            className="icon-button" 
            type="button" 
            onClick={onClose} 
            aria-label="Close dialog"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}

export default Modal;
