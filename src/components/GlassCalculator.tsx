
import { useMemo, useState } from "react";

import GlassSheetVisualizer from "./GlassSheetVisualizer";

import { generateGlassPanels } from "../utils/glassCalculations";
import { optimizeGlassSheets } from "../utils/glassOptimizer";

import type {
  GlassConfig,
  WindowInput
} from "../types/glass";

// Default calculator settings
const initialConfig: GlassConfig = {
  sheetWidth: 243.84,
  sheetHeight: 121.92,

  overlap: 5,
  cuttingKerf: 0.3,

  // Replace with actual 798-series measurements
  totalWidthDeduction: 0,
  heightDeduction: 0,

  allowRotation: true
};

export default function GlassCalculator() {

  const [windows, setWindows] = useState<WindowInput[]>([
    {
      id: "W1",
      width: 100,
      height: 100,
      quantity: 1
    },
  ]);

  const [config, setConfig] =
    useState<GlassConfig>(initialConfig);

  const result = useMemo(() => {

    try {

      if (windows.length === 0) {
        return {
          panels: [],
          sheets: [],
          error: ""
        };
      }

      const panels = generateGlassPanels(
        windows,
        config
      );

      const sheets = optimizeGlassSheets(
        panels,
        config
      );

      return {
        panels,
        sheets,
        error: ""
      };

    } catch (error) {

      return {
        panels: [],
        sheets: [],
        error:
          error instanceof Error
            ? error.message
            : "Unable to calculate glass."
      };
    }

  }, [windows, config]);

  // Summary calculations
  const totalGlassArea = result.panels.reduce(
    (sum, panel) => sum + panel.area,
    0
  );

  const totalSheetArea =
    result.sheets.length *
    config.sheetWidth *
    config.sheetHeight;

  const utilization =
    totalSheetArea > 0
      ? (totalGlassArea / totalSheetArea) * 100
      : 0;

  // Update window input
  function updateWindow(
    id: string,
    field: "width" | "height" | "quantity",
    value: number
  ) {

    setWindows(current =>
      current.map(window =>
        window.id === id
          ? { ...window, [field]: value }
          : window
      )
    );
  }

  // Add another window
  function addWindow() {

    const newWindow: WindowInput = {
      id: `W-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 6)}`,
      width: 100,
      height: 100,
      quantity: 1
    };

    setWindows(current => [
      ...current,
      newWindow
    ]);
  }

  // Remove window
  function removeWindow(id: string) {

    setWindows(current =>
      current.filter(window => window.id !== id)
    );
  }

  // Update glass configuration
  function updateConfig<K extends keyof GlassConfig>(
    field: K,
    value: GlassConfig[K]
  ) {

    setConfig(current => ({
      ...current,
      [field]: value
    }));
  }

  return (

    <main className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6 bg-primary">

      {/* Header */}

      <header>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Glass Sheet Calculator
        </h1>

        <p className="mt-1 text-sm text-white">
          Calculate glass requirements for multiple sliding windows.
        </p>
      </header>

      {/* WINDOW INPUTS */}

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">

        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">

          <div>
            <h2 className="font-semibold text-slate-900">
              Window Dimensions
            </h2>

            <p className="text-xs text-slate-500">
              All dimensions are in centimeters.
            </p>
          </div>

          <button
            type="button"
            onClick={addWindow}
            className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition hover:bg-primary"
          >
            + Add Window
          </button>

        </div>

        <div className="space-y-3">

          {windows.map((window, index) => (

            <div
              key={window.id}
              className="grid grid-cols-1 items-end gap-3 rounded-xl bg-slate-50 p-3 sm:grid-cols-[1fr_1fr_110px_auto]"
            >

              {/* WIDTH */}

              <label className="block text-sm">

                <span className="mb-1 block font-medium text-slate-700">
                  Window {index + 1} Width (cm)
                </span>

                <input
                  type="number"
                  min="1"
                  step="0.1"
                  value={window.width}
                  onChange={e =>
                    updateWindow(
                      window.id,
                      "width",
                      Number(e.target.value)
                    )
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

              </label>

              {/* HEIGHT */}

              <label className="block text-sm">

                <span className="mb-1 block font-medium text-slate-700">
                  Height (cm)
                </span>

                <input
                  type="number"
                  min="1"
                  step="0.1"
                  value={window.height}
                  onChange={e =>
                    updateWindow(
                      window.id,
                      "height",
                      Number(e.target.value)
                    )
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

              </label>

              {/* QUANTITY */}

              <label className="block text-sm">

                <span className="mb-1 block font-medium text-slate-700">
                  Quantity
                </span>

                <input
                  type="number"
                  min="1"
                  step="1"
                  value={window.quantity}
                  onChange={e =>
                    updateWindow(
                      window.id,
                      "quantity",
                      Math.max(
                        1,
                        Math.floor(Number(e.target.value) || 1)
                      )
                    )
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

              </label>

              {/* REMOVE */}

              <button
                type="button"
                onClick={() => removeWindow(window.id)}
                disabled={windows.length === 1}
                className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Remove
              </button>

            </div>

          ))}

        </div>

      </section>

      {/* GLASS SETTINGS */}

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">

        <h2 className="mb-4 font-semibold text-slate-900">
          Glass & Profile Settings
        </h2>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

          <NumberSetting
            label="Glass Overlap (cm)"
            value={config.overlap}
            onChange={v => updateConfig("overlap", v)}
          />

          <NumberSetting
            label="Total Width Deduction (cm)"
            value={config.totalWidthDeduction}
            onChange={v => updateConfig("totalWidthDeduction", v)}
          />

          <NumberSetting
            label="Height Deduction (cm)"
            value={config.heightDeduction}
            onChange={v => updateConfig("heightDeduction", v)}
          />

          <NumberSetting
            label="Cutting Kerf (cm)"
            value={config.cuttingKerf}
            onChange={v => updateConfig("cuttingKerf", v)}
          />

          <NumberSetting
            label="Sheet Width (cm)"
            value={config.sheetWidth}
            onChange={v => updateConfig("sheetWidth", v)}
          />

          <NumberSetting
            label="Sheet Height (cm)"
            value={config.sheetHeight}
            onChange={v => updateConfig("sheetHeight", v)}
          />

        </div>

        <label className="mt-4 flex items-center gap-2 text-sm text-slate-700">

          <input
            type="checkbox"
            checked={config.allowRotation}
            onChange={e =>
              updateConfig("allowRotation", e.target.checked)
            }
            className="h-4 w-4 rounded border-slate-300 text-blue-600"
          />

          Allow 90° panel rotation

        </label>

        <p className="mt-3 rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-800">
          Profile deductions are placeholders until you enter
          the actual 798-series measurements. Confirm glass
          rotation is allowed for your glass type and process.
        </p>

      </section>

      {/* ERROR MESSAGE */}

      {result.error && (

        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {result.error}
        </div>

      )}

      {/* RESULTS */}

      {!result.error && result.panels.length > 0 && (

        <>

          {/* SUMMARY CARDS */}

          <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">

            <SummaryCard
              label="Required Glass Sheets"
              value={String(result.sheets.length)}
            />

            <SummaryCard
              label="Total Glass Panels"
              value={String(result.panels.length)}
            />

            <SummaryCard
              label="Total Glass Area"
              value={`${(totalGlassArea / 10000).toFixed(2)} m²`}
            />

            <SummaryCard
              label="Sheet Area Utilization"
              value={`${utilization.toFixed(1)}%`}
            />

          </section>

          {/* CUTTING LIST */}

          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">

            <h2 className="mb-3 font-semibold text-slate-900">
              Cutting List — Largest First
            </h2>

            <div className="overflow-x-auto">

              <table className="w-full min-w-[520px] text-left text-sm">

                <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">

                  <tr>
                    <th className="py-2 pr-3">Panel</th>
                    <th className="py-2 pr-3">Window</th>
                    <th className="py-2 pr-3">Width</th>
                    <th className="py-2 pr-3">Height</th>
                    <th className="py-2">Area</th>
                  </tr>

                </thead>

                <tbody>

                  {result.panels.map(panel => (

                    <tr
                      key={panel.id}
                      className="border-b border-slate-100"
                    >

                      <td className="py-2 pr-3 font-medium text-slate-800">
                        {panel.id}
                      </td>

                      <td className="py-2 pr-3 text-slate-600">
                        {panel.windowId}
                      </td>

                      <td className="py-2 pr-3">
                        {panel.width.toFixed(2)} cm
                      </td>

                      <td className="py-2 pr-3">
                        {panel.height.toFixed(2)} cm
                      </td>

                      <td className="py-2">
                        {(panel.area / 10000).toFixed(3)} m²
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          </section>

          {/* VISUALIZER */}

          <GlassSheetVisualizer
            sheets={result.sheets}
            config={config}
          />

        </>

      )}

    </main>
  );
}


// Reusable number input

function NumberSetting({
  label,
  value,
  onChange
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {

  return (

    <label className="block text-sm">

      <span className="mb-1 block font-medium text-slate-700">
        {label}
      </span>

      <input
        type="number"
        min="0"
        step="0.1"
        value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />

    </label>

  );
}


// Reusable summary card

function SummaryCard({
  label,
  value
}: {
  label: string;
  value: string;
}) {

  return (

    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">

      <p className="text-xs font-medium text-slate-500">
        {label}
      </p>

      <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900">
        {value}
      </p>

    </div>

  );

}
