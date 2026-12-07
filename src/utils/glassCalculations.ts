
import type { WindowInput, GlassConfig, GlassPanel } from "../types/glass";

export function generateGlassPanels(
  windows: WindowInput[],
  config: GlassConfig
): GlassPanel[] {
  const panels: GlassPanel[] = [];

  windows.forEach((window) => {
    if (
      window.width <= 0 ||
      window.height <= 0 ||
      window.quantity <= 0
    ) {
      throw new Error("Window dimensions and quantity must be greater than zero.");
    }

    // ONE glass panel per window
    const panelWidth =
      window.width + config.overlap - config.totalWidthDeduction;

    const panelHeight =
      window.height - config.heightDeduction;

    if (panelWidth <= 0 || panelHeight <= 0) {
      throw new Error(`Invalid glass dimensions for ${window.id}.`);
    }

    for (let i = 0; i < window.quantity; i++) {
      const width = Number(panelWidth.toFixed(2));
      const height = Number(panelHeight.toFixed(2));

      panels.push({
        id: `${window.id}-G${i + 1}`,
        windowId: window.id,
        width,
        height,
        area: Number((width * height).toFixed(2)),
      });
    }
  });

  // Largest glass panels first
  return panels.sort((a, b) => b.area - a.area);
}
