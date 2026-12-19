import * as Dialog from "@radix-ui/react-dialog";
import { useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PanelDialogProps {
  title: string;
  children: ReactNode;
  onDismiss: () => void;
  drawer?: boolean;
}

/** Keep management forms above sticky bars, with the active portal theme. */
export function PanelDialog({ children, title, onDismiss, drawer }: PanelDialogProps) {
  const trigger = useRef(document.activeElement);
  const themeRoot = document.querySelector<HTMLElement>(".admin-light, .admin-high-contrast");
  return (
    <Dialog.Root open onOpenChange={open => { if (!open) onDismiss(); }}>
      <Dialog.Portal container={themeRoot}>
        <Dialog.Overlay className="fixed inset-0 z-[1000] bg-black/80 backdrop-blur-sm" />
        <Dialog.Content
          aria-describedby={undefined}
          onInteractOutside={event => event.preventDefault()}
          onCloseAutoFocus={event => {
            if (trigger.current instanceof HTMLElement && trigger.current.isConnected) {
              event.preventDefault();
              trigger.current.focus({ preventScroll: true });
            }
          }}
          className={cn(
            "panel-dialog fixed inset-0 z-[1001] flex min-w-0 outline-none",
            drawer ? "justify-end" : "items-center justify-center p-3 sm:p-4",
          )}
        >
          <Dialog.Title className="sr-only">{title}</Dialog.Title>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
