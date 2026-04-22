import { useRef } from "react";
import { useFocusTrap } from "../hooks/useFocusTrap";

export default function DeleteModal({ invoiceId, open, onCancel, onConfirm }) {
  const dialogRef = useRef(null);
  useFocusTrap(dialogRef, open, onCancel);

  if (!open) {
    return null;
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onCancel();
        }
      }}
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-title"
        aria-describedby="delete-description"
        ref={dialogRef}
      >
        <h2 id="delete-title">Confirm Deletion</h2>
        <p id="delete-description">
          Are you sure you want to delete invoice #{invoiceId}? This action
          cannot be undone.
        </p>
        <div className="modal__actions">
          <button type="button" className="ghost-button" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="danger-button" onClick={onConfirm}>
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
