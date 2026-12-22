import { useEffect, useId, useRef, type ReactNode } from 'react';

interface ModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  actions: ReactNode;
  /** Siirretäänkö kohdistus otsikkoon avattaessa (muuten ensimmäiseen painikkeeseen). */
  focusTitle?: boolean;
}

/** <dialog>-elementin päälle tehty modaali-ikkuna. */
export function Modal({ open, title, onClose, children, actions, focusTitle = false }: ModalProps) {
  // useRef<HTMLDialogElement>: viittaus DOM-elementtiin. Arvo on null ennen kuin elementti on sivulla.
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      if (focusTitle) titleRef.current?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open, focusTitle]);

  return (
    // onClose laukeaa myös Esc-näppäimellä suljettaessa.
    <dialog ref={dialogRef} className="modal pixel" aria-labelledby={titleId} onClose={onClose}>
      <h2 id={titleId} ref={titleRef} tabIndex={-1} className="modal-title">
        {title}
      </h2>
      <div className="modal-body">{children}</div>
      <div className="modal-actions">{actions}</div>
    </dialog>
  );
}
