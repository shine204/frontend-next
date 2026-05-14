"use client";

import * as React from "react"; // ✅ React importado
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { forwardRef, ReactNode } from "react";
import { cn } from "@/lib/utils"; // função opcional para concatenar classes

// =================== Dialog Root ===================
export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;

// =================== Dialog Content ===================
export const DialogContent = forwardRef<
  HTMLDivElement,
  React.ComponentProps<typeof DialogPrimitive.Content> & { children: ReactNode }
>(({ className, children, ...props }, ref) => {
  // Garantir que exista um DialogPrimitive.Title para acessibilidade
  const hasTitle = React.Children.toArray(children).some(
    (child: any) => child?.type === DialogPrimitive.Title || child?.type?.name === "DialogTitle"
  );

  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 bg-black/50" />
      <DialogPrimitive.Content
        ref={ref}
        className={cn(
          "fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-lg bg-white dark:bg-zinc-900 p-6 shadow-lg w-full sm:max-w-lg",
          className
        )}
        {...props}
      >
        {/* Se não houver título, adiciona um visualmente oculto */}
        {!hasTitle && (
          <DialogPrimitive.Title className="sr-only">
            Dialog
          </DialogPrimitive.Title>
        )}
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
});
DialogContent.displayName = "DialogContent";

// =================== Dialog Header ===================
export const DialogHeader = ({ children }: { children: ReactNode }) => (
  <div className="mb-4">{children}</div>
);

// =================== Dialog Title ===================
export const DialogTitle = ({ children }: { children: ReactNode }) => (
  <DialogPrimitive.Title className="text-lg font-semibold">{children}</DialogPrimitive.Title>
);

// =================== Dialog Footer ===================
export const DialogFooter = ({ children }: { children: ReactNode }) => (
  <div className="mt-4 flex justify-end gap-2">{children}</div>
);
