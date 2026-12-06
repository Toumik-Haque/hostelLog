export function buildEmailHtml({ title, preheader = "", bodyHtml, footerNote = "If you did not request this email, you can safely ignore it." }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
</head>
<body style="margin:0;padding:0;background-color:#f6f3fe;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1e1b2e;">
  ${preheader ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${preheader}</div>` : ""}
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f6f3fe;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;background-color:#ffffff;border-radius:14px;border:1px solid rgba(140,82,255,0.16);overflow:hidden;">
          <tr>
            <td style="padding:24px 28px 18px;border-bottom:1px solid #f0ecfa;">
              <table role="presentation" cellspacing="0" cellpadding="0">
                <tr>
                  <td style="vertical-align:middle;padding-right:8px;">
                    <img src="${(process.env.CLIENT_URL || "https://hostellog.netlify.app").replace(/\/$/, "")}/favicon.png" alt="hostelLog" width="26" height="26" style="display:block;border-radius:6px;" />
                  </td>
                  <td style="vertical-align:middle;">
                    <span style="font-size:20px;font-weight:800;letter-spacing:-0.02em;color:#210064;">hostel</span><span style="font-size:20px;font-weight:800;letter-spacing:-0.02em;color:#8c52ff;">Log</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:26px 28px;">
              <h2 style="margin:0 0 12px;font-size:18px;font-weight:700;color:#1e1b2e;line-height:1.3;">${title}</h2>
              <div style="font-size:14px;line-height:1.65;color:#4b5563;">
                ${bodyHtml}
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:16px 28px 22px;background-color:#faf8ff;border-top:1px solid #f0ecfa;font-size:12px;line-height:1.5;color:#6b7280;">
              <p style="margin:0 0 6px;">${footerNote}</p>
              <p style="margin:0;color:#9ca3af;">hostelLog · Alipurduar Government Engineering &amp; Management College</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}
