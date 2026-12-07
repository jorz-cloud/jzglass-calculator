
export interface WindowInput {
  id: string;
  width: number;
  height: number;
  quantity: number;
}

export interface GlassConfig {
  sheetWidth: number;
  sheetHeight: number;
  overlap: number;
  cuttingKerf: number;
  totalWidthDeduction: number;
  heightDeduction: number;
  allowRotation: boolean;
}

export interface GlassPanel {
  id: string;
  windowId: string;
  width: number;
  height: number;
  area: number;
}

export interface GlassCut {
  panel: GlassPanel;
  x: number;
  y: number;
  width: number;
  height: number;
  rotated: boolean;
  occupiedWidth: number;
  occupiedHeight: number;
}

export interface GlassSheet {
  id: number;
  cuts: GlassCut[];
}
