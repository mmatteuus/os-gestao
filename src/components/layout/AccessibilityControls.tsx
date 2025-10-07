import { Button } from "@/components/ui/button";
import { useAccessibility } from "@/hooks/useAccessibility";
import { cn } from "@/lib/utils";
import { Contrast } from "lucide-react";

interface AccessibilityControlsProps {
  className?: string;
}

export function AccessibilityControls({ className }: AccessibilityControlsProps) {
  const { fontScale, increaseFont, decreaseFont, resetFont, highContrast, toggleContrast } = useAccessibility();

  return (
    <div className={cn("flex items-center gap-1", className)}>
      <Button
        variant="outline"
        size="icon"
        aria-label="Diminuir fonte"
        onClick={decreaseFont}
        disabled={fontScale <= 0.85}
      >
        <span className="text-sm font-semibold">A-</span>
      </Button>
      <Button
        variant="outline"
        size="icon"
        aria-label="Restaurar tamanho da fonte"
        onClick={resetFont}
        disabled={Math.abs(fontScale - 1) < 0.01}
      >
        <span className="text-sm font-semibold">A</span>
      </Button>
      <Button
        variant="outline"
        size="icon"
        aria-label="Aumentar fonte"
        onClick={increaseFont}
        disabled={fontScale >= 1.3}
      >
        <span className="text-sm font-semibold">A+</span>
      </Button>
      <Button
        variant={highContrast ? "default" : "outline"}
        size="icon"
        aria-label="Alternar alto contraste"
        aria-pressed={highContrast}
        onClick={toggleContrast}
      >
        <Contrast className="h-4 w-4" />
      </Button>
    </div>
  );
}
