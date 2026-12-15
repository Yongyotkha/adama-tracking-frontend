import React, { useState } from "react";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import DynamicButton from "../../components/button/DynamicButton";

const GREEN = "#00783F";
const TOTAL_ROW = "#978B87";

const borderThin = {
  top: { style: "thin", color: { argb: "FFCCCCCC" } },
  left: { style: "thin", color: { argb: "FFCCCCCC" } },
  right: { style: "thin", color: { argb: "FFCCCCCC" } },
  bottom: { style: "thin", color: { argb: "FFCCCCCC" } },
};

const fillSolid = (hex) => ({
  type: "pattern",
  pattern: "solid",
  fgColor: { argb: `FF${hex.replace("#", "").toUpperCase()}` },
});

const METRICS = ["Actual (KG)", "Actual (Point)", "Actual (Baht)"];

export default function ExportFarmerSalesExcelButton({
  rows = [],
  groups = [],
  fileName = "Farmer_Sales_Report",
  text = "Export Excel",
  iconSrc = "/img/icons/excel.png",
  className,
}) {
  const [loading, setLoading] = useState(false);

  const handleExport = async () => {
    if (loading) return;
    setLoading(true);

    try {
      const wb = new ExcelJS.Workbook();
      const ws = wb.addWorksheet("Farmer Sales");

      const columnCount = 2 + groups.length * 3;
      const paint = (cell, hex, color = "FFFFFFFF", horizontal = "center") => {
        cell.fill = fillSolid(hex);
        cell.font = { color: { argb: color }, bold: true };
        cell.alignment = { vertical: "middle", horizontal, wrapText: true };
        cell.border = borderThin;
      };

      const farmerRow = ws.getRow(1);
      farmerRow.getCell(1).value = "Farmer";
      ws.mergeCells(1, 1, 1, 2);
      paint(farmerRow.getCell(1), GREEN, "FFFFFFFF", "left");
      groups.forEach((group, index) => {
        const start = 3 + index * 3;
        farmerRow.getCell(start).value = group.name;
        ws.mergeCells(1, start, 1, start + 2);
        paint(farmerRow.getCell(start), GREEN);
      });

      const subRow = ws.getRow(2);
      subRow.getCell(1).value = "Sub Dealer";
      ws.mergeCells(2, 1, 2, 2);
      paint(subRow.getCell(1), "FFFFFF", "FF00783F", "left");
      groups.forEach((group, index) => {
        const start = 3 + index * 3;
        subRow.getCell(start).value = group.subDealer;
        ws.mergeCells(2, start, 2, start + 2);
        paint(subRow.getCell(start), "FFFFFF", "FF374151");
      });

      const bahtRow = ws.getRow(3);
      groups.forEach((group, index) => {
        const start = 3 + index * 3;
        const baht = rows.reduce((sum, row) => sum + (Number(row[group.key]?.[2]) || 0), 0);
        bahtRow.getCell(start).value = `Actual (Baht) ${baht}`;
        ws.mergeCells(3, start, 3, start + 2);
        paint(bahtRow.getCell(start), "FFFFFF", "FF00783F");
      });

      const header = ws.getRow(4);
      header.height = 22;
      ["Product Name", "Pack Size"].forEach((title, idx) => {
        const cell = header.getCell(idx + 1);
        cell.value = title;
        paint(cell, GREEN);
        ws.getColumn(idx + 1).width = idx === 0 ? 26 : 18;
      });
      groups.forEach((group, groupIndex) => {
        METRICS.forEach((title, metricIndex) => {
          const col = 3 + groupIndex * 3 + metricIndex;
          const cell = header.getCell(col);
          cell.value = title;
          paint(cell, GREEN);
          ws.getColumn(col).width = 16;
        });
      });

      rows.forEach((row, idx) => {
        const r = ws.getRow(idx + 5);
        r.getCell(1).value = row.product_name || "-";
        r.getCell(2).value = row.pack_size || "-";
        groups.forEach((group, groupIndex) => {
          const values = row[group.key] || [0, 0, 0];
          values.forEach((value, metricIndex) => {
            r.getCell(3 + groupIndex * 3 + metricIndex).value = Number(value) || 0;
          });
        });
        for (let col = 1; col <= columnCount; col += 1) {
          const cell = r.getCell(col);
          cell.border = borderThin;
          cell.alignment = { vertical: "middle", horizontal: col <= 2 ? "left" : "right" };
        }
      });

      const totalRow = ws.getRow(rows.length + 5);
      totalRow.getCell(1).value = "Total (THB)";
      ws.mergeCells(rows.length + 5, 1, rows.length + 5, 2);
      paint(totalRow.getCell(1), TOTAL_ROW, "FFFFFFFF", "left");
      groups.forEach((group, groupIndex) => {
        [0, 1, 2].forEach((metricIndex) => {
          const sum = rows.reduce((acc, row) => acc + (Number(row[group.key]?.[metricIndex]) || 0), 0);
          const cell = totalRow.getCell(3 + groupIndex * 3 + metricIndex);
          cell.value = sum;
          paint(cell, TOTAL_ROW);
        });
      });

      ws.views = [{ state: "frozen", xSplit: 0, ySplit: 1 }];

      const buffer = await wb.xlsx.writeBuffer();
      saveAs(new Blob([buffer]), `${String(fileName).replace(/[\\/:*?"<>|]+/g, "-")}.xlsx`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DynamicButton
      onClick={handleExport}
      text={loading ? "Exporting..." : text}
      iconSrc={iconSrc}
      className={className || "text-white px-4 py-3 rounded-[4px] bg-[#009845]"}
      disabled={loading}
    />
  );
}
