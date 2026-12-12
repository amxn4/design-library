import type { ReactNode } from 'react';
import { Button } from './button';
import { Dialog, DialogClose } from './dialog';

export interface AlertDialogProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The element that opens it (a Button). Omit for a controlled dialog. */
  trigger?: ReactNode;
  /** Required: the question, written as one ("Delete the Garden room?"). */
  title: string;
  /** What happens if they say yes. Read out with the title. */
  description: string;
  /** The label of the yes button. Name the action ("Delete room"), never "OK". */
  confirmLabel: string;
  cancelLabel?: string;
  /** Called when the confirm button is pressed; the dialog closes after it. */
  onConfirm: () => void;
  /** Styles the confirm button in the danger colour. */
  destructive?: boolean;
}

/**
 * A confirmation that cannot be dismissed by accident: role=alertdialog, a click outside does nothing, Escape cancels, and focus starts on Cancel.
 * Built on Dialog. Two buttons, the question in the title and the consequence in the description.
 */
export function AlertDialog({ confirmLabel, cancelLabel = 'Cancel', onConfirm, destructive, ...rest }: AlertDialogProps) {
  return (
    <Dialog
      alert
      {...rest}
      footer={
        <>
          <DialogClose><Button variant="secondary" data-kh-autofocus="">{cancelLabel}</Button></DialogClose>
          <DialogClose>
            <Button onClick={onConfirm} className={destructive ? 'bg-kh-danger text-kh-on-ink hover:bg-kh-danger hover:brightness-95 active:bg-kh-danger' : undefined}>
              {confirmLabel}
            </Button>
          </DialogClose>
        </>
      }
    />
  );
}
