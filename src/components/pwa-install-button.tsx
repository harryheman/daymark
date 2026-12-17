import { Download, Share } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { usePwaInstall } from "@/lib/use-pwa-install";

/**
 * Offers the browser's install prompt when available, and falls back to
 * "Add to Home Screen" guidance on iOS where no prompt event exists.
 */
export function PwaInstallButton() {
  const { canInstall, installed, isIos, promptInstall } = usePwaInstall();

  if (installed || (!canInstall && !isIos)) return null;

  function handleClick() {
    if (canInstall) {
      void promptInstall().catch(() => {
        toast.error("Couldn’t open the install prompt", {
          description: "Use your browser menu to install Daymark instead.",
        });
      });
      return;
    }

    toast("Install Daymark", {
      description:
        "Tap the Share button in Safari, then choose “Add to Home Screen”.",
      duration: 8000,
      icon: <Share className="size-4" />,
    });
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleClick}
      className="mb-3 h-8 w-full justify-start gap-1.5 rounded-lg bg-card text-[11.5px]"
    >
      <Download className="size-3.5" />
      Install Daymark
    </Button>
  );
}
