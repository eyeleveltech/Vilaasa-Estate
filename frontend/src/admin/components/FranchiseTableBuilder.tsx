import React, { useState } from "react";
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Sparkles,
  Calculator,
  Table as TableIcon,
  Monitor,
  Smartphone,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  InvestmentModuleSection,
  InvestmentGroup,
  TIER_TABLE_PRESET,
  DEFAULT_ESTIMATOR_CONFIG,
} from "../lib/franchisePageHelpers";
import { GroupedInvestmentTable } from "@/components/GroupedInvestmentTable";

interface FranchiseTableBuilderProps {
  value: InvestmentModuleSection;
  onChange: (next: InvestmentModuleSection) => void;
}

export const FranchiseTableBuilder: React.FC<FranchiseTableBuilderProps> = ({
  value,
  onChange,
}) => {
  const columns = value.columns || [];
  const rows = value.rows || [];
  const groups = value.groups || [];
  const layout: "flat" | "grouped" = value.layout === "grouped" ? "grouped" : "flat";
  const merged = value.mergedColumn || null;
  const terms = value.termsHighlights || [];
  const estimator = value.estimatorConfig || DEFAULT_ESTIMATOR_CONFIG;
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">("desktop");

  const dataColumns = columns.slice(2);

  const switchLayout = (nextLayout: "flat" | "grouped") => {
    if (nextLayout === layout) return;
    if (nextLayout === "grouped" && columns.length < 3) {
      onChange({
        ...value,
        layout: "grouped",
        columns: ["Format", "Tier", "Investment min", "Investment max", "Area (sq ft)"],
        groups:
          groups.length > 0
            ? groups
            : [{ label: "", rows: [{ tier: "", cells: ["", "", ""] }] }],
      });
      return;
    }
    onChange({ ...value, layout: nextLayout });
  };

  const addGroupedDataColumn = () => {
    const nextCols = [...columns, `Column ${columns.length + 1}`];
    const nextGroups = groups.map((g) => ({
      ...g,
      rows: g.rows.map((r) => ({ ...r, cells: [...r.cells, ""] })),
    }));
    onChange({ ...value, columns: nextCols, groups: nextGroups });
  };

  const removeGroupedDataColumn = (colIdx: number) => {
    if (colIdx < 2 || columns.length <= 3) return;
    const cellIdx = colIdx - 2;
    const nextCols = columns.filter((_, i) => i !== colIdx);
    const nextGroups = groups.map((g) => ({
      ...g,
      rows: g.rows.map((r) => ({
        ...r,
        cells: r.cells.filter((_, i) => i !== cellIdx),
      })),
    }));
    let nextMerged = merged;
    if (merged && merged.afterIndex >= nextCols.length - 1) {
      nextMerged = { ...merged, afterIndex: Math.max(2, nextCols.length - 2) };
    }
    onChange({
      ...value,
      columns: nextCols,
      groups: nextGroups,
      mergedColumn: nextMerged,
    });
  };

  const updateGroups = (nextGroups: InvestmentGroup[]) =>
    onChange({ ...value, groups: nextGroups });

  const addGroup = () => {
    updateGroups([
      ...groups,
      {
        label: "",
        rows: [{ tier: "", cells: dataColumns.map(() => "") }],
      },
    ]);
  };

  const removeGroup = (gIdx: number) => {
    updateGroups(groups.filter((_, i) => i !== gIdx));
  };

  const updateGroupLabel = (gIdx: number, label: string) => {
    updateGroups(groups.map((g, i) => (i === gIdx ? { ...g, label } : g)));
  };

  const addTierRow = (gIdx: number) => {
    updateGroups(
      groups.map((g, i) =>
        i === gIdx
          ? { ...g, rows: [...g.rows, { tier: "", cells: dataColumns.map(() => "") }] }
          : g,
      ),
    );
  };

  const removeTierRow = (gIdx: number, rIdx: number) => {
    updateGroups(
      groups.map((g, i) =>
        i === gIdx ? { ...g, rows: g.rows.filter((_, j) => j !== rIdx) } : g,
      ),
    );
  };

  const updateTierName = (gIdx: number, rIdx: number, tier: string) => {
    updateGroups(
      groups.map((g, i) =>
        i === gIdx
          ? {
              ...g,
              rows: g.rows.map((r, j) => (j === rIdx ? { ...r, tier } : r)),
            }
          : g,
      ),
    );
  };

  const updateGroupCell = (gIdx: number, rIdx: number, dIdx: number, text: string) => {
    updateGroups(
      groups.map((g, i) =>
        i === gIdx
          ? {
              ...g,
              rows: g.rows.map((r, j) => {
                if (j !== rIdx) return r;
                const copy = [...r.cells];
                while (copy.length < dataColumns.length) copy.push("");
                copy[dIdx] = text;
                return { ...r, cells: copy };
              }),
            }
          : g,
      ),
    );
  };

  const updateColumn = (colIdx: number, text: string) => {
    const nextCols = [...columns];
    nextCols[colIdx] = text;
    onChange({ ...value, columns: nextCols });
  };

  const addColumn = () => {
    const nextCols = [...columns, `Column ${columns.length + 1}`];
    const nextRows = rows.map((r) => [...r, ""]);
    onChange({ ...value, columns: nextCols, rows: nextRows });
  };

  const removeColumn = (colIdx: number) => {
    if (columns.length <= 1) return;
    const nextCols = columns.filter((_, i) => i !== colIdx);
    const nextRows = rows.map((r) => r.filter((_, i) => i !== colIdx));
    onChange({ ...value, columns: nextCols, rows: nextRows });
  };

  const addRow = () => {
    const emptyRow = columns.map(() => "");
    onChange({ ...value, rows: [...rows, emptyRow] });
  };

  const updateCell = (rowIdx: number, colIdx: number, text: string) => {
    const nextRows = rows.map((r, rIdx) => {
      if (rIdx !== rowIdx) return r;
      const copy = [...r];
      while (copy.length < columns.length) copy.push("");
      copy[colIdx] = text;
      return copy;
    });
    onChange({ ...value, rows: nextRows });
  };

  const removeRow = (rowIdx: number) => {
    onChange({ ...value, rows: rows.filter((_, i) => i !== rowIdx) });
  };

  const moveRow = (rowIdx: number, dir: -1 | 1) => {
    const target = rowIdx + dir;
    if (target < 0 || target >= rows.length) return;
    const nextRows = [...rows];
    const [moved] = nextRows.splice(rowIdx, 1);
    nextRows.splice(target, 0, moved);
    onChange({ ...value, rows: nextRows });
  };

  const loadPreset = () => {
    onChange({
      ...value,
      heading: value.heading || "Investment Structure",
      columns: [...TIER_TABLE_PRESET.columns],
      rows: TIER_TABLE_PRESET.rows.map((r) => [...r]),
      footnote: TIER_TABLE_PRESET.footnote,
      termsHighlights: TIER_TABLE_PRESET.termsHighlights.map((t) => ({ ...t })),
    });
  };

  const addTermChip = () => {
    onChange({
      ...value,
      termsHighlights: [
        ...terms,
        { id: `term-${Date.now()}`, label: "", value: "" },
      ],
    });
  };

  const updateTermChip = (idx: number, field: "label" | "value", text: string) => {
    const next = terms.map((t, i) => (i === idx ? { ...t, [field]: text } : t));
    onChange({ ...value, termsHighlights: next });
  };

  const removeTermChip = (idx: number) => {
    onChange({
      ...value,
      termsHighlights: terms.filter((_, i) => i !== idx),
    });
  };

  return (
    <div className="space-y-6">
      {/* Heading, Accent & Subheading */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold">Section Heading</Label>
          <Input
            value={value.heading || ""}
            onChange={(e) => onChange({ ...value, heading: e.target.value })}
            placeholder="e.g. Investment structure"
            className="bg-background/60"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold">Heading Accent (Optional, italic emerald)</Label>
          <Input
            value={value.accent || ""}
            onChange={(e) => onChange({ ...value, accent: e.target.value })}
            placeholder="e.g. Primary model"
            maxLength={160}
            className="bg-background/60"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold">Subheading (Optional)</Label>
          <Input
            value={value.subheading || ""}
            onChange={(e) => onChange({ ...value, subheading: e.target.value })}
            placeholder="e.g. Transparent formats with monthly payout protection."
            className="bg-background/60"
          />
        </div>
      </div>

      {/* Layout Mode Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border/60 bg-background/40 px-3.5 py-2.5">
        <div className="space-y-0.5">
          <p className="text-xs font-semibold text-foreground">Table Layout Mode</p>
          <p className="text-[11px] text-muted-foreground">
            Use <strong>Grouped</strong> for row-spanned format groups, an optional merged condition column, and mobile cards.
          </p>
        </div>
        <div className="inline-flex rounded-lg border border-border/70 bg-background p-0.5">
          <button
            type="button"
            onClick={() => switchLayout("flat")}
            className={`min-h-[34px] rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
              layout === "flat"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Flat
          </button>
          <button
            type="button"
            onClick={() => switchLayout("grouped")}
            className={`min-h-[34px] rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
              layout === "grouped"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Grouped
          </button>
        </div>
      </div>

      {layout === "grouped" ? (
        <div className="space-y-5">
          {/* Grouped Column Headers */}
          <div className="rounded-xl border border-border/70 bg-background/40 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs text-muted-foreground">
                <strong className="text-foreground">Column Headers</strong> — first two columns are Group &amp; Tier; remaining columns are data cells.
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addGroupedDataColumn}
                className="h-9 text-xs"
              >
                <Plus className="h-3 w-3 mr-1" />
                Add Data Column
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {columns.map((col, colIdx) => (
                <div key={colIdx} className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      {colIdx === 0
                        ? "Col 1 · Group"
                        : colIdx === 1
                        ? "Col 2 · Tier"
                        : `Col ${colIdx + 1}`}
                    </span>
                    {colIdx >= 2 && columns.length > 3 && (
                      <button
                        type="button"
                        onClick={() => removeGroupedDataColumn(colIdx)}
                        className="text-muted-foreground hover:text-destructive"
                        title="Remove column"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                  <Input
                    value={col}
                    onChange={(e) => updateColumn(colIdx, e.target.value)}
                    placeholder={`Column ${colIdx + 1}`}
                    className="h-8 text-xs bg-background"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Groups & Tier Rows */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs text-muted-foreground">
                <strong className="text-foreground">{groups.length}</strong> group(s) configured
              </p>
              <Button
                type="button"
                size="sm"
                onClick={addGroup}
                className="h-8 text-xs bg-primary text-primary-foreground hover:bg-primary/90"
              >
                <Plus className="h-3.5 w-3.5 mr-1" />
                Add Group
              </Button>
            </div>

            {groups.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border/70 bg-background/30 px-4 py-8 text-center text-xs text-muted-foreground">
                No groups yet. Click <strong>Add Group</strong> to create a grouped investment table.
              </div>
            ) : (
              groups.map((group, gIdx) => (
                <div
                  key={gIdx}
                  className="rounded-xl border border-border/70 bg-background/40 p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-primary shrink-0">
                        Group #{gIdx + 1}
                      </span>
                      <Input
                        value={group.label}
                        onChange={(e) => updateGroupLabel(gIdx, e.target.value)}
                        placeholder={`${columns[0] || "Group"} label`}
                        className="h-8 text-xs font-semibold max-w-xs bg-background"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => addTierRow(gIdx)}
                        className="h-9 text-xs"
                      >
                        <Plus className="h-3 w-3 mr-1" />
                        Add Tier Row
                      </Button>
                      <button
                        type="button"
                        onClick={() => removeGroup(gIdx)}
                        className="p-1.5 text-muted-foreground hover:text-destructive"
                        title="Remove group"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                      <thead>
                        <tr className="border-b border-border/60 text-[10px] uppercase tracking-wider text-muted-foreground">
                          <th className="px-2 py-1.5 w-28">{columns[1] || "Tier"}</th>
                          {dataColumns.map((col, dIdx) => (
                            <th key={dIdx} className="px-2 py-1.5">
                              {col || `Col ${dIdx + 3}`}
                            </th>
                          ))}
                          <th className="w-8" />
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/40">
                        {group.rows.map((row, rIdx) => (
                          <tr key={rIdx}>
                            <td className="p-1.5">
                              <Input
                                value={row.tier}
                                onChange={(e) =>
                                  updateTierName(gIdx, rIdx, e.target.value)
                                }
                                placeholder="Tier"
                                className="h-8 text-xs font-semibold bg-background"
                              />
                            </td>
                            {dataColumns.map((_, dIdx) => (
                              <td key={dIdx} className="p-1.5">
                                <Input
                                  value={row.cells[dIdx] ?? ""}
                                  onChange={(e) =>
                                    updateGroupCell(gIdx, rIdx, dIdx, e.target.value)
                                  }
                                  placeholder="—"
                                  className="h-8 text-xs bg-background"
                                />
                              </td>
                            ))}
                            <td className="p-1.5 text-center">
                              <button
                                type="button"
                                onClick={() => removeTierRow(gIdx, rIdx)}
                                className="p-1 text-muted-foreground hover:text-destructive"
                                title="Remove tier row"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Merged Column & Tier Key Settings */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-xl border border-border/70 bg-background/40 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-foreground">
                  Merged Condition Column (Optional)
                </span>
                <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(merged)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        onChange({
                          ...value,
                          mergedColumn: {
                            afterIndex: Math.max(2, columns.length - 2),
                            top: "or",
                            bottom: "whichever is higher",
                          },
                        });
                      } else {
                        onChange({ ...value, mergedColumn: null });
                      }
                    }}
                  />
                  Enable
                </label>
              </div>

              {merged && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div className="space-y-1">
                    <Label className="text-[11px]">Insert After Column</Label>
                    <select aria-label="Merge after column"
                      value={merged.afterIndex}
                      onChange={(e) =>
                        onChange({
                          ...value,
                          mergedColumn: {
                            ...merged,
                            afterIndex: Number(e.target.value),
                          },
                        })
                      }
                      className="h-8 w-full rounded-md border border-input bg-background px-2 text-xs"
                    >
                      {columns.map((col, idx) =>
                        idx >= 2 && idx < columns.length - 1 ? (
                          <option key={idx} value={idx}>
                            {col || `Col ${idx + 1}`}
                          </option>
                        ) : null,
                      )}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11px]">Top (italic)</Label>
                    <Input
                      value={merged.top}
                      onChange={(e) =>
                        onChange({
                          ...value,
                          mergedColumn: { ...merged, top: e.target.value },
                        })
                      }
                      placeholder="or"
                      className="h-8 text-xs bg-background"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11px]">Bottom (uppercase)</Label>
                    <Input
                      value={merged.bottom}
                      onChange={(e) =>
                        onChange({
                          ...value,
                          mergedColumn: { ...merged, bottom: e.target.value },
                        })
                      }
                      placeholder="whichever is higher"
                      className="h-8 text-xs bg-background"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-border/70 bg-background/40 p-4 space-y-2">
              <Label className="text-xs font-semibold">
                Tier Key (Optional — shown under table only if set)
              </Label>
              <Input
                value={value.tierKey || ""}
                onChange={(e) => onChange({ ...value, tierKey: e.target.value })}
                placeholder="Leave blank if not confirmed"
                maxLength={400}
                className="h-9 text-xs bg-background"
              />
            </div>
          </div>

          {/* Live Desktop + Mobile Preview */}
          {groups.some((g) => g.rows.length > 0) && (
            <div className="admin-dark-preview rounded-xl border border-border/70 bg-[#070D0A] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#DFAC2A]">
                  Live Preview
                </span>
                <div className="inline-flex rounded-lg border border-white/15 bg-[#0B130F] p-0.5">
                  <button
                    type="button"
                    onClick={() => setPreviewDevice("desktop")}
                    className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-md px-3 py-1.5 text-[11px] font-semibold ${
                      previewDevice === "desktop"
                        ? "bg-[#12D363] text-black"
                        : "text-[#81988C] hover:text-white"
                    }`}
                  >
                    <Monitor className="h-3.5 w-3.5" />
                    Desktop
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewDevice("mobile")}
                    className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-md px-3 py-1.5 text-[11px] font-semibold ${
                      previewDevice === "mobile"
                        ? "bg-[#12D363] text-black"
                        : "text-[#81988C] hover:text-white"
                    }`}
                  >
                    <Smartphone className="h-3.5 w-3.5" />
                    Mobile
                  </button>
                </div>
              </div>

              <div className={previewDevice === "mobile" ? "max-w-[390px] mx-auto" : ""}>
                <GroupedInvestmentTable
                  invModule={value}
                  previewMode={previewDevice}
                />
              </div>
            </div>
          )}
        </div>
      ) : (
      <>
      {/* Table Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/60 bg-background/40 px-3 py-2.5">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <TableIcon className="h-4 w-4 text-primary" />
          <span>
            <strong className="text-foreground">{columns.length}</strong> columns ·{" "}
            <strong className="text-foreground">{rows.length}</strong> rows
            {" "}— spell out <strong>Tier 1 City</strong> / <strong>Tier 2 City</strong> clearly.
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={loadPreset}
            className="h-8 text-xs border-primary/40 text-primary hover:bg-primary/10"
          >
            <Sparkles className="h-3.5 w-3.5 mr-1.5" />
            Load Tier 1 / Tier 2 Preset
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addColumn}
            className="h-8 text-xs"
          >
            <Plus className="h-3.5 w-3.5 mr-1" />
            Add Column
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={addRow}
            className="h-8 text-xs bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="h-3.5 w-3.5 mr-1" />
            Add Row
          </Button>
        </div>
      </div>

      {/* Editable Grid Table */}
      <div className="overflow-x-auto rounded-xl border border-border/70 bg-background/40">
        <table className="w-full min-w-[780px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-border/70 bg-muted/30">
              <th className="w-16 px-2 py-2 text-center text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Order
              </th>
              {columns.map((col, colIdx) => (
                <th key={colIdx} className="p-2 align-top">
                  <div className="flex items-center gap-1">
                    <Input
                      value={col}
                      onChange={(e) => updateColumn(colIdx, e.target.value)}
                      placeholder={`Col ${colIdx + 1}`}
                      className="h-8 text-[11px] font-semibold bg-background border-border/60"
                    />
                    {columns.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeColumn(colIdx)}
                        className="p-1 text-muted-foreground hover:text-destructive transition-colors"
                        title="Remove column"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </th>
              ))}
              <th className="w-10 px-2 py-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + 2}
                  className="px-4 py-8 text-center text-muted-foreground"
                >
                  No rows yet. Click <strong>Add Row</strong> or{" "}
                  <strong>Load Tier 1 / Tier 2 Preset</strong> to populate the Investment Structure table.
                </td>
              </tr>
            ) : (
              rows.map((row, rowIdx) => (
                <tr key={rowIdx} className="hover:bg-muted/20">
                  <td className="px-2 py-2 text-center">
                    <div className="inline-flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => moveRow(rowIdx, -1)}
                        disabled={rowIdx === 0}
                        className="p-1 text-muted-foreground hover:text-foreground disabled:opacity-30"
                        title="Move row up"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveRow(rowIdx, 1)}
                        disabled={rowIdx === rows.length - 1}
                        className="p-1 text-muted-foreground hover:text-foreground disabled:opacity-30"
                        title="Move row down"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                  {columns.map((_, colIdx) => (
                    <td key={colIdx} className="p-1.5">
                      <Input
                        value={row[colIdx] ?? ""}
                        onChange={(e) => updateCell(rowIdx, colIdx, e.target.value)}
                        placeholder="—"
                        className="h-8 text-xs bg-background/70 border-border/50"
                      />
                    </td>
                  ))}
                  <td className="px-2 py-2 text-center">
                    <button
                      type="button"
                      onClick={() => removeRow(rowIdx)}
                      className="p-1 text-muted-foreground hover:text-destructive transition-colors"
                      title="Delete row"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      </>
      )}

      {/* Table Footnote */}
      <div className="space-y-1.5">
        <Label className="text-xs font-semibold">
          Table Condition / Footnote (shown cleanly underneath table)
        </Label>
        <Input
          value={value.footnote || ""}
          onChange={(e) => onChange({ ...value, footnote: e.target.value })}
          placeholder="e.g. Condition: Minimum Payout Protection (2% Monthly / 24% Annually) OR 20% on Gross Operating Revenue — whichever is higher."
          className="bg-background/60"
        />
      </div>

      {/* Optional Agreement Terms Strip */}
      <div className="space-y-3 rounded-xl border border-border/60 bg-background/30 p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-foreground">
              Key Commercial Terms Strip (Optional)
            </p>
            <p className="text-[11px] text-muted-foreground">
              e.g. Brand Fee: 10% · Refundable Security Deposit: 90% · Agreement Tenure: 5 Years
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addTermChip}
            className="h-9 text-xs"
          >
            <Plus className="h-3 w-3 mr-1" />
            Add Term
          </Button>
        </div>

        {terms.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {terms.map((term, idx) => (
              <div
                key={term.id || idx}
                className="flex items-start gap-2 rounded-lg border border-border/60 bg-background/70 p-2.5"
              >
                <div className="flex-1 space-y-1.5">
                  <Input
                    value={term.label}
                    onChange={(e) => updateTermChip(idx, "label", e.target.value)}
                    placeholder="Label (e.g. Brand Fee)"
                    className="h-7 text-[11px]"
                  />
                  <Input
                    value={term.value}
                    onChange={(e) => updateTermChip(idx, "value", e.target.value)}
                    placeholder="Value (e.g. 10%)"
                    className="h-8 text-xs font-semibold"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeTermChip(idx)}
                  className="p-1 text-muted-foreground hover:text-destructive"
                  title="Remove term"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Optional Frontend Returns Estimator Toggle */}
      <div className="rounded-xl border border-border/60 bg-background/30 p-4 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Calculator className="h-4 w-4 text-primary mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-semibold text-foreground">
                Optional Returns Estimator (Zero API · Pure Math)
              </p>
              <p className="text-[11px] text-muted-foreground">
                When enabled, visitors can slide or pick an INR investment amount below the table to preview monthly &amp; annual payouts instantly.
              </p>
            </div>
          </div>
          <label className="inline-flex items-center gap-2 cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={Boolean(value.enableEstimator)}
              onChange={(e) =>
                onChange({ ...value, enableEstimator: e.target.checked })
              }
              className="h-4 w-4 accent-primary rounded cursor-pointer"
            />
            <span className="text-xs font-semibold">
              {value.enableEstimator ? "Enabled" : "Off"}
            </span>
          </label>
        </div>

        {value.enableEstimator && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 pt-2 border-t border-border/50">
            <div className="space-y-1">
              <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Min (₹ Lakhs)
              </Label>
              <Input
                type="number"
                value={estimator.minLakhs}
                onChange={(e) =>
                  onChange({
                    ...value,
                    estimatorConfig: {
                      ...estimator,
                      minLakhs: Number(e.target.value) || 75,
                    },
                  })
                }
                className="h-8 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Max (₹ Lakhs)
              </Label>
              <Input
                type="number"
                value={estimator.maxLakhs}
                onChange={(e) =>
                  onChange({
                    ...value,
                    estimatorConfig: {
                      ...estimator,
                      maxLakhs: Number(e.target.value) || 300,
                    },
                  })
                }
                className="h-8 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Default (₹ L)
              </Label>
              <Input
                type="number"
                value={estimator.defaultLakhs}
                onChange={(e) =>
                  onChange({
                    ...value,
                    estimatorConfig: {
                      ...estimator,
                      defaultLakhs: Number(e.target.value) || 100,
                    },
                  })
                }
                className="h-8 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Step (₹ L)
              </Label>
              <Input
                type="number"
                value={estimator.stepLakhs}
                onChange={(e) =>
                  onChange({
                    ...value,
                    estimatorConfig: {
                      ...estimator,
                      stepLakhs: Number(e.target.value) || 25,
                    },
                  })
                }
                className="h-8 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Monthly %
              </Label>
              <Input
                type="number"
                step="0.1"
                value={estimator.monthlyRatePercent}
                onChange={(e) =>
                  onChange({
                    ...value,
                    estimatorConfig: {
                      ...estimator,
                      monthlyRatePercent: Number(e.target.value) || 2,
                    },
                  })
                }
                className="h-8 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Annual %
              </Label>
              <Input
                type="number"
                step="0.1"
                value={estimator.annualRatePercent}
                onChange={(e) =>
                  onChange({
                    ...value,
                    estimatorConfig: {
                      ...estimator,
                      annualRatePercent: Number(e.target.value) || 24,
                    },
                  })
                }
                className="h-8 text-xs"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
