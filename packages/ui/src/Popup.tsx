"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";

interface DialogComponentProps {
  trigger: React.ReactNode;
  title: string;
  description?: string;
  children?: React.ReactNode;
  footer?: React.ReactNode;
}

const DialogComponent: React.FC<DialogComponentProps> = ({
  trigger,
  title,
  description,
  children,
  footer,
}) => {
  return (
    <DialogPrimitive.Root>
      <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 bg-black/50" />
        <DialogPrimitive.Content className="fixed left-1/2 top-1/2 w-[350px] bg-white p-6 rounded-lg shadow-lg transform -translate-x-1/2 -translate-y-1/2">
          <DialogPrimitive.Title className="text-xl font-semibold">{title}</DialogPrimitive.Title>
          {description && (
            <DialogPrimitive.Description className="text-gray-600">
              {description}
            </DialogPrimitive.Description>
          )}
          <div className="py-4">{children}</div>

          {/* ✅ Fix: Using div instead of DialogFooter */}
          {footer && <div className="mt-4">{footer}</div>}

          <DialogPrimitive.Close className="absolute top-4 right-4 text-gray-500 hover:text-gray-700">
            ×
          </DialogPrimitive.Close>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
};

export default DialogComponent;
