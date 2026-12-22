"use client";

import type { jsPDF } from "jspdf";
import { answerKey, blockToLines, type LessonDoc } from "./doc";

const fileName = (title: string, extension: string) =>
  `${title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 60) || "sheet"}.${extension}`;

/* ---------- PDF ---------- */

const FONT = "Golos";

async function loadFont(pdf: jsPDF, file: string, style: "normal" | "bold") {
  const response = await fetch(`/fonts/${file}`);
  if (!response.ok) throw new Error(`Font ${file} not found`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  let binary = "";
  for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  pdf.addFileToVFS(file, btoa(binary));
  pdf.addFont(file, FONT, style);
}

export async function buildPdf(doc: LessonDoc): Promise<jsPDF> {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  // The fonts built into PDF have no Kazakh letters.
  await Promise.all([loadFont(pdf, "GolosText-Regular.ttf", "normal"), loadFont(pdf, "GolosText-Bold.ttf", "bold")]);

  const page = { width: pdf.internal.pageSize.getWidth(), height: pdf.internal.pageSize.getHeight() };
  const left = 72;
  const right = 44;
  const top = 56;
  const width = page.width - left - right;
  let y = top;

  const marginLine = () => {
    pdf.setDrawColor(224, 50, 43);
    pdf.setLineWidth(0.8);
    pdf.line(left - 18, 0, left - 18, page.height);
  };
  const room = (needed: number) => {
    if (y + needed <= page.height - 48) return;
    pdf.addPage();
    marginLine();
    y = top;
  };
  const write = (text: string, size = 10.5, style: "normal" | "bold" = "normal", gap = 4, color: [number, number, number] = [30, 38, 70]) => {
    pdf.setFont(FONT, style);
    pdf.setFontSize(size);
    pdf.setTextColor(...color);
    const step = size * 1.38;
    for (const line of pdf.splitTextToSize(text, width) as string[]) {
      room(step);
      pdf.text(line, left, y);
      y += step;
    }
    y += gap;
  };
  const table = (head: string[], rows: string[][]) => {
    const cell = width / head.length;
    pdf.setFontSize(8.5);
    [head, ...rows].forEach((row, index) => {
      pdf.setFont(FONT, index === 0 ? "bold" : "normal");
      const lines = row.map((value) => pdf.splitTextToSize(value, cell - 10) as string[]);
      const height = Math.max(...lines.map((l) => l.length)) * 11.5 + 9;
      room(height);
      pdf.setFont(FONT, index === 0 ? "bold" : "normal");
      pdf.setFontSize(8.5);
      pdf.setTextColor(30, 38, 70);
      pdf.setDrawColor(190, 199, 226);
      pdf.setLineWidth(0.5);
      lines.forEach((line, i) => {
        pdf.rect(left + i * cell, y - 8, cell, height);
        pdf.text(line, left + i * cell + 5, y + 4);
      });
      y += height;
    });
    y += 14;
  };

  marginLine();
  write(doc.title, 20, "bold", 2, [26, 63, 240]);
  write(doc.meta.join(", "), 9.5, "normal", 12, [92, 101, 140]);
  for (const block of doc.blocks) {
    if (block.t === "heading") {
      y += 8;
      room(48);
      write(block.text, 13, "bold", 3, [11, 27, 82]);
    } else if (block.t === "table") table(block.head, block.rows);
    else if (block.t === "question") {
      room(40);
      blockToLines(block).forEach((line) => write(line, 10.5, "normal", line.startsWith("_") ? 6 : 1));
      y += 6;
    } else blockToLines(block).forEach((line) => write(line));
  }

  const key = answerKey(doc);
  if (key.length) {
    // On its own page, so the first pages can go to students.
    pdf.addPage();
    marginLine();
    y = top;
    write("Answers", 16, "bold", 8, [224, 50, 43]);
    key.forEach((line) => write(line));
  }
  return pdf;
}

export async function exportPdf(doc: LessonDoc) {
  (await buildPdf(doc)).save(fileName(doc.title, "pdf"));
}

/* ---------- Word ---------- */

export async function exportDocx(doc: LessonDoc) {
  const { Document, HeadingLevel, Packer, Paragraph, Table, TableCell, TableRow, TextRun, WidthType } = await import("docx");

  const paragraph = (text: string, options: { bold?: boolean; after?: number } = {}) =>
    new Paragraph({ children: [new TextRun({ text, size: 22, bold: options.bold })], spacing: { after: options.after ?? 90 } });

  const table = (head: string[], rows: string[][]) =>
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [head, ...rows].map(
        (row, index) =>
          new TableRow({
            tableHeader: index === 0,
            children: row.map(
              (value) =>
                new TableCell({
                  margins: { top: 60, bottom: 60, left: 90, right: 90 },
                  children: [new Paragraph({ children: [new TextRun({ text: value, size: 19, bold: index === 0 })] })],
                })
            ),
          })
      ),
    });

  const key = answerKey(doc);
  const file = new Document({
    styles: { default: { document: { run: { font: "Calibri" } } } },
    sections: [
      {
        children: [
          new Paragraph({ text: doc.title, heading: HeadingLevel.HEADING_1, spacing: { after: 80 } }),
          paragraph(doc.meta.join(", "), { after: 240 }),
          ...doc.blocks.flatMap((block) => {
            if (block.t === "heading") {
              return [new Paragraph({ text: block.text, heading: HeadingLevel.HEADING_2, spacing: { before: 240, after: 100 } })];
            }
            if (block.t === "table") return [table(block.head, block.rows), paragraph("")];
            return blockToLines(block).map((line, i) => paragraph(line, { bold: block.t === "rule" && i === 0 }));
          }),
          ...(key.length
            ? [
                new Paragraph({ text: "Answers", heading: HeadingLevel.HEADING_2, pageBreakBefore: true, spacing: { after: 100 } }),
                ...key.map((line) => paragraph(line)),
              ]
            : []),
        ],
      },
    ],
  });

  const url = URL.createObjectURL(await Packer.toBlob(file));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName(doc.title, "docx");
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
