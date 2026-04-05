import cron from "node-cron";
import { staffDb } from "../lib/database-service";
import { sendEmail } from "../lib/email-service";
import { getWeeklyCostReportHtml } from "../templates/weekly-cost-report-email";
import { generateWeeklyCostReportPdf } from "../templates/weekly-cost-report-pdf";

function calcHours(startTime: string, endTime: string, breakMinutes: number): number {
  const start = new Date(`1970-01-01T${startTime}`);
  const end = new Date(`1970-01-01T${endTime}`);
  let duration = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
  if (duration < 0) duration += 24;
  duration = Math.max(0, duration - breakMinutes / 60);
  return Math.round(duration * 100) / 100;
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  const days = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
  const months = ["jan", "fév", "mar", "avr", "mai", "jun", "jul", "aoû", "sep", "oct", "nov", "déc"];
  return `${days[d.getDay()]} ${d.getDate()} ${months[d.getMonth()]}`;
}

function getWeekDates(): { startDate: string; endDate: string; weekLabel: string } {
  const now = new Date();
  const dayOfWeek = now.getDay();
  const monday = new Date(now);
  monday.setDate(now.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  const fmt = (d: Date) => d.toISOString().split("T")[0];
  const startDate = fmt(monday);
  const endDate = fmt(sunday);
  const weekLabel = `${formatDate(startDate)} – ${formatDate(endDate)} ${monday.getFullYear()}`;

  return { startDate, endDate, weekLabel };
}

function nowFormatted(): string {
  return new Date().toLocaleString("fr-BE", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Brussels",
  });
}

export async function sendWeeklyCostReport(
  restaurantId: string,
  overrideEmail?: string
): Promise<{ success: boolean; error?: string; recipients?: string[] }> {
  try {
    const { startDate, endDate, weekLabel } = getWeekDates();

    // Get labor cost data
    const { shifts } = await staffDb.getLaborCost(restaurantId, startDate, endDate);

    // Skip if no shifts planned
    if (!shifts || shifts.length === 0) {
      console.log(`[WeeklyCost] No shifts for restaurant ${restaurantId} — skipping`);
      return { success: true, recipients: [] };
    }

    // Build employee breakdown with shift details
    const employeeMap = new Map<string, {
      employee_name: string;
      hours: number;
      hourly_rate: number;
      cost: number;
      shifts: { date: string; start_time: string; end_time: string; hours: number; cost: number }[];
    }>();

    const dateMap = new Map<string, { hours: number; cost: number }>();

    for (const shift of shifts) {
      const hours = calcHours(shift.start_time, shift.end_time, shift.break_duration_minutes);
      const cost = Math.round(hours * shift.hourly_rate * 100) / 100;

      const empKey = shift.employee_id;
      const existing = employeeMap.get(empKey);
      const shiftDetail = {
        date: formatDate(shift.scheduled_date),
        start_time: shift.start_time.substring(0, 5),
        end_time: shift.end_time.substring(0, 5),
        hours,
        cost,
      };

      if (existing) {
        existing.hours = Math.round((existing.hours + hours) * 100) / 100;
        existing.cost = Math.round((existing.cost + cost) * 100) / 100;
        existing.shifts.push(shiftDetail);
      } else {
        employeeMap.set(empKey, {
          employee_name: `${shift.employee_first_name} ${shift.employee_last_name}`,
          hours,
          hourly_rate: shift.hourly_rate,
          cost,
          shifts: [shiftDetail],
        });
      }

      const dateKey = shift.scheduled_date;
      const existingDate = dateMap.get(dateKey);
      if (existingDate) {
        existingDate.hours = Math.round((existingDate.hours + hours) * 100) / 100;
        existingDate.cost = Math.round((existingDate.cost + cost) * 100) / 100;
      } else {
        dateMap.set(dateKey, { hours, cost });
      }
    }

    const employees = Array.from(employeeMap.values()).sort((a, b) => b.cost - a.cost);
    const dailyTotals = Array.from(dateMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, data]) => ({ date: formatDate(date), hours: data.hours, cost: data.cost }));

    const totalCost = employees.reduce((sum, e) => sum + e.cost, 0);
    const totalHours = employees.reduce((sum, e) => sum + e.hours, 0);

    const restaurantName = await staffDb.getRestaurantName(restaurantId);

    // Generate both NL and FR PDFs
    const pdfData = { restaurantName, weekLabel, startDate, endDate, totalCost, totalHours, employees, dailyTotals };
    const [pdfNl, pdfFr] = await Promise.all([
      generateWeeklyCostReportPdf({ ...pdfData, language: "nl" }),
      generateWeeklyCostReportPdf({ ...pdfData, language: "fr" }),
    ]);

    // Get owner(s)
    const managers = await staffDb.getRestaurantManagers(restaurantId);
    const owners = managers.filter((m) => m.role === "owner");

    const recipients = overrideEmail
      ? [{ email: overrideEmail, full_name: "Test User" }]
      : owners;

    if (recipients.length === 0) {
      console.log(`[WeeklyCost] No owners found for ${restaurantName} — skipping`);
      return { success: true, recipients: [] };
    }

    // Log recipient info
    const sendTime = nowFormatted();
    const recipientEmails = recipients.map((r) => r.email).filter(Boolean) as string[];
    console.log(`[WeeklyCost] ─────────────────────────────────────`);
    console.log(`[WeeklyCost] Restaurant: ${restaurantName}`);
    console.log(`[WeeklyCost] Week: ${weekLabel}`);
    console.log(`[WeeklyCost] Total cost: €${totalCost.toFixed(2)} | Hours: ${totalHours.toFixed(1)}h`);
    console.log(`[WeeklyCost] Recipients: ${recipientEmails.join(", ")}`);
    console.log(`[WeeklyCost] Send date/time: ${sendTime}`);
    console.log(`[WeeklyCost] ─────────────────────────────────────`);

    // Send to each owner
    for (const owner of recipients) {
      if (!owner.email) continue;

      const html = getWeeklyCostReportHtml({
        ownerName: (owner as any).full_name?.split(" ")[0] || "there",
        restaurantName,
        weekLabel,
        totalCost,
        totalHours,
        employeeCount: employees.length,
        employees: employees.map((e) => ({ name: e.employee_name, hours: e.hours, cost: e.cost })),
        topCostEmployee: employees[0]?.employee_name || "",
      });

      const filePrefix = `rapport-couts-${startDate}-${endDate}`;

      await sendEmail({
        to: owner.email,
        subject: `Rapport hebdomadaire — ${restaurantName} — ${weekLabel}`,
        html,
        attachments: [
          { filename: `${filePrefix}-NL.pdf`, content: pdfNl, content_type: "application/pdf" },
          { filename: `${filePrefix}-FR.pdf`, content: pdfFr, content_type: "application/pdf" },
        ],
      });

      console.log(`[WeeklyCost] ✅ Sent to ${owner.email}`);
      await new Promise((resolve) => setTimeout(resolve, 600));
    }

    return { success: true, recipients: recipientEmails };
  } catch (err: any) {
    console.error("[WeeklyCost] Error:", err);
    return { success: false, error: err.message };
  }
}

/**
 * Run weekly cost report for ALL restaurants.
 * Called by cron every Monday at 7:00 AM Brussels time.
 */
async function runAllRestaurants() {
  console.log(`[WeeklyCost] ═══════════════════════════════════════`);
  console.log(`[WeeklyCost] Running weekly cost reports — ${nowFormatted()}`);
  console.log(`[WeeklyCost] ═══════════════════════════════════════`);
  try {
    const restaurants = await staffDb.getAllRestaurantIds();
    let sent = 0;
    let skipped = 0;
    for (const id of restaurants) {
      const result = await sendWeeklyCostReport(id);
      if (result.recipients && result.recipients.length > 0) sent++;
      else skipped++;
    }
    console.log(`[WeeklyCost] Done: ${sent} sent, ${skipped} skipped (empty planning or no owner)`);
  } catch (err) {
    console.error("[WeeklyCost] Failed to run for all restaurants:", err);
  }
}

/**
 * Schedule weekly cost report: every Monday at 7:00 AM Brussels time
 */
export function scheduleWeeklyCostReport() {
  cron.schedule("0 7 * * 1", () => {
    runAllRestaurants();
  }, { timezone: "Europe/Brussels" });
  console.log("📊 Weekly cost report scheduled: every Monday at 07:00 (Europe/Brussels)");
}
