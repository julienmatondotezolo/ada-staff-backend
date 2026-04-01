/**
 * HTML email template for weekly shift notification sent to employees
 * Supports NL, FR, EN
 */

interface ShiftEntry {
  date: string; // formatted date
  startTime: string;
  endTime: string;
  position: string;
}

interface WeeklyShiftNotificationData {
  employeeName: string;
  restaurantName: string;
  weekLabel: string;
  shifts: ShiftEntry[];
  responseUrl: string;
  language?: string;
}

const translations: Record<string, Record<string, string>> = {
  nl: {
    title: 'Jouw Werkrooster',
    greeting: 'Hallo',
    intro: 'Hieronder vind je jouw planning voor de komende week bij',
    confirmPrompt: 'Gelieve je beschikbaarheid te bevestigen.',
    dayHeader: '📅 Dag',
    timeHeader: '🕐 Uur',
    positionHeader: '👤 Functie',
    noPosition: 'Niet gespecificeerd',
    shiftsThisWeek: 'deze week',
    shift: 'shift',
    shifts: 'shifts',
    confirm: '✅ Bevestigen',
    linkValid: 'Deze link is 3 dagen geldig. Heb je vragen? Neem dan rechtstreeks contact op met je verantwoordelijke.',
    footer: 'Planning Systeem',
    rights: 'Alle rechten voorbehouden.',
  },
  fr: {
    title: 'Votre Planning',
    greeting: 'Bonjour',
    intro: 'Voici votre planning pour la semaine à venir chez',
    confirmPrompt: 'Veuillez confirmer votre disponibilité.',
    dayHeader: '📅 Jour',
    timeHeader: '🕐 Heure',
    positionHeader: '👤 Poste',
    noPosition: 'Non spécifié',
    shiftsThisWeek: 'cette semaine',
    shift: 'service',
    shifts: 'services',
    confirm: '✅ Confirmer',
    linkValid: 'Ce lien est valable 3 jours. Si vous avez des questions, contactez directement votre responsable.',
    footer: 'Système de Planning',
    rights: 'Tous droits réservés.',
  },
  en: {
    title: 'Your Work Schedule',
    greeting: 'Hello',
    intro: 'Below you will find your schedule for the upcoming week at',
    confirmPrompt: 'Please confirm your availability.',
    dayHeader: '📅 Day',
    timeHeader: '🕐 Time',
    positionHeader: '👤 Position',
    noPosition: 'Not specified',
    shiftsThisWeek: 'this week',
    shift: 'shift',
    shifts: 'shifts',
    confirm: '✅ Confirm',
    linkValid: 'This link is valid for 3 days. If you have questions, please contact your manager directly.',
    footer: 'Planning System',
    rights: 'All rights reserved.',
  },
};

function getT(language?: string): Record<string, string> {
  return translations[language || 'nl'] || translations.nl;
}

export function getWeeklyShiftNotificationHtml(data: WeeklyShiftNotificationData): string {
  const t = getT(data.language);

  const shiftRows = data.shifts.map(s => `
    <tr>
      <td style="padding:10px 12px;color:#333;font-size:14px;font-weight:600;border-bottom:1px solid #eef0ff;">${s.date}</td>
      <td style="padding:10px 12px;color:#333;font-size:14px;border-bottom:1px solid #eef0ff;">${s.startTime} – ${s.endTime}</td>
      <td style="padding:10px 12px;color:#333;font-size:14px;border-bottom:1px solid #eef0ff;">${s.position || t.noPosition}</td>
    </tr>`).join('');

  const lang = data.language || 'nl';

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${t.title}</title>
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
              <h1 style="color:#ffffff;font-size:22px;font-weight:600;margin:0;">${t.title}</h1>
              <p style="color:rgba(255,255,255,0.85);font-size:14px;margin:8px 0 0;">${data.weekLabel}</p>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding:40px;">
              <p style="color:#333;font-size:16px;line-height:1.6;margin:0 0 24px;">
                ${t.greeting} <strong>${data.employeeName}</strong>,
              </p>
              <p style="color:#333;font-size:16px;line-height:1.6;margin:0 0 24px;">
                ${t.intro} <strong>${data.restaurantName}</strong>. ${t.confirmPrompt}
              </p>

              <!-- Shifts Table -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f8f9ff;border-radius:8px;border:1px solid #e2e6ff;margin:0 0 32px;border-collapse:collapse;">
                <tr>
                  <td style="padding:10px 12px;color:#666;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;border-bottom:2px solid #e2e6ff;">${t.dayHeader}</td>
                  <td style="padding:10px 12px;color:#666;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;border-bottom:2px solid #e2e6ff;">${t.timeHeader}</td>
                  <td style="padding:10px 12px;color:#666;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;border-bottom:2px solid #e2e6ff;">${t.positionHeader}</td>
                </tr>
                ${shiftRows}
              </table>

              <p style="color:#555;font-size:14px;line-height:1.6;margin:0 0 32px;text-align:center;">
                <strong>${data.shifts.length} ${data.shifts.length > 1 ? t.shifts : t.shift}</strong> ${t.shiftsThisWeek}
              </p>

              <!-- Action Buttons -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td align="center" style="padding:0 0 16px;">
                    <a href="${data.responseUrl}" style="display:inline-block;background-color:#4d6aff;color:#ffffff;text-decoration:none;font-size:16px;font-weight:600;padding:14px 48px;border-radius:8px;min-width:200px;text-align:center;">
                      ${t.confirm}
                    </a>
                  </td>
                </tr>
              </table>

              <p style="color:#999;font-size:13px;line-height:1.5;margin:24px 0 0;text-align:center;">
                ${t.linkValid}
              </p>
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="background-color:#f8f9fa;padding:24px 40px;text-align:center;border-top:1px solid #e9ecef;">
              <p style="color:#999;font-size:12px;margin:0;">
                Powered by <strong>ADA</strong> — ${t.footer}<br/>
                © ${new Date().getFullYear()} Ada Systems. ${t.rights}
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
