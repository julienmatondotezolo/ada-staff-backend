interface EmployeeSummary {
  name: string;
  hours: number;
  cost: number;
}

interface WeeklyCostEmailData {
  ownerName: string;
  restaurantName: string;
  weekLabel: string;
  totalCost: number;
  totalHours: number;
  employeeCount: number;
  employees: EmployeeSummary[];
  topCostEmployee: string;
}

export function getWeeklyCostReportHtml(data: WeeklyCostEmailData): string {
  const employeeRows = data.employees.map((e) => `
    <tr>
      <td style="padding:10px 12px;color:#333;font-size:14px;font-weight:500;border-bottom:1px solid #eef0ff;">${e.name}</td>
      <td style="padding:10px 12px;color:#333;font-size:14px;border-bottom:1px solid #eef0ff;text-align:right;">${e.hours.toFixed(1)}h</td>
      <td style="padding:10px 12px;color:#111;font-size:14px;font-weight:600;border-bottom:1px solid #eef0ff;text-align:right;">&euro;${e.cost.toFixed(2)}</td>
    </tr>`).join('');

  return `<!DOCTYPE html>
<html lang="nl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Weekly Cost Report</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f5f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f4f5f7;padding:40px 20px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="background-color:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);">
          <!-- Header -->
          <tr>
            <td style="background-color:#4d6aff;padding:32px 40px;text-align:center;">
              <img src="https://dxxtxdyrovawugvvrhah.supabase.co/storage/v1/object/public/ada/LOGO-ADA.png" alt="ADA" width="100" style="display:block;margin:0 auto 16px;" />
              <h1 style="color:#ffffff;font-size:22px;font-weight:600;margin:0;">Weekly Cost Report</h1>
              <p style="color:rgba(255,255,255,0.85);font-size:14px;margin:8px 0 0;">${data.weekLabel}</p>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding:40px;">
              <p style="color:#333;font-size:16px;line-height:1.6;margin:0 0 24px;">
                Bonjour <strong>${data.ownerName}</strong>,
              </p>
              <p style="color:#333;font-size:16px;line-height:1.6;margin:0 0 32px;">
                Voici le rapport des co&ucirc;ts de personnel pour <strong>${data.restaurantName}</strong> cette semaine.
              </p>

              <!-- Summary Cards -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:0 0 32px;">
                <tr>
                  <td width="50%" style="padding:0 8px 0 0;">
                    <div style="background-color:#f0f4ff;border-radius:8px;padding:20px;text-align:center;">
                      <p style="color:#4d6aff;font-size:28px;font-weight:700;margin:0;">&euro;${data.totalCost.toFixed(2)}</p>
                      <p style="color:#666;font-size:12px;margin:6px 0 0;">Co&ucirc;t total</p>
                    </div>
                  </td>
                  <td width="50%" style="padding:0 0 0 8px;">
                    <div style="background-color:#f0fdf4;border-radius:8px;padding:20px;text-align:center;">
                      <p style="color:#16a34a;font-size:28px;font-weight:700;margin:0;">${data.totalHours.toFixed(1)}h</p>
                      <p style="color:#666;font-size:12px;margin:6px 0 0;">Heures totales</p>
                    </div>
                  </td>
                </tr>
              </table>

              <!-- Employee Table -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f8f9ff;border-radius:8px;border:1px solid #e2e6ff;margin:0 0 24px;border-collapse:collapse;">
                <tr>
                  <td style="padding:10px 12px;color:#666;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;border-bottom:2px solid #e2e6ff;">Employ&eacute;</td>
                  <td style="padding:10px 12px;color:#666;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;border-bottom:2px solid #e2e6ff;text-align:right;">Heures</td>
                  <td style="padding:10px 12px;color:#666;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;border-bottom:2px solid #e2e6ff;text-align:right;">Co&ucirc;t</td>
                </tr>
                ${employeeRows}
                <tr>
                  <td style="padding:12px;color:#111;font-size:14px;font-weight:700;">Total</td>
                  <td style="padding:12px;color:#111;font-size:14px;font-weight:700;text-align:right;">${data.totalHours.toFixed(1)}h</td>
                  <td style="padding:12px;color:#4d6aff;font-size:14px;font-weight:700;text-align:right;">&euro;${data.totalCost.toFixed(2)}</td>
                </tr>
              </table>

              <p style="color:#555;font-size:13px;line-height:1.6;margin:0 0 16px;text-align:center;">
                <strong>${data.employeeCount}</strong> employ&eacute;(s) planifi&eacute;(s) cette semaine
              </p>

              <p style="color:#999;font-size:13px;line-height:1.5;margin:24px 0 0;text-align:center;">
                Le rapport d&eacute;taill&eacute; est joint en pi&egrave;ce jointe (PDF).
              </p>
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="background-color:#f8f9fa;padding:24px 40px;text-align:center;border-top:1px solid #e9ecef;">
              <p style="color:#999;font-size:12px;margin:0;">
                Powered by <strong>ADA</strong> — Planning System<br/>
                &copy; ${new Date().getFullYear()} Ada Systems. Tous droits r&eacute;serv&eacute;s.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
