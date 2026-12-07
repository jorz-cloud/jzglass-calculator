
import type {
  GlassConfig,
  GlassCut,
  GlassPanel,
  GlassSheet
} from "../types/glass";

interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface Candidate extends Rect {
  rotated: boolean;
  shortSideFit: number;
  longSideFit: number;
}

export function optimizeGlassSheets(
  inputPanels: GlassPanel[],
  config: GlassConfig
): GlassSheet[] {

  const {
    sheetWidth,
    sheetHeight,
    cuttingKerf,
    allowRotation
  } = config;

  if (
    sheetWidth <= 0 ||
    sheetHeight <= 0 ||
    cuttingKerf < 0
  ) {
    throw new Error("Invalid sheet dimensions or kerf.");
  }

  // Largest panels first
  const panels = [...inputPanels].sort(
    (a, b) => b.area - a.area
  );

  const sheets: {
    free: Rect[];
    cuts: GlassCut[];
  }[] = [];

  function intersects(a: Rect, b: Rect): boolean {
    return (
      a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y
    );
  }

  function contains(a: Rect, b: Rect): boolean {
    return (
      a.x <= b.x &&
      a.y <= b.y &&
      a.x + a.width >= b.x + b.width &&
      a.y + a.height >= b.y + b.height
    );
  }

  function findPosition(
    freeRects: Rect[],
    panel: GlassPanel
  ): Candidate | null {

    let best: Candidate | null = null;

    // Occupied dimensions include cutting allowance.
    const orientations = [
      {
        width: panel.width + cuttingKerf,
        height: panel.height + cuttingKerf,
        rotated: false
      }
    ];

    if (
      allowRotation &&
      Math.abs(panel.width - panel.height) > 0.0001
    ) {
      orientations.push({
        width: panel.height + cuttingKerf,
        height: panel.width + cuttingKerf,
        rotated: true
      });
    }

    for (const free of freeRects) {

      for (const orientation of orientations) {

        if (
          orientation.width > free.width + 0.0001 ||
          orientation.height > free.height + 0.0001
        ) {
          continue;
        }

        const leftoverW =
          free.width - orientation.width;

        const leftoverH =
          free.height - orientation.height;

        const shortSideFit =
          Math.min(leftoverW, leftoverH);

        const longSideFit =
          Math.max(leftoverW, leftoverH);

        if (
          !best ||
          shortSideFit < best.shortSideFit ||
          (
            shortSideFit === best.shortSideFit &&
            longSideFit < best.longSideFit
          )
        ) {
          best = {
            x: free.x,
            y: free.y,
            width: orientation.width,
            height: orientation.height,
            rotated: orientation.rotated,
            shortSideFit,
            longSideFit
          };
        }
      }
    }

    return best;
  }

  function splitAndPrune(
    freeRects: Rect[],
    used: Rect
  ): Rect[] {

    const result: Rect[] = [];

    for (const free of freeRects) {

      if (!intersects(free, used)) {
        result.push(free);
        continue;
      }

      // Left remaining area
      if (used.x > free.x) {
        result.push({
          x: free.x,
          y: free.y,
          width: used.x - free.x,
          height: free.height
        });
      }

      // Right remaining area
      if (used.x + used.width < free.x + free.width) {
        result.push({
          x: used.x + used.width,
          y: free.y,
          width:
            free.x + free.width -
            (used.x + used.width),
          height: free.height
        });
      }

      // Top remaining area
      if (used.y > free.y) {
        result.push({
          x: free.x,
          y: free.y,
          width: free.width,
          height: used.y - free.y
        });
      }

      // Bottom remaining area
      if (used.y + used.height < free.y + free.height) {
        result.push({
          x: free.x,
          y: used.y + used.height,
          width: free.width,
          height:
            free.y + free.height -
            (used.y + used.height)
        });
      }
    }

    const valid = result.filter(
      r => r.width > 0.0001 && r.height > 0.0001
    );

    // Remove duplicate-contained free rectangles
    return valid.filter(
      (rect, index) =>
        !valid.some(
          (other, otherIndex) =>
            otherIndex !== index &&
            contains(other, rect)
        )
    );
  }

  for (const panel of panels) {

    let placed = false;

    // Try existing sheets first
    for (const sheet of sheets) {

      const position = findPosition(
        sheet.free,
        panel
      );

      if (!position) continue;

      const actualWidth = position.rotated
        ? panel.height
        : panel.width;

      const actualHeight = position.rotated
        ? panel.width
        : panel.height;

      sheet.free = splitAndPrune(
        sheet.free,
        position
      );

      sheet.cuts.push({
        panel,
        x: position.x,
        y: position.y,
        width: actualWidth,
        height: actualHeight,
        rotated: position.rotated,
        occupiedWidth: position.width,
        occupiedHeight: position.height
      });

      placed = true;
      break;
    }

    // Create a new sheet if no existing sheet fits
    if (!placed) {

      const newSheet = {
        free: [{
          x: 0,
          y: 0,
          width: sheetWidth,
          height: sheetHeight
        }],
        cuts: [] as GlassCut[]
      };

      const position = findPosition(
        newSheet.free,
        panel
      );

      if (!position) {
        throw new Error(
          `${panel.id} (${panel.width} × ${panel.height} cm) cannot fit on the glass sheet.`
        );
      }

      const actualWidth = position.rotated
        ? panel.height
        : panel.width;

      const actualHeight = position.rotated
        ? panel.width
        : panel.height;

      newSheet.free = splitAndPrune(
        newSheet.free,
        position
      );

      newSheet.cuts.push({
        panel,
        x: position.x,
        y: position.y,
        width: actualWidth,
        height: actualHeight,
        rotated: position.rotated,
        occupiedWidth: position.width,
        occupiedHeight: position.height
      });

      sheets.push(newSheet);
    }
  }

  return sheets.map((sheet, index) => ({
    id: index + 1,
    cuts: sheet.cuts
  }));
}
