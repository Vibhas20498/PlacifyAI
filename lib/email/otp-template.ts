export interface OtpEmailTemplateParams {
  otp: string;
  userName: string;
  purpose?: 'login' | 'registration';
  appUrl?: string;
}

function escapeHtml(input: string): string {
  return (input || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildOtpEmailHtml({
  otp,
  userName,
  purpose = 'login',
  appUrl = 'https://placify-ai-rh53.vercel.app',
}: OtpEmailTemplateParams): string {
  const safeName = escapeHtml(userName.trim() || 'Candidate');
  const safeOtp = escapeHtml(otp.trim());
  const isRegistration = purpose === 'registration';

  const badgeText = isRegistration ? 'NEW CANDIDATE ONBOARDING' : 'SECURITY LOGIN CODE';
  const headline = isRegistration
    ? 'Activate your Placify account'
    : 'Verify your identity to sign in';
  const leadCopy = isRegistration
    ? 'Enter this single-use 6-digit verification code to activate your account and calibrate your target role benchmarks.'
    : 'Enter this single-use 6-digit verification code to unlock your Placement Readiness Dashboard, Live War Room, and Career Coach.';

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="color-scheme" content="light">
    <meta name="supported-color-schemes" content="light">
    <title>${safeOtp} — Placify Verification Code</title>
    <!--[if mso]>
    <style type="text/css">
      body, table, td { font-family: Arial, Helvetica, sans-serif !important; }
    </style>
    <![endif]-->
  </head>
  <body style="margin: 0; padding: 0; background-color: #FAF8F5; color: #11221E; -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
    <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #FAF8F5; padding: 36px 14px;">
      <tr>
        <td align="center">
          <!-- Main Atelier Container -->
          <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 560px; background-color: #FFFFFF; border: 1px solid #E5E0D8; border-radius: 20px; overflow: hidden; box-shadow: 0 12px 32px rgba(17, 34, 30, 0.06);">
            
            <!-- Burnished Copper Accent Hairline -->
            <tr>
              <td style="height: 4px; background-color: #D95D39; font-size: 0; line-height: 0;">&nbsp;</td>
            </tr>

            <!-- Deep Emerald Atelier Header -->
            <tr>
              <td style="background-color: #0B2E26; padding: 26px 32px;">
                <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
                  <tr>
                    <td align="left" valign="middle">
                      <table role="presentation" border="0" cellspacing="0" cellpadding="0">
                        <tr>
                          <td style="font-family: Georgia, 'Times New Roman', serif; font-size: 22px; font-weight: 800; color: #FAF8F5; letter-spacing: -0.02em;">
                            Placify
                          </td>
                          <td style="padding-left: 8px; vertical-align: middle;">
                            <span style="display: inline-block; background-color: #D95D39; color: #FAF8F5; font-family: 'JetBrains Mono', Consolas, Monaco, monospace; font-size: 10px; font-weight: 700; padding: 3px 7px; border-radius: 5px; letter-spacing: 0.1em;">
                              AI
                            </span>
                          </td>
                        </tr>
                        <tr>
                          <td colspan="2" style="padding-top: 4px; font-family: 'JetBrains Mono', Consolas, Monaco, monospace; font-size: 9px; color: #A7C4BC; letter-spacing: 0.2em; text-transform: uppercase;">
                            PRECISION CAREER ATELIER
                          </td>
                        </tr>
                      </table>
                    </td>
                    <td align="right" valign="middle">
                      <span style="display: inline-block; border: 1px solid rgba(250, 248, 245, 0.22); background-color: rgba(250, 248, 245, 0.08); color: #FAF8F5; font-family: 'JetBrains Mono', Consolas, Monaco, monospace; font-size: 10px; font-weight: 600; padding: 5px 10px; border-radius: 999px; letter-spacing: 0.08em;">
                        ${badgeText}
                      </span>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Greeting & Headline -->
            <tr>
              <td style="padding: 36px 32px 24px 32px;">
                <p style="margin: 0 0 8px 0; font-family: 'JetBrains Mono', Consolas, Monaco, monospace; font-size: 11px; font-weight: 700; color: #D95D39; text-transform: uppercase; letter-spacing: 0.14em;">
                  Hello, ${safeName}
                </p>
                <h1 style="margin: 0 0 14px 0; font-size: 25px; font-weight: 800; letter-spacing: -0.025em; color: #11221E; line-height: 1.25;">
                  ${headline}
                </h1>
                <p style="margin: 0; font-size: 14px; line-height: 1.65; color: #4B5B56;">
                  ${leadCopy}
                </p>

                <!-- Elevated OTP Vault Card -->
                <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="margin: 28px 0;">
                  <tr>
                    <td style="background-color: #FAF8F5; border: 1.5px solid #0F5243; border-radius: 16px; padding: 26px 20px; text-align: center;">
                      <div style="font-family: 'JetBrains Mono', Consolas, Monaco, monospace; font-size: 10px; font-weight: 700; color: #0F5243; letter-spacing: 0.18em; text-transform: uppercase; margin-bottom: 12px;">
                        SINGLE-USE VERIFICATION CODE
                      </div>
                      <div style="display: inline-block; background-color: #FFFFFF; border: 1px solid #DDD6CA; border-radius: 12px; padding: 14px 26px;">
                        <span style="font-family: 'JetBrains Mono', Consolas, Monaco, monospace; font-size: 36px; font-weight: 800; letter-spacing: 0.3em; color: #0F5243; line-height: 1; padding-left: 0.3em;">
                          ${safeOtp}
                        </span>
                      </div>
                      <div style="margin-top: 14px; font-family: 'JetBrains Mono', Consolas, Monaco, monospace; font-size: 11px; font-weight: 600; color: #64746E; letter-spacing: 0.06em;">
                        Valid for <strong style="color: #D95D39;">10 minutes</strong> &bull; Double-click code to copy
                      </div>
                    </td>
                  </tr>
                </table>

                <!-- Primary Action Link -->
                <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-bottom: 28px;">
                  <tr>
                    <td align="center">
                      <a href="${appUrl}/login" target="_blank" style="display: inline-block; background-color: #0F5243; color: #FAF8F5; text-decoration: none; font-size: 13px; font-weight: 700; padding: 12px 26px; border-radius: 12px; letter-spacing: 0.02em;">
                        Open PlacifyAI Workspace &rarr;
                      </a>
                    </td>
                  </tr>
                </table>

                <!-- Compact 3-Row Suite Preview -->
                <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="border-top: 1px solid #EFECE6; padding-top: 22px;">
                  <tr>
                    <td style="font-family: 'JetBrains Mono', Consolas, Monaco, monospace; font-size: 10px; font-weight: 700; color: #7C8B86; text-transform: uppercase; letter-spacing: 0.14em; padding-bottom: 14px;">
                      ACTIVE IN YOUR WORKSPACE
                    </td>
                  </tr>
                  <tr>
                    <td style="padding-bottom: 10px;">
                      <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #FAF8F5; border: 1px solid #EFECE6; border-radius: 10px;">
                        <tr>
                          <td style="padding: 10px 14px; font-size: 12.5px; color: #243833; line-height: 1.45;">
                            <strong style="color: #0F5243; font-family: 'JetBrains Mono', monospace;">01 //</strong>
                            <strong>Placement War Room:</strong> Proctored 4-round company simulation &amp; multi-language sandbox.
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding-bottom: 10px;">
                      <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #FAF8F5; border: 1px solid #EFECE6; border-radius: 10px;">
                        <tr>
                          <td style="padding: 10px 14px; font-size: 12.5px; color: #243833; line-height: 1.45;">
                            <strong style="color: #D95D39; font-family: 'JetBrains Mono', monospace;">02 //</strong>
                            <strong>Live Job &amp; ATS Analyzer:</strong> Real-time open roles matched against your verified skills.
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #FAF8F5; border: 1px solid #EFECE6; border-radius: 10px;">
                        <tr>
                          <td style="padding: 10px 14px; font-size: 12.5px; color: #243833; line-height: 1.45;">
                            <strong style="color: #0F5243; font-family: 'JetBrains Mono', monospace;">03 //</strong>
                            <strong>12 Role Matrices &amp; Coach:</strong> Skill-gap roadmaps &amp; Gemini-powered interview coaching.
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>

                <!-- Security Note -->
                <p style="margin: 24px 0 0 0; font-size: 12px; line-height: 1.6; color: #7C8B86;">
                  Didn&apos;t request this code? You can safely ignore this message — no changes were made to your account. Never share this code with anyone.
                </p>
              </td>
            </tr>

            <!-- Atelier Footer -->
            <tr>
              <td style="background-color: #FAF8F5; border-top: 1px solid #EFECE6; padding: 18px 32px; text-align: center;">
                <p style="margin: 0; font-family: 'JetBrains Mono', Consolas, Monaco, monospace; font-size: 10px; color: #7C8B86; line-height: 1.7; letter-spacing: 0.04em;">
                  PLACIFYAI &bull; PRECISION CAREER INTELLIGENCE<br>
                  &copy; 2026 PlacifyAI &middot; Sent securely for ${escapeHtml(purpose)} verification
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
