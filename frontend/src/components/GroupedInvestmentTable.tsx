import React from "react";
import type { InvestmentModuleSection } from "@/admin/lib/franchisePageHelpers";

interface GroupedInvestmentTableProps {
  invModule: InvestmentModuleSection;
  /** "responsive" on the public page; "desktop" or "mobile" for Admin live preview. */
  previewMode?: "responsive" | "desktop" | "mobile";
}

const isMoneyCell = (val: string): boolean =>
  val.includes("₹") || val.includes("$") || /\bAED\b/i.test(val);

const isPercentCell = (val: string): boolean => val.includes("%");

const cellToneClass = (val: string): string => {
  if (isMoneyCell(val)) return "font-medium text-[#DFAC2A]";
  if (isPercentCell(val)) return "font-semibold text-[#12D363]";
  return "text-[#FAFAFA]/90";
};

export const GroupedInvestmentTable: React.FC<GroupedInvestmentTableProps> = ({
  invModule,
  previewMode = "responsive",
}) => {
  const columns = invModule.columns || [];
  const groups = (invModule.groups || []).filter((g) => g.rows && g.rows.length > 0);
  const dataColumns = columns.slice(2);
  const merged =
    invModule.mergedColumn &&
    (invModule.mergedColumn.top?.trim() || invModule.mergedColumn.bottom?.trim())
      ? invModule.mergedColumn
      : null;

  const totalBodyRows = groups.reduce((acc, g) => acc + g.rows.length, 0);
  if (groups.length === 0 || columns.length < 2) {
    return null;
  }

  const showDesktopClass =
    previewMode === "desktop"
      ? "block"
      : previewMode === "mobile"
      ? "hidden"
      : "hidden lg:block";

  const showMobileClass =
    previewMode === "mobile"
      ? "block"
      : previewMode === "desktop"
      ? "hidden"
      : "lg:hidden";

  // Split data column indices into before/after mergedColumn.afterIndex for mobile cards
  // columns[colIdx] maps to row.cells[colIdx - 2]
  const splitDataIdx =
    merged && merged.afterIndex >= 2 && merged.afterIndex < columns.length - 1
      ? merged.afterIndex - 2
      : -1;

  let runningRowIndex = 0;

  return (
    <div className="space-y-3">
      {/* Desktop Grouped Table */}
      <div className={showDesktopClass}>
        <div tabIndex={0} role="region" aria-label="Investment comparison table" className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0C1A14] shadow-xl shadow-black/30">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr className="border-b border-white/10 bg-[#0B130F]">
                <th className="px-4 py-4 text-[11px] font-bold uppercase tracking-[0.14em] text-[#81988C]">
                  {columns[0]}
                </th>
                <th className="px-4 py-4 text-[11px] font-bold uppercase tracking-[0.14em] text-[#81988C]">
                  {columns[1]}
                </th>
                {dataColumns.map((col, dIdx) => {
                  const colIdx = dIdx + 2;
                  return (
                    <React.Fragment key={colIdx}>
                      <th className="px-4 py-4 text-[11px] font-bold uppercase tracking-[0.14em] text-[#81988C]">
                        {col}
                      </th>
                      {merged && colIdx === merged.afterIndex && (
                        <th className="px-3 py-4" aria-hidden="true" />
                      )}
                    </React.Fragment>
                  );
                })}
              </tr>
            </thead>
            <tbody className="text-sm">
              {groups.map((group, gIdx) =>
                group.rows.map((row, rIdx) => {
                  const currentGlobalIdx = runningRowIndex++;
                  const isFirstGlobal = currentGlobalIdx === 0;
                  const isGroupBoundary = rIdx === group.rows.length - 1 && gIdx < groups.length - 1;

                  return (
                    <tr
                      key={`${gIdx}-${rIdx}`}
                      className={`bg-[#0C1A14] ${
                        isGroupBoundary
                          ? "border-b border-white/15"
                          : "border-b border-white/10 last:border-b-0"
                      }`}
                    >
                      {rIdx === 0 && (
                        <td
                          rowSpan={group.rows.length}
                          className="border-r border-white/10 px-5 py-4 align-middle font-serif text-lg font-normal text-[#FAFAFA]"
                        >
                          {group.label}
                        </td>
                      )}

                      <td className="border-r border-white/10 px-4 py-3.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#81988C] whitespace-nowrap">
                        {row.tier || "—"}
                      </td>

                      {dataColumns.map((_, dIdx) => {
                        const colIdx = dIdx + 2;
                        const cellVal = row.cells[dIdx]?.trim() || "—";
                        return (
                          <React.Fragment key={colIdx}>
                            <td
                              className={`px-4 py-3.5 whitespace-nowrap ${cellToneClass(
                                cellVal,
                              )}`}
                            >
                              {cellVal}
                            </td>
                            {merged && colIdx === merged.afterIndex && isFirstGlobal && (
                              <td
                                rowSpan={totalBodyRows}
                                className="border-x border-white/10 bg-[#0B130F]/60 px-4 py-4 text-center align-middle"
                              >
                                {merged.top && (
                                  <div className="font-serif text-2xl italic font-normal leading-none text-[#FAFAFA]">
                                    {merged.top}
                                  </div>
                                )}
                                {merged.bottom && (
                                  <div className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] leading-snug text-[#81988C] max-w-[110px] mx-auto">
                                    {merged.bottom}
                                  </div>
                                )}
                              </td>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </tr>
                  );
                }),
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards (< 768px — No Table) */}
      <div className={`${showMobileClass} space-y-4`}>
        {groups.map((group, gIdx) => {
          const beforeCols =
            splitDataIdx >= 0 ? dataColumns.slice(0, splitDataIdx + 1) : dataColumns;
          const afterCols =
            splitDataIdx >= 0 ? dataColumns.slice(splitDataIdx + 1) : [];
          const gridColsClass =
            group.rows.length === 1 ? "grid-cols-1" : "grid-cols-2";

          return (
            <div
              key={gIdx}
              className="rounded-2xl border border-white/10 bg-[#0C1A14] p-4 sm:p-5 space-y-4"
            >
              <div className="border-b border-white/10 pb-3">
                <h3 className="font-serif text-xl font-normal text-[#FAFAFA]">
                  {group.label}
                </h3>
              </div>

              {/* Tier Headers + Columns up to merged split */}
              <div className={`grid ${gridColsClass} gap-3`}>
                {group.rows.map((row, rIdx) => (
                  <div
                    key={rIdx}
                    className="rounded-xl border border-white/10 bg-[#0B130F] p-3 space-y-2.5"
                  >
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#DFAC2A] border-b border-white/10 pb-1.5">
                      {row.tier || `${columns[1]} ${rIdx + 1}`}
                    </p>
                    <dl className="space-y-2">
                      {beforeCols.map((colLabel, dIdx) => {
                        const cellVal = row.cells[dIdx]?.trim() || "—";
                        return (
                          <div key={dIdx} className="space-y-0.5">
                            <dt className="text-[10px] uppercase tracking-[0.1em] text-[#81988C] leading-tight">
                              {colLabel}
                            </dt>
                            <dd className={`text-sm ${cellToneClass(cellVal)}`}>
                              {cellVal}
                            </dd>
                          </div>
                        );
                      })}
                    </dl>
                  </div>
                ))}
              </div>

              {/* Merged Condition Shown Once Per Card Between Relevant Values */}
              {merged && splitDataIdx >= 0 && afterCols.length > 0 && (
                <>
                  <div className="flex items-center gap-3 py-0.5">
                    <span className="h-px flex-1 bg-white/10" />
                    <span className="rounded-full border border-[#DFAC2A]/35 bg-[#0B130F] px-3 py-1 text-[11px] text-[#81988C]">
                      <span className="font-serif italic text-sm text-[#FAFAFA]">
                        {merged.top}
                      </span>
                      {merged.top && merged.bottom ? " · " : ""}
                      <span className="uppercase tracking-[0.12em]">
                        {merged.bottom}
                      </span>
                    </span>
                    <span className="h-px flex-1 bg-white/10" />
                  </div>

                  <div className={`grid ${gridColsClass} gap-3`}>
                    {group.rows.map((row, rIdx) => (
                      <div
                        key={rIdx}
                        className="rounded-xl border border-white/10 bg-[#0B130F] p-3 space-y-2"
                      >
                        <dl className="space-y-2">
                          {afterCols.map((colLabel, offsetIdx) => {
                            const dIdx = splitDataIdx + 1 + offsetIdx;
                            const cellVal = row.cells[dIdx]?.trim() || "—";
                            return (
                              <div key={dIdx} className="space-y-0.5">
                                <dt className="text-[10px] uppercase tracking-[0.1em] text-[#81988C] leading-tight">
                                  {colLabel}
                                </dt>
                                <dd className={`text-sm ${cellToneClass(cellVal)}`}>
                                  {cellVal}
                                </dd>
                              </div>
                            );
                          })}
                        </dl>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* Tier Key (shown under the table only if set) */}
      {invModule.tierKey?.trim() && (
        <p className="text-xs leading-relaxed text-[#81988C] px-1">
          {invModule.tierKey}
        </p>
      )}
    </div>
  );
};

export default GroupedInvestmentTable;
