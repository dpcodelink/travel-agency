"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { Toaster as Sonner } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme();

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      position="top-right"
      richColors
      // closeButton
      duration={4000}
      className="toaster group"
      toastOptions={{
        classNames: {
          toast: "group toast shadow-lg border border-border",
          description: "opacity-90 text-sm",
          actionButton: "rounded-md bg-primary text-primary-foreground",
          cancelButton: "rounded-md bg-secondary text-secondary-foreground",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
