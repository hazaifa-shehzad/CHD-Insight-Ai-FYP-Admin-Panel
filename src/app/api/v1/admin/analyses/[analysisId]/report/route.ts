const encoder = new TextEncoder();

const byteLength = (value: string): number => encoder.encode(value).byteLength;

const escapePdfText = (value: string): string =>
  value.replaceAll("\\", "\\\\").replaceAll("(", "\\(").replaceAll(")", "\\)");

const createDummyReport = (analysisId: string): Uint8Array => {
  const reportLines = [
    { text: "CHD Insight AI", size: 22, spacing: 0 },
    { text: "Dummy Finalized Analysis Report", size: 15, spacing: -34 },
    { text: `Analysis ID: ${analysisId}`, size: 11, spacing: -38 },
    { text: "Status: Completed", size: 11, spacing: -22 },
    { text: "Primary result: Tetralogy of Fallot", size: 11, spacing: -22 },
    { text: "Model confidence: 91.8%", size: 11, spacing: -22 },
    { text: "Model version: MVP-1.0.0", size: 11, spacing: -22 },
    {
      text: "This file is a dummy finalized report for admin-panel download testing.",
      size: 10,
      spacing: -42,
    },
    {
      text: "It is read-only and must not be used for clinical decision-making.",
      size: 10,
      spacing: -20,
    },
  ];
  const content = [
    "BT",
    "72 742 Td",
    ...reportLines.flatMap((line) => [
      `/F1 ${line.size} Tf`,
      line.spacing === 0 ? "" : `0 ${line.spacing} Td`,
      `(${escapePdfText(line.text)}) Tj`,
    ]).filter(Boolean),
    "ET",
  ].join("\n");
  const objects = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>\nendobj\n",
    `4 0 obj\n<< /Length ${byteLength(content)} >>\nstream\n${content}\nendstream\nendobj\n`,
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets = [0];

  for (const object of objects) {
    offsets.push(byteLength(pdf));
    pdf += object;
  }

  const xrefOffset = byteLength(pdf);
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  pdf += offsets
    .slice(1)
    .map((offset) => `${offset.toString().padStart(10, "0")} 00000 n \n`)
    .join("");
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\n`;
  pdf += `startxref\n${xrefOffset}\n%%EOF\n`;

  return encoder.encode(pdf);
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ analysisId: string }> },
) {
  const { analysisId } = await params;
  const safeAnalysisId =
    analysisId.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80) || "analysis";
  const filename = `${safeAnalysisId}-finalized-report.pdf`;
  const reportBytes = createDummyReport(safeAnalysisId);
  const report = new ArrayBuffer(reportBytes.byteLength);
  new Uint8Array(report).set(reportBytes);

  return new Response(report, {
    headers: {
      "Cache-Control": "no-store",
      "Content-Disposition": `attachment; filename="${filename}"; filename*=UTF-8''${encodeURIComponent(filename)}`,
      "Content-Length": report.byteLength.toString(),
      "Content-Type": "application/pdf",
      "X-Report-Mode": "demo",
    },
  });
}
