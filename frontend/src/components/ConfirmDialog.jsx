import { useEffect, useRef } from 'react';

export default function ConfirmDialog({
  open,
  title,
  message,
  warning,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;

    const handleClose = () => {
      const value = dialog.returnValue;
      dialog.returnValue = '';
      if (value === 'confirm') {
        onConfirm?.();
      } else {
        onCancel?.();
      }
    };

    dialog.addEventListener('close', handleClose);

    // Light-dismiss fallback for browsers without <dialog closedby="any">
    let removePointerListeners = () => {};
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const isOutside = (event) => {
        const rect = dialog.getBoundingClientRect();
        return (
          event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom
        );
      };

      let pressedOutside = false;
      const onPointerDown = (event) => {
        pressedOutside = isOutside(event);
      };
      const onPointerUp = (event) => {
        if (pressedOutside && isOutside(event) && dialog.open) {
          dialog.close('cancel');
        }
      };

      dialog.addEventListener('pointerdown', onPointerDown);
      dialog.addEventListener('pointerup', onPointerUp);
      removePointerListeners = () => {
        dialog.removeEventListener('pointerdown', onPointerDown);
        dialog.removeEventListener('pointerup', onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      removePointerListeners();
    };
  }, [onConfirm, onCancel]);

  return (
    <dialog
      ref={dialogRef}
      className="confirm-dialog"
      closedby="any"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="dialog-body">
        <h1 id="confirm-dialog-title" className="dialog-title">
          {title}
        </h1>
        <p className="dialog-message">{message}</p>
        {warning && <p className="dialog-warning">{warning}</p>}
        <form method="dialog" className="dialog-actions">
          <button type="submit" value="cancel" className="btn btn-secondary" autoFocus>
            {cancelLabel}
          </button>
          <button type="submit" value="confirm" className="btn btn-danger">
            {confirmLabel}
          </button>
        </form>
      </div>
    </dialog>
  );
}
