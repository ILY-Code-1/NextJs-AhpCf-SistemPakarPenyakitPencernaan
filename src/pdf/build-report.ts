import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { ReportModel } from './report-model';

const PRIMARY_700: [number, number, number] = [15, 118, 110];
const PRIMARY_900: [number, number, number] = [19, 78, 74];
const PRIMARY_50: [number, number, number] = [240, 253, 250];
const DANGER: [number, number, number] = [185, 28, 28];
const DANGER_BG: [number, number, number] = [254, 226, 226];
const TEXT_MUTED: [number, number, number] = [71, 85, 105];
const BORDER: [number, number, number] = [203, 213, 225];

const PAGE_W = 210;
const PAGE_H = 297;
const MARGIN = 15;

export function buildReportFileName(model: ReportModel): string {
  return `${model.reportId}.pdf`;
}

export function buildReport(model: ReportModel): jsPDF {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  doc.setFont('helvetica', 'normal');

  let y = MARGIN;

  // === Header: logo + title + ID ===
  doc.setFillColor(...PRIMARY_700);
  doc.roundedRect(MARGIN, y, 9, 9, 1.5, 1.5, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('G', MARGIN + 4.5, y + 6.4, { align: 'center' });

  doc.setTextColor(...PRIMARY_900);
  doc.setFontSize(13);
  doc.text('Gut Analysis Lab', MARGIN + 12, y + 6.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...TEXT_MUTED);
  doc.text('Laporan skrining awal', PAGE_W - MARGIN, y + 3, { align: 'right' });
  doc.setFontSize(9);
  doc.setTextColor(...PRIMARY_900);
  doc.text(`ID ${model.reportId}`, PAGE_W - MARGIN, y + 7.5, { align: 'right' });

  y += 11;
  doc.setDrawColor(...PRIMARY_700);
  doc.setLineWidth(0.5);
  doc.line(MARGIN, y, PAGE_W - MARGIN, y);
  y += 6;

  // === Title + waktu ===
  doc.setTextColor(...PRIMARY_900);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Hasil skrining awal keluhan pencernaan', MARGIN, y);
  y += 5;
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...TEXT_MUTED);
  doc.text(`Dibuat ${model.waktuLabel} WIB`, MARGIN, y);
  y += 7;

  // === Info grid (3 atau 4 kolom bila lama keluhan diisi) ===
  const infos: Array<{ label: string; value: string; danger?: boolean }> = [
    { label: 'Umur', value: model.umurLabel },
    { label: 'Jenis kelamin', value: model.jenisKelaminLabel },
  ];
  if (model.lamaKeluhanHari !== null) {
    infos.push({ label: 'Lama keluhan', value: `${model.lamaKeluhanHari} hari` });
  }
  infos.push({
    label: 'Tanda bahaya',
    value: model.adaRedFlag ? `${model.redFlagYa.length} dijawab Ya` : 'Tidak ada',
    danger: model.adaRedFlag,
  });
  const infoCols = infos.length;
  const infoGap = 2;
  const colW = (PAGE_W - MARGIN * 2 - infoGap * (infoCols - 1)) / infoCols;
  infos.forEach(({ label, value, danger }, i) => {
    const x = MARGIN + i * (colW + infoGap);
    doc.setDrawColor(...BORDER);
    doc.setLineWidth(0.2);
    doc.roundedRect(x, y, colW, 13, 1.5, 1.5);
    doc.setFontSize(8);
    doc.setTextColor(...TEXT_MUTED);
    doc.text(label, x + 3, y + 4.5);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    const color = danger ? DANGER : PRIMARY_900;
    doc.setTextColor(color[0], color[1], color[2]);
    doc.text(value, x + 3, y + 10);
    doc.setFont('helvetica', 'normal');
  });
  y += 17;

  // === Peringatan umur / lama keluhan (warning) ===
  const peringatanTexts: string[] = [];
  if (model.peringatanUmurText) peringatanTexts.push(model.peringatanUmurText);
  if (model.peringatanLamaText) peringatanTexts.push(model.peringatanLamaText);
  if (peringatanTexts.length > 0) {
    const WARNING: [number, number, number] = [180, 83, 9];
    const WARNING_BG: [number, number, number] = [254, 243, 199];
    const combined = peringatanTexts.join(' ');
    const lines = doc.splitTextToSize(combined, PAGE_W - MARGIN * 2 - 6) as string[];
    const bannerH = Math.max(10, 4 + lines.length * 4);
    doc.setFillColor(...WARNING_BG);
    doc.setDrawColor(...WARNING);
    doc.setLineWidth(0.3);
    doc.roundedRect(MARGIN, y, PAGE_W - MARGIN * 2, bannerH, 2, 2, 'FD');
    doc.setTextColor(...WARNING);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text('Peringatan', MARGIN + 3, y + 5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text(lines, MARGIN + 3, y + 9);
    y += bannerH + 4;
  }

  // === Danger banner ===
  if (model.adaRedFlag) {
    const bannerH = 16;
    doc.setFillColor(...DANGER_BG);
    doc.setDrawColor(...DANGER);
    doc.setLineWidth(0.3);
    doc.roundedRect(MARGIN, y, PAGE_W - MARGIN * 2, bannerH, 2, 2, 'FD');
    doc.setTextColor(...DANGER);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('Segera ke fasilitas kesehatan.', MARGIN + 4, y + 5.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    const flagsText =
      'Tanda bahaya yang dijawab Ya: ' +
      model.redFlagYa.map((rf) => rf.pertanyaanAwam).join('; ') +
      '.';
    doc.text(doc.splitTextToSize(flagsText, PAGE_W - MARGIN * 2 - 6), MARGIN + 4, y + 10);
    y += bannerH + 4;
  }

  // === Hasil (top N) ===
  doc.setTextColor(...PRIMARY_900);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  const hasilTitle = model.hasil.length > 0 ? `HASIL (${model.hasil.length} TERATAS)` : 'HASIL';
  doc.text(hasilTitle, MARGIN, y);
  y += 4;

  if (model.hasil.length === 0 || model.status === 'belum_cukup') {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...TEXT_MUTED);
    doc.text(
      'Indikasi belum cukup, sebaiknya konsultasi ke dokter. Jawaban Anda belum cukup kuat ' +
        'mengarah ke salah satu penyakit di dalam sistem.',
      MARGIN,
      y,
      { maxWidth: PAGE_W - MARGIN * 2 },
    );
    y += 10;
  } else {
    const barX = 50;
    const barMaxW = PAGE_W - MARGIN - 40 - barX;
    model.hasil.forEach((h) => {
      const rowY = y + 2.5;
      doc.setFontSize(9.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(...PRIMARY_900);
      doc.text(`${h.peringkat}  ${h.penyakitNama}`, MARGIN, rowY);
      doc.setDrawColor(...BORDER);
      doc.setFillColor(...PRIMARY_50);
      doc.roundedRect(barX, rowY - 2.5, barMaxW, 2.4, 1.2, 1.2, 'FD');
      doc.setFillColor(...PRIMARY_700);
      doc.roundedRect(barX, rowY - 2.5, (barMaxW * Math.min(100, h.persen)) / 100, 2.4, 1.2, 1.2, 'F');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(...TEXT_MUTED);
      doc.text(
        `Tingkat keyakinan sistem: ${Math.round(h.persen)}%`,
        PAGE_W - MARGIN,
        rowY,
        { align: 'right' },
      );
      y += 6;
      if (h.catatanHasil && h.catatanHasil.trim().length > 0) {
        const catatanLines = doc.splitTextToSize(
          `Catatan: ${h.catatanHasil.trim()}`,
          PAGE_W - MARGIN * 2,
        ) as string[];
        doc.setFontSize(8);
        doc.setTextColor(...TEXT_MUTED);
        doc.text(catatanLines, MARGIN, y);
        y += catatanLines.length * 3.5 + 1;
      }
    });
  }
  y += 2;

  // === Saran peringkat 1 ===
  const top1 = model.hasil[0];
  if (top1 && top1.saranLines.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...PRIMARY_900);
    doc.text(`SARAN PENANGANAN AWAL · ${top1.penyakitNama.toUpperCase()}`, MARGIN, y);
    y += 4;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    for (const line of top1.saranLines) {
      const wrapped = doc.splitTextToSize(`• ${line}`, PAGE_W - MARGIN * 2);
      doc.text(wrapped, MARGIN, y);
      y += wrapped.length * 4;
    }
    y += 2;
  }

  // === Gejala dan tingkat keyakinan tabel ===
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...PRIMARY_900);
  doc.text('GEJALA DAN TINGKAT KEYAKINAN ANDA', MARGIN, y);
  y += 2;

  if (model.jawabanTerisi.length > 0) {
    autoTable(doc, {
      startY: y,
      margin: { left: MARGIN, right: MARGIN },
      head: [['Gejala', 'Pertanyaan', 'Jawaban']],
      body: model.jawabanTerisi.map((g) => [g.kode, g.pertanyaanAwam, g.jawabanLabel]),
      styles: { font: 'helvetica', fontSize: 8.5, cellPadding: 2 },
      headStyles: { fillColor: [241, 245, 249], textColor: TEXT_MUTED, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [255, 255, 255] },
      columnStyles: {
        0: { cellWidth: 22 },
        2: { cellWidth: 28, halign: 'right' },
      },
      tableWidth: PAGE_W - MARGIN * 2,
    });
    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 3;
    if (model.gejalaTidakTerjawab > 0) {
      doc.setFontSize(8);
      doc.setTextColor(...TEXT_MUTED);
      doc.text(`${model.gejalaTidakTerjawab} gejala lain dijawab Tidak.`, MARGIN, y);
      y += 5;
    }
  } else {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...TEXT_MUTED);
    doc.text('Tidak ada gejala yang dijawab selain Tidak.', MARGIN, y + 4);
    y += 10;
  }

  // === Disclaimer ===
  y += 2;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...PRIMARY_900);
  doc.text('Bukan diagnosis medis', MARGIN, y);
  y += 4;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...TEXT_MUTED);
  const disclaimerLines = doc.splitTextToSize(
    model.teksDisclaimer || defaultDisclaimer(),
    PAGE_W - MARGIN * 2,
  );
  doc.text(disclaimerLines, MARGIN, y);
  y += disclaimerLines.length * 4;

  // === Footer ===
  doc.setDrawColor(...BORDER);
  doc.setLineWidth(0.2);
  doc.line(MARGIN, PAGE_H - 15, PAGE_W - MARGIN, PAGE_H - 15);
  doc.setFontSize(7.5);
  doc.setTextColor(...TEXT_MUTED);
  doc.text(
    'Gut Analysis Lab · Sistem pakar AHP–Certainty Factor',
    MARGIN,
    PAGE_H - 10,
  );
  doc.text('Halaman 1 dari 1', PAGE_W - MARGIN, PAGE_H - 10, { align: 'right' });

  return doc;
}

export function downloadReport(model: ReportModel): void {
  const pdf = buildReport(model);
  pdf.save(buildReportFileName(model));
}

function defaultDisclaimer(): string {
  return (
    'Gut Analysis Lab memberikan dugaan awal berdasarkan jawaban Anda dan tidak menggantikan ' +
    'pemeriksaan oleh dokter. Jika keluhan berat, menetap, atau memburuk, segera hubungi tenaga kesehatan.'
  );
}
