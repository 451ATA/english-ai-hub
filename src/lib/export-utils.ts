"use client";

import { jsPDF } from "jspdf";
import { Document, HeadingLevel, Packer, Paragraph, TextRun } from "docx";

export interface ExportSection {
  heading: string;
  lines: string[];
}

export function exportToPdf(title: string, subtitle: string, sections: ExportSection[], filename: string) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const margin = 48;
  const maxWidth = doc.internal.pageSize.getWidth() - margin * 2;
  let y = 56;

  const ensureSpace = (needed = 24) => {
    if (y + needed > doc.internal.pageSize.getHeight() - 56) {
      doc.addPage();
      y = 56;
    }
  };

  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.setTextColor(126, 34, 206);
  const titleLines = doc.splitTextToSize(title, maxWidth);
  doc.text(titleLines, margin, y);
  y += titleLines.length * 22 + 4;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(95, 105, 100);
  doc.text(`English AI Hub  •  ${subtitle}`, margin, y);
  y += 22;

  doc.setDrawColor(210, 220, 215);
  doc.line(margin, y, margin + maxWidth, y);
  y += 20;

  for (const section of sections) {
    ensureSpace(34);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(15, 25, 20);
    doc.text(section.heading, margin, y);
    y += 16;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10.5);
    doc.setTextColor(45, 55, 50);

    for (const line of section.lines) {
      const wrapped = doc.splitTextToSize(line, maxWidth);
      ensureSpace(wrapped.length * 14 + 6);
      doc.text(wrapped, margin, y);
      y += wrapped.length * 14 + 4;
    }
    y += 10;
  }

  doc.save(`${filename.replace(/[^a-z0-9-_]/gi, "_").toLowerCase()}.pdf`);
}

export async function exportToDocx(title: string, subtitle: string, sections: ExportSection[], filename: string) {
  const children: Paragraph[] = [
    new Paragraph({
      text: title,
      heading: HeadingLevel.HEADING_1,
      spacing: { after: 120 },
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: `English AI Hub — ${subtitle}`,
          italics: true,
          color: "7E22CE",
          size: 20,
        }),
      ],
      spacing: { after: 280 },
    }),
  ];

  for (const section of sections) {
    children.push(
      new Paragraph({
        text: section.heading,
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 220, after: 100 },
      })
    );
    for (const line of section.lines) {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: line, size: 22 })],
          spacing: { after: 90 },
        })
      );
    }
  }

  const doc = new Document({
    sections: [{ children }],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${filename.replace(/[^a-z0-9-_]/gi, "_").toLowerCase()}.docx`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function formatPlainText(title: string, subtitle: string, sections: ExportSection[]): string {
  const parts = [`${title}\n${subtitle}\n${"=".repeat(48)}`];
  for (const sec of sections) {
    parts.push(`\n## ${sec.heading}\n${sec.lines.join("\n")}`);
  }
  return parts.join("\n");
}
