import { SITE_CONFIG, type Locale } from '@/config/site';
import {
  DEFAULT_EMAIL_TEMPLATES,
  interpolateEmailTokens,
  type EmailTemplateKey,
  type EmailTemplatesBundle,
} from '@/lib/email-templates-contract';

function escapeHtml(str: string | null | undefined): string {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

const DUMMY_VALUES = new Set(['nu', 'no', 'none', 'non', '-', 'da', 'yes', 'oui', 'ja', 'ok', 'n/a']);

export function filterMeaningfulText(val: string | null | undefined): string | null {
  if (!val) return null;
  const trimmed = val.trim();
  if (!trimmed) return null;
  if (DUMMY_VALUES.has(trimmed.toLowerCase())) return null;
  return trimmed;
}

export interface EmailRenderContext {
  firstName?: string;
  lastName?: string;
  fullName?: string;
  date?: string;
  time?: string;
  partySize?: number;
  zone?: string;
  service?: string;
  phone?: string;
  email?: string | null;
  occasion?: string | null;
  notes?: string | null;
  subject?: string;
  company?: string | null;
  locationLabel?: string | null;
  mobileBarRequested?: boolean;
}

const FOOTER_COPY: Record<Locale, { openDaily: string }> = {
  fr: { openDaily: 'Ouvert 7j/7 de 12:00 à 23:00 (Cuisine continue)' },
  nl: { openDaily: '7 dagen per week geopend van 12:00 tot 23:00' },
  en: { openDaily: 'Open daily from 12:00 to 23:00 (All-day kitchen)' },
  ro: { openDaily: 'Deschis zilnic 12:00 – 23:00 (Bucătărie continuă)' },
};

export function buildLuxuryEmailShell({
  lang,
  kicker,
  headline,
  preheader,
  contentHtml,
  ctaHtml,
}: {
  lang: Locale;
  kicker: string;
  headline: string;
  preheader?: string;
  contentHtml: string;
  ctaHtml?: string;
}): string {
  const footerOpen = FOOTER_COPY[lang]?.openDaily || FOOTER_COPY.fr.openDaily;

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(headline)}</title>
  <style>
    body { margin: 0; padding: 0; background-color: #070D17; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #FFFFFF; -webkit-font-smoothing: antialiased; }
    table { border-collapse: collapse; }
    a { color: #C8A96A; text-decoration: none; }
    @media only screen and (max-width: 480px) {
      .email-container { border-radius: 12px !important; }
      .email-pad { padding: 22px 16px !important; }
      .email-title { font-size: 20px !important; }
    }
  </style>
</head>
<body style="margin:0;padding:20px 10px;background-color:#070D17;color:#FFFFFF;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  ${preheader ? `<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">${escapeHtml(preheader)}</div>` : ''}
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="email-container" style="max-width:580px;margin:0 auto;background-color:#0B1424;border-radius:16px;border:1px solid #1C2C45;overflow:hidden;">
    <!-- Header -->
    <tr>
      <td style="padding:26px 24px 20px;text-align:center;background-color:#0F1B30;border-bottom:1px solid #1C2C45;">
        <div style="font-size:10px;font-weight:700;letter-spacing:2.8px;text-transform:uppercase;color:#C8A96A;margin-bottom:8px;">
          ${escapeHtml(kicker)}
        </div>
        <div style="font-size:22px;font-weight:800;letter-spacing:0.6px;color:#FFFFFF;line-height:1.2;">
          Pescobar Seafood
        </div>
        <div style="font-size:12px;color:#8E9EB5;margin-top:5px;">
          Rue Jourdan 18, 1060 Saint-Gilles &bull; Bruxelles
        </div>
      </td>
    </tr>

    <!-- Body -->
    <tr>
      <td class="email-pad" style="padding:28px 24px;">
        <h1 class="email-title" style="font-size:21px;font-weight:700;margin:0 0 16px 0;color:#FFFFFF;line-height:1.3;letter-spacing:-0.01em;">
          ${escapeHtml(headline)}
        </h1>

        ${contentHtml}

        ${ctaHtml ? `<div style="margin-top:26px;padding-top:22px;border-top:1px solid #1C2C45;">${ctaHtml}</div>` : ''}
      </td>
    </tr>

    <!-- Footer -->
    <tr>
      <td style="padding:20px 24px;background-color:#080F1A;border-top:1px solid #152236;text-align:center;font-size:11px;color:#7A8B9E;line-height:1.65;">
        <div style="font-weight:600;color:#B8C7DC;margin-bottom:4px;">
          Pescobar Seafood Bruxelles &bull; ${SITE_CONFIG.vatNumber}
        </div>
        <div>
          ${escapeHtml(footerOpen)}
        </div>
        <div style="margin-top:8px;">
          <a href="tel:${SITE_CONFIG.phoneRaw}" style="color:#DFC286;text-decoration:none;font-weight:600;">${SITE_CONFIG.phone}</a>
          &nbsp;&bull;&nbsp;
          <a href="https://wa.me/${SITE_CONFIG.whatsappNumber}" style="color:#DFC286;text-decoration:none;font-weight:600;">WhatsApp</a>
          &nbsp;&bull;&nbsp;
          <a href="${SITE_CONFIG.domain}" style="color:#8E9EB5;text-decoration:none;">pescobarseafoodbrussels.be</a>
        </div>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function paragraphsToHtml(text: string): string {
  return text
    .split(/\n{2,}/)
    .map(
      (p) =>
        `<p style="font-size:14px;line-height:1.68;color:#D6E0EE;margin:0 0 14px 0;">${escapeHtml(p.trim()).replace(/\n/g, '<br>')}</p>`
    )
    .join('');
}

export function renderEmailTemplatePreview(
  templateKey: EmailTemplateKey,
  locale: Locale,
  bundle: EmailTemplatesBundle,
  ctx: EmailRenderContext
): { subject: string; html: string } {
  const tpl =
    bundle.templates?.[templateKey]?.[locale] ??
    DEFAULT_EMAIL_TEMPLATES.templates[templateKey][locale];

  const firstName = ctx.firstName || 'Alexandru';
  const lastName = ctx.lastName || 'Popescu';
  const fullName = ctx.fullName || `${firstName} ${lastName}`.trim();

  const tokens: Record<string, string | number> = {
    firstName,
    lastName,
    fullName,
    date: ctx.date || '2026-12-05',
    time: ctx.time || '19:30',
    partySize: ctx.partySize ?? 4,
    zone: ctx.zone || 'Salon Principal',
    service: ctx.service || 'Cină (16:00 – 23:00)',
    phone: ctx.phone || '+32 499 00 70 22',
    email: ctx.email || 'client@exemple.be',
    subject: ctx.subject || 'Eveniment Privat / Corporate',
  };

  const subject = interpolateEmailTokens(tpl.subject, tokens);
  const headline = interpolateEmailTokens(tpl.headline, tokens);
  const intro = interpolateEmailTokens(tpl.intro, tokens);
  const body = interpolateEmailTokens(tpl.body, tokens);
  const ctaLabel = interpolateEmailTokens(tpl.ctaLabel, tokens);
  const footerNote = interpolateEmailTokens(tpl.footerNote, tokens);

  const cleanOccasion = filterMeaningfulText(ctx.occasion);
  const cleanNotes = filterMeaningfulText(ctx.notes);

  if (templateKey === 'review_followup') {
    const reviewUrl =
      bundle.reviewAutomation?.googleReviewUrl?.trim() ||
      SITE_CONFIG.address.googleMapsUrl;

    const contentHtml = `
      <p style="font-size:15px;font-weight:600;color:#DFC286;margin:0 0 12px 0;">
        ${escapeHtml(intro)}
      </p>
      ${paragraphsToHtml(body)}
      <div style="margin:20px 0 4px;padding:18px 16px;background-color:#070D17;border:1px solid #263854;border-radius:12px;text-align:center;">
        <div style="font-size:18px;letter-spacing:6px;color:#DFC286;margin-bottom:6px;">
          &#9733;&#9733;&#9733;&#9733;&#9733;
        </div>
        <div style="font-size:12px;color:#9FB0C7;line-height:1.5;">
          Pescobar Seafood Bruxelles &bull; Rue Jourdan 18
        </div>
      </div>
    `;

    const ctaHtml = `
      <div style="text-align:center;">
        <a href="${escapeHtml(reviewUrl)}" style="display:inline-block;padding:14px 28px;background:linear-gradient(90deg,#C8A96A,#DFC286);background-color:#DFC286;color:#070D17;font-weight:800;font-size:14px;border-radius:10px;text-decoration:none;letter-spacing:0.2px;">
          ${escapeHtml(ctaLabel)}
        </a>
        ${footerNote ? `<p style="font-size:12px;color:#8E9EB5;margin:16px 0 0 0;line-height:1.55;">${escapeHtml(footerNote)}</p>` : ''}
      </div>
    `;

    return {
      subject,
      html: buildLuxuryEmailShell({
        lang: locale,
        kicker: 'PESCOBAR SEAFOOD BRUXELLES',
        headline,
        preheader: body.slice(0, 120),
        contentHtml,
        ctaHtml,
      }),
    };
  }

  if (templateKey === 'reservation_customer') {
    const contentHtml = `
      <p style="font-size:15px;font-weight:600;color:#DFC286;margin:0 0 10px 0;">
        ${escapeHtml(intro)}
      </p>
      ${paragraphsToHtml(body)}
      <div style="background-color:#070D17;border:1px solid #1C2C45;border-radius:12px;padding:16px;margin-top:16px;">
        <table width="100%" cellpadding="6" cellspacing="0" style="font-size:13px;color:#FFFFFF;">
          <tr>
            <td style="color:#8E9EB5;width:38%;font-weight:600;">Date &amp; Heure</td>
            <td style="color:#DFC286;font-weight:700;">${escapeHtml(String(tokens.date))} &bull; ${escapeHtml(String(tokens.time))}</td>
          </tr>
          <tr>
            <td style="color:#8E9EB5;font-weight:600;">Convives</td>
            <td style="font-weight:700;color:#FFFFFF;">${escapeHtml(String(tokens.partySize))}</td>
          </tr>
          ${cleanOccasion ? `
          <tr>
            <td style="color:#8E9EB5;font-weight:600;">Occasion</td>
            <td style="color:#DFC286;">${escapeHtml(cleanOccasion)}</td>
          </tr>` : ''}
          ${cleanNotes ? `
          <tr>
            <td style="color:#8E9EB5;font-weight:600;vertical-align:top;">Notes</td>
            <td style="color:#CBD7E6;font-style:italic;">"${escapeHtml(cleanNotes)}"</td>
          </tr>` : ''}
        </table>
      </div>
    `;

    const ctaHtml = `
      <div style="text-align:center;">
        <a href="${SITE_CONFIG.address.googleMapsUrl}" style="display:inline-block;padding:13px 26px;background:linear-gradient(90deg,#C8A96A,#DFC286);background-color:#DFC286;color:#070D17;font-weight:800;font-size:13px;border-radius:10px;text-decoration:none;">
          ${escapeHtml(ctaLabel)}
        </a>
        ${footerNote ? `<p style="font-size:12px;color:#8E9EB5;margin:14px 0 0 0;line-height:1.5;">${escapeHtml(footerNote)}</p>` : ''}
      </div>
    `;

    return {
      subject,
      html: buildLuxuryEmailShell({
        lang: locale,
        kicker: 'CONFIRMATION DE RÉSERVATION',
        headline,
        preheader: `${tokens.date} à ${tokens.time} (${tokens.partySize} pers.)`,
        contentHtml,
        ctaHtml,
      }),
    };
  }

  if (templateKey === 'reservation_admin') {
    const cleanPhone = String(tokens.phone).replace(/[^0-9+]/g, '');
    const waHref = `https://wa.me/${cleanPhone.replace('+', '')}`;

    const contentHtml = `
      <p style="font-size:14px;color:#DFC286;font-weight:600;margin:0 0 8px 0;">
        ${escapeHtml(intro)}
      </p>
      ${paragraphsToHtml(body)}
      <div style="background-color:#070D17;border:1px solid #1C2C45;border-radius:12px;padding:16px;margin-top:14px;">
        <table width="100%" cellpadding="6" cellspacing="0" style="font-size:13px;color:#FFFFFF;">
          <tr>
            <td style="color:#8E9EB5;width:38%;font-weight:600;">Date &amp; Heure</td>
            <td style="color:#DFC286;font-weight:700;">${escapeHtml(String(tokens.date))} &bull; ${escapeHtml(String(tokens.time))}</td>
          </tr>
          <tr>
            <td style="color:#8E9EB5;font-weight:600;">Couverts</td>
            <td style="font-weight:700;">${escapeHtml(String(tokens.partySize))}</td>
          </tr>
          <tr>
            <td style="color:#8E9EB5;font-weight:600;">Client</td>
            <td style="font-weight:700;">${escapeHtml(fullName)}</td>
          </tr>
          <tr>
            <td style="color:#8E9EB5;font-weight:600;">Téléphone</td>
            <td><a href="tel:${escapeHtml(cleanPhone)}" style="color:#DFC286;font-weight:600;">${escapeHtml(String(tokens.phone))}</a></td>
          </tr>
          ${ctx.email ? `
          <tr>
            <td style="color:#8E9EB5;font-weight:600;">E-mail</td>
            <td><a href="mailto:${escapeHtml(ctx.email)}" style="color:#DFC286;">${escapeHtml(ctx.email)}</a></td>
          </tr>` : ''}
          ${cleanOccasion ? `
          <tr>
            <td style="color:#8E9EB5;font-weight:600;">Occasion</td>
            <td style="color:#DFC286;">${escapeHtml(cleanOccasion)}</td>
          </tr>` : ''}
          ${cleanNotes ? `
          <tr>
            <td style="color:#8E9EB5;font-weight:600;vertical-align:top;">Remarques</td>
            <td style="color:#CBD7E6;font-style:italic;">"${escapeHtml(cleanNotes)}"</td>
          </tr>` : ''}
        </table>
      </div>
    `;

    const ctaHtml = `
      <div style="text-align:center;">
        <a href="${escapeHtml(waHref)}" style="display:inline-block;padding:12px 22px;margin:4px;background-color:#DFC286;color:#070D17;font-weight:700;font-size:13px;border-radius:10px;text-decoration:none;">
          ${escapeHtml(ctaLabel)}
        </a>
        <a href="tel:${escapeHtml(cleanPhone)}" style="display:inline-block;padding:12px 22px;margin:4px;background-color:#152338;color:#FFFFFF;font-weight:600;font-size:13px;border-radius:10px;text-decoration:none;border:1px solid #2A3F5F;">
          ${escapeHtml(String(tokens.phone))}
        </a>
        <div style="margin-top:12px;">
          <a href="${SITE_CONFIG.domain}/admin/reservations" style="font-size:12px;color:#8E9EB5;text-decoration:underline;">
            ${escapeHtml(footerNote || 'Ouvrir l’espace administration')}
          </a>
        </div>
      </div>
    `;

    return {
      subject,
      html: buildLuxuryEmailShell({
        lang: locale,
        kicker: 'ADMINISTRATION • RÉSERVATIONS',
        headline,
        preheader: `${tokens.date} ${tokens.time} — ${fullName}`,
        contentHtml,
        ctaHtml,
      }),
    };
  }

  // contact_customer
  const contentHtml = `
    <p style="font-size:15px;font-weight:600;color:#DFC286;margin:0 0 10px 0;">
      ${escapeHtml(intro)}
    </p>
    ${paragraphsToHtml(body)}
  `;

  const ctaHtml = `
    <div style="text-align:center;">
      <a href="${SITE_CONFIG.domain}/${locale}/menu" style="display:inline-block;padding:13px 26px;background:linear-gradient(90deg,#C8A96A,#DFC286);background-color:#DFC286;color:#070D17;font-weight:800;font-size:13px;border-radius:10px;text-decoration:none;">
        ${escapeHtml(ctaLabel)}
      </a>
      ${footerNote ? `<p style="font-size:12px;color:#8E9EB5;margin:14px 0 0 0;line-height:1.5;">${escapeHtml(footerNote)}</p>` : ''}
    </div>
  `;

  return {
    subject,
    html: buildLuxuryEmailShell({
      lang: locale,
      kicker: 'PESCOBAR SEAFOOD BRUXELLES',
      headline,
      preheader: body.slice(0, 110),
      contentHtml,
      ctaHtml,
    }),
  };
}
