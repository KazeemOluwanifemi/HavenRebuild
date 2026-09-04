import React from "react";
import { formatNaira } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface TariffItem {
  description: string;
  grossCharge: number;
  contractedTariff: number;
  copayPercent?: number; // e.g. 10 for 10%
}

interface TariffSettlementCardProps {
  title?: string;
  items: TariffItem[];
  patientName?: string;
}

export const TariffSettlementCard: React.FC<TariffSettlementCardProps> = ({
  title = "HMO Contracted Tariff & Co-pay Settlement",
  items,
  patientName,
}) => {
  const totalGross = items.reduce((acc, curr) => acc + curr.grossCharge, 0);
  const totalContracted = items.reduce((acc, curr) => acc + curr.contractedTariff, 0);
  const totalCopay = items.reduce(
    (acc, curr) => acc + curr.contractedTariff * ((curr.copayPercent ?? 10) / 100),
    0
  );
  const totalHmoLiability = totalContracted - totalCopay;

  return (
    <div className="rounded border border-[#e2e8f0] bg-surface-lowest p-4 sm:p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between border-b border-[#f1f5f9] pb-3">
        <div>
          <h4 className="font-display text-sm font-semibold text-on-surface">
            {title}
          </h4>
          {patientName && (
            <p className="text-xs text-on-surface-variant font-data">
              Enrollee: {patientName}
            </p>
          )}
        </div>
        <Badge variant="enrolled">TARIFF HARMONIZED</Badge>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-[#e2e8f0] text-on-surface-variant font-data uppercase tracking-wider text-[11px] bg-surface-low">
              <th className="py-2.5 px-3">Service Category</th>
              <th className="py-2.5 px-3">Standard Fee</th>
              <th className="py-2.5 px-3">HMO Contracted Rate</th>
              <th className="py-2.5 px-3">Patient Co-pay (10%)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f1f5f9]">
            {items.map((item, idx) => {
              const itemCopay = item.contractedTariff * ((item.copayPercent ?? 10) / 100);
              return (
                <tr key={idx} className="hover:bg-surface-low/50">
                  <td className="py-2.5 px-3 font-medium text-on-surface">
                    {item.description}
                  </td>
                  <td className="py-2.5 px-3 font-data text-on-surface-variant line-through">
                    {formatNaira(item.grossCharge)}
                  </td>
                  <td className="py-2.5 px-3 font-data font-semibold text-primary">
                    {formatNaira(item.contractedTariff)}
                  </td>
                  <td className="py-2.5 px-3 font-data font-semibold text-secondary">
                    {formatNaira(itemCopay)}
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="bg-surface-low/80 font-bold border-t border-[#cbd5e1] text-xs">
              <td className="py-3 px-3 text-on-surface">Total Settlement</td>
              <td className="py-3 px-3 text-on-surface-variant line-through">
                {formatNaira(totalGross)}
              </td>
              <td className="py-3 px-3 text-primary">
                {formatNaira(totalHmoLiability)}{" "}
                <span className="text-[10px] font-normal text-on-surface-variant">
                  (HMO Covers)
                </span>
              </td>
              <td className="py-3 px-3 text-secondary">
                {formatNaira(totalCopay)}{" "}
                <span className="text-[10px] font-normal text-on-surface-variant">
                  (Patient Copay)
                </span>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
};
