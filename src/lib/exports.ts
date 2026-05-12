"use client";

import jsPDF from "jspdf";
import * as XLSX from "xlsx";
import type { Deadline, Expense } from "@/types";
import { rupee } from "@/lib/utils";

export function exportPdf(title: string, rows: Array<Expense | Deadline>) {
  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text(title, 14, 18);
  doc.setFontSize(10);
  rows.forEach((row, index) => {
    const y = 30 + index * 8;
    if ("category" in row) {
      doc.text(`${row.date} | ${row.category} | ${rupee.format(row.amount)} | ${row.notes}`, 14, y);
    } else {
      doc.text(`${row.dueDate} | ${row.title} | ${rupee.format(row.amount)} | ${row.paid ? "Paid" : "Due"}`, 14, y);
    }
  });
  doc.save(`${title.toLowerCase().replaceAll(" ", "-")}.pdf`);
}

export function exportExcel(title: string, rows: unknown[]) {
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Report");
  XLSX.writeFile(workbook, `${title.toLowerCase().replaceAll(" ", "-")}.xlsx`);
}
