
import type {
  GlassConfig,
  GlassSheet
} from "../types/glass";

interface Props {
  sheets: GlassSheet[];
  config: GlassConfig;
}

const panelColors = [
  "#2563eb",
  "#0d9488",
  "#7c3aed",
  "#ea580c",
  "#0891b2",
  "#65a30d",
  "#db2777",
  "#475569"
];

export default function GlassSheetVisualizer({
  sheets,
  config
}: Props) {

  if (sheets.length === 0) return null;

  return (
    <section className="space-y-5">

      <div>
        <h2 className="text-xl font-bold text-white">
          Glass Cutting Layout
        </h2>

        <p className="text-sm text-white">
          Visual arrangement of glass panels on each 8 × 4 ft sheet.
        </p>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">

        {sheets.map(sheet => {

          const usedArea = sheet.cuts.reduce(
            (sum, cut) =>
              sum + cut.width * cut.height,
            0
          );

          const sheetArea =
            config.sheetWidth * config.sheetHeight;

          const utilization =
            (usedArea / sheetArea) * 100;

          return (

            <div
              key={sheet.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >

              <div className="mb-4 flex items-center justify-between">

                <div>
                  <h3 className="font-bold text-slate-900">
                    Glass Sheet {sheet.id}
                  </h3>

                  <p className="text-xs text-slate-500">
                    {config.sheetWidth} × {config.sheetHeight} cm
                  </p>
                </div>

                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                  {utilization.toFixed(1)}% utilized
                </span>

              </div>

              {/* SVG cutting diagram */}

              <div className="overflow-hidden rounded-lg border border-slate-300 bg-slate-100 p-1">

                <svg
                  viewBox={`0 0 ${config.sheetWidth} ${config.sheetHeight}`}
                  className="block h-auto w-full"
                  role="img"
                  aria-label={`Glass sheet ${sheet.id} cutting diagram`}
                >

                  <rect
                    x="0"
                    y="0"
                    width={config.sheetWidth}
                    height={config.sheetHeight}
                    fill="#f8fafc"
                    stroke="#334155"
                    strokeWidth="0.7"
                  />

                  {sheet.cuts.map((cut, index) => {

                    const color =
                      panelColors[index % panelColors.length];

                    const fontSize = Math.max(
                      3.2,
                      Math.min(
                        6,
                        cut.width / 16,
                        cut.height / 10
                      )
                    );

                    return (

                      <g key={cut.panel.id}>

                        <rect
                          x={cut.x}
                          y={cut.y}
                          width={cut.width}
                          height={cut.height}
                          fill={color}
                          fillOpacity="0.18"
                          stroke={color}
                          strokeWidth="0.8"
                        />

                        <text
                          x={cut.x + cut.width / 2}
                          y={cut.y + cut.height / 2 - fontSize * 0.35}
                          textAnchor="middle"
                          fontSize={fontSize}
                          fontWeight="600"
                          fill="#0f172a"
                        >
                          {cut.panel.id}
                        </text>

                        <text
                          x={cut.x + cut.width / 2}
                          y={cut.y + cut.height / 2 + fontSize * 1.1}
                          textAnchor="middle"
                          fontSize={Math.max(2.8, fontSize * 0.78)}
                          fill="#334155"
                        >
                          {cut.width.toFixed(1)} × {cut.height.toFixed(1)}
                        </text>

                      </g>
                    );
                  })}

                </svg>

              </div>

              {/* Cutting list per sheet */}

              <div className="mt-4 space-y-2">

                {sheet.cuts.map((cut, index) => (

                  <div
                    key={cut.panel.id}
                    className="flex items-center justify-between gap-3 text-xs"
                  >

                    <span className="flex items-center gap-2">

                      <span
                        className="h-3 w-3 rounded-sm"
                        style={{
                          backgroundColor:
                            panelColors[index % panelColors.length]
                        }}
                      />

                      <span className="font-medium text-slate-700">
                        {cut.panel.id}
                      </span>

                    </span>

                    <span className="text-slate-500">
                      {cut.width.toFixed(2)} × {cut.height.toFixed(2)} cm
                      {cut.rotated ? " (Rotated)" : ""}
                    </span>

                  </div>

                ))}

              </div>

            </div>

          );
        })}

      </div>

    </section>
  );
}
