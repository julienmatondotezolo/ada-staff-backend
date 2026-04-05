import PDFDocument from "pdfkit";

interface EmployeeCost {
  employee_name: string;
  hours: number;
  hourly_rate: number;
  cost: number;
  shifts: { date: string; start_time: string; end_time: string; hours: number; cost: number }[];
}

interface DailyTotal {
  date: string;
  hours: number;
  cost: number;
}

interface WeeklyCostReportData {
  restaurantName: string;
  weekLabel: string;
  startDate: string;
  endDate: string;
  totalCost: number;
  totalHours: number;
  employees: EmployeeCost[];
  dailyTotals: DailyTotal[];
  language: "nl" | "fr";
}

const ADA_BLUE = "#4d6aff";
const GRAY_600 = "#4b5563";
const GRAY_400 = "#9ca3af";

const translations = {
  nl: {
    title: "Wekelijks Kostenrapport",
    period: "Periode",
    totalLaborCost: "Totale personeelskosten",
    totalHours: "Totaal uren",
    dailyBreakdown: "Dagelijks Overzicht",
    date: "DATUM",
    hours: "UREN",
    cost: "KOST",
    employeeBreakdown: "Overzicht per Medewerker",
    employee: "MEDEWERKER",
    rate: "TARIEF",
    generated: "Gegenereerd door ADA Planning",
  },
  fr: {
    title: "Rapport Hebdomadaire des Coûts",
    period: "Période",
    totalLaborCost: "Coût total du personnel",
    totalHours: "Heures totales",
    dailyBreakdown: "Répartition Journalière",
    date: "DATE",
    hours: "HEURES",
    cost: "COÛT",
    employeeBreakdown: "Répartition par Employé",
    employee: "EMPLOYÉ",
    rate: "TAUX",
    generated: "Généré par ADA Planning",
  },
};

export function generateWeeklyCostReportPdf(data: WeeklyCostReportData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 50 });
    const chunks: Buffer[] = [];
    const t = translations[data.language];

    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const pageWidth = doc.page.width - 100;

    // ─── Header ───
    doc.rect(0, 0, doc.page.width, 100).fill(ADA_BLUE);
    doc.fontSize(24).fillColor("#ffffff").font("Helvetica-Bold")
      .text("ADA Planning", 50, 30);
    doc.fontSize(12).fillColor("rgba(255,255,255,0.85)").font("Helvetica")
      .text(t.title, 50, 60);
    doc.fontSize(10).text(data.weekLabel, 50, 78);

    // ─── Restaurant + period ───
    doc.fillColor("#111827").font("Helvetica-Bold").fontSize(16)
      .text(data.restaurantName, 50, 120);
    doc.fillColor(GRAY_600).font("Helvetica").fontSize(10)
      .text(`${t.period}: ${data.startDate} — ${data.endDate}`, 50, 142);

    // ─── Summary box ───
    const summaryY = 170;
    doc.roundedRect(50, summaryY, pageWidth, 60, 6).fill("#f0f4ff");
    doc.fillColor(ADA_BLUE).font("Helvetica-Bold").fontSize(22)
      .text(`€${data.totalCost.toFixed(2)}`, 70, summaryY + 10);
    doc.fillColor(GRAY_600).font("Helvetica").fontSize(10)
      .text(t.totalLaborCost, 70, summaryY + 38);
    doc.fillColor("#111827").font("Helvetica-Bold").fontSize(22)
      .text(`${data.totalHours.toFixed(1)}h`, 300, summaryY + 10);
    doc.fillColor(GRAY_600).font("Helvetica").fontSize(10)
      .text(t.totalHours, 300, summaryY + 38);

    // ─── Daily breakdown ───
    let y = summaryY + 80;
    doc.fillColor("#111827").font("Helvetica-Bold").fontSize(13)
      .text(t.dailyBreakdown, 50, y);
    y += 22;

    doc.rect(50, y, pageWidth, 20).fill("#f3f4f6");
    doc.fillColor(GRAY_600).font("Helvetica-Bold").fontSize(9);
    doc.text(t.date, 60, y + 5);
    doc.text(t.hours, 300, y + 5);
    doc.text(t.cost, 420, y + 5);
    y += 20;

    doc.font("Helvetica").fontSize(10);
    for (const day of data.dailyTotals) {
      if (y > 720) { doc.addPage(); y = 50; }
      doc.fillColor("#111827").text(day.date, 60, y + 4);
      doc.fillColor(GRAY_600).text(`${day.hours.toFixed(1)}h`, 300, y + 4);
      doc.fillColor("#111827").font("Helvetica-Bold").text(`€${day.cost.toFixed(2)}`, 420, y + 4);
      doc.font("Helvetica");
      y += 22;
      doc.moveTo(50, y).lineTo(50 + pageWidth, y).strokeColor("#e5e7eb").lineWidth(0.5).stroke();
    }

    // ─── Employee breakdown ───
    y += 20;
    if (y > 650) { doc.addPage(); y = 50; }
    doc.fillColor("#111827").font("Helvetica-Bold").fontSize(13)
      .text(t.employeeBreakdown, 50, y);
    y += 22;

    doc.rect(50, y, pageWidth, 20).fill("#f3f4f6");
    doc.fillColor(GRAY_600).font("Helvetica-Bold").fontSize(9);
    doc.text(t.employee, 60, y + 5);
    doc.text(t.hours, 250, y + 5);
    doc.text(t.rate, 340, y + 5);
    doc.text(t.cost, 420, y + 5);
    y += 20;

    doc.font("Helvetica").fontSize(10);
    for (const emp of data.employees) {
      if (y > 720) { doc.addPage(); y = 50; }
      doc.fillColor("#111827").font("Helvetica-Bold").text(emp.employee_name, 60, y + 4);
      doc.font("Helvetica").fillColor(GRAY_600).text(`${emp.hours.toFixed(1)}h`, 250, y + 4);
      doc.text(`€${emp.hourly_rate.toFixed(2)}/h`, 340, y + 4);
      doc.fillColor("#111827").font("Helvetica-Bold").text(`€${emp.cost.toFixed(2)}`, 420, y + 4);
      doc.font("Helvetica");
      y += 20;

      for (const shift of emp.shifts) {
        if (y > 720) { doc.addPage(); y = 50; }
        doc.fillColor(GRAY_400).fontSize(9)
          .text(`${shift.date}  ${shift.start_time} – ${shift.end_time}  (${shift.hours.toFixed(1)}h = €${shift.cost.toFixed(2)})`, 80, y + 3);
        y += 16;
      }
      y += 6;
      doc.moveTo(50, y).lineTo(50 + pageWidth, y).strokeColor("#e5e7eb").lineWidth(0.5).stroke();
      y += 4;
    }

    // ─── Footer ───
    const footerY = doc.page.height - 40;
    doc.fillColor(GRAY_400).font("Helvetica").fontSize(8)
      .text(`${t.generated} — ${new Date().toISOString().split("T")[0]}`, 50, footerY)
      .text(`© ${new Date().getFullYear()} Ada Systems`, 400, footerY);

    doc.end();
  });
}
