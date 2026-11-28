import { Resend } from 'resend';
import { SITE_CONFIG, type Locale } from '@/config/site';
import { getCachedRestaurantSettings } from '@/lib/admin/settings-repo';
import { renderEmailTemplatePreview } from '@/lib/email-renderer';
import { resolveEmailTemplatesBundle } from '@/lib/email-templates-contract';
import type { ReservationService, ReservationZone, ReservationStatus } from '@/lib/reservations-contract';

const resendApiKey = process.env.RESEND_API_KEY;
export const resend = resendApiKey ? new Resend(resendApiKey) : null;

// Default sender address: uses onboarding@resend.dev until pescobarseafoodbrussels.be is verified
export function getFromEmail(): string {
  return (
    process.env.RESEND_FROM_EMAIL?.trim() ||
    'Pescobar Seafood Bruxelles <onboarding@resend.dev>'
  );
}

// Restaurant notification inbox
export function getAlertEmail(): string {
  return (
    process.env.RESERVATION_ALERT_EMAIL?.trim() ||
    SITE_CONFIG.email ||
    'pescobarbrussels@gmail.com'
  );
}

function escapeHtml(str: string | null | undefined): string {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Filters out dummy, placeholder, or non-meaningful text like 'nu', 'no', 'da', '-', etc.
 * Ensures email tables display only genuine, meaningful notes and occasions.
 */
export function isMeaningfulValue(val: string | null | undefined): boolean {
  if (!val) return false;
  const trimmed = val.trim();
  if (!trimmed) return false;
  const normalized = trimmed.toLowerCase();
  const dummyValues = new Set([
    'nu',
    'no',
    'none',
    'non',
    '-',
    '--',
    '---',
    '/',
    '\\',
    'da',
    'yes',
    'oui',
    'ja',
    'ok',
    'okay',
    'n/a',
    'na',
    'rien',
    'aucun',
    'aucune',
    'pas',
    'nein',
    'geen',
    'pas de remarques',
    'pas de remarque',
    'geen opmerkingen',
    'nu am',
    'nimic',
    'fara',
    'fără',
    'null',
    'undefined',
    'sans',
    'standard',
  ]);
  if (dummyValues.has(normalized)) return false;
  if (/^[-_./\\,\s]+$/.test(normalized)) return false;
  return true;
}

const ZONE_NAMES: Record<Locale, Record<ReservationZone, string>> = {
  fr: {
    main: 'Salle Principale',
    window_terrace: 'Terrasse Vitrée',
    lounge: 'Table de Groupe / Lounge',
  },
  nl: {
    main: 'Hoofdzaal',
    window_terrace: 'Glazen Terras',
    lounge: 'Groepstafel / Lounge',
  },
  en: {
    main: 'Main Dining Room',
    window_terrace: 'Glass Terrace',
    lounge: 'Group Table / Lounge',
  },
  ro: {
    main: 'Salonul Principal',
    window_terrace: 'Terasă Vitrată',
    lounge: 'Masă de Grup / Lounge',
  },
};

const SERVICE_NAMES: Record<Locale, Record<ReservationService, string>> = {
  fr: { lunch: 'Déjeuner (12:00 – 16:00)', dinner: 'Dîner (16:00 – 23:00)' },
  nl: { lunch: 'Lunch (12:00 – 16:00)', dinner: 'Diner (16:00 – 23:00)' },
  en: { lunch: 'Lunch (12:00 – 16:00)', dinner: 'Dinner (16:00 – 23:00)' },
  ro: { lunch: 'Prânz (12:00 – 16:00)', dinner: 'Cină (16:00 – 23:00)' },
};

function formatDisplayDate(dateStr: string, locale: Locale): string {
  try {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dateObj = new Date(y, m - 1, d);
    const lang = locale === 'ro' ? 'ro-RO' : locale === 'nl' ? 'nl-BE' : locale === 'en' ? 'en-GB' : 'fr-BE';
    return dateObj.toLocaleDateString(lang, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

// Reusable Luxury Midnight Marine & Champagne Gold email container
function buildEmailTemplate({
  title,
  preheader,
  contentHtml,
  ctaHtml,
}: {
  title: string;
  preheader?: string;
  contentHtml: string;
  ctaHtml?: string;
}): string {
  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <style>
    body { margin: 0; padding: 0; background-color: #070D17; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #FFFFFF; -webkit-font-smoothing: antialiased; }
    table { border-collapse: collapse; }
    a { color: #C8A96A; text-decoration: none; }
  </style>
</head>
<body style="margin:0;padding:32px 12px;background-color:#070D17;color:#FFFFFF;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;">
  ${preheader ? `<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:#070D17;">${escapeHtml(preheader)}</div>` : ''}
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background-color:#0C1524;border-radius:16px;border:1px solid #1E2D44;overflow:hidden;box-shadow:0 16px 40px rgba(0,0,0,0.5);">
    <!-- Header -->
    <tr>
      <td style="padding:32px 28px 24px;text-align:center;background:linear-gradient(180deg,#101C30 0%,#0C1524 100%);border-bottom:1px solid #1E2D44;">
        <div style="font-size:10px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:#C8A96A;margin-bottom:8px;">
          RESTAURANT FRUITS DE MER &bull; BRUXELLES
        </div>
        <div style="font-size:24px;font-weight:700;letter-spacing:1px;color:#FFFFFF;line-height:1.2;margin:0 0 6px 0;">
          Pescobar Seafood Bruxelles
        </div>
        <div style="font-size:12px;color:#8E9EB5;letter-spacing:0.3px;">
          Rue Jourdan 18, 1060 Saint-Gilles &bull; Quartier Louise
        </div>
      </td>
    </tr>

    <!-- Body -->
    <tr>
      <td style="padding:32px 28px;">
        <h1 style="font-size:20px;font-weight:700;margin:0 0 20px 0;color:#FFFFFF;line-height:1.35;letter-spacing:0.2px;">
          ${escapeHtml(title)}
        </h1>

        ${contentHtml}

        ${ctaHtml ? `<div style="margin-top:28px;padding-top:24px;border-top:1px solid #1E2D44;">${ctaHtml}</div>` : ''}
      </td>
    </tr>

    <!-- Footer -->
    <tr>
      <td style="padding:24px 28px;background-color:#070D17;border-top:1px solid #142032;text-align:center;font-size:12px;color:#7A8B9E;line-height:1.6;">
        <div style="font-weight:600;color:#A9B8CC;margin-bottom:6px;letter-spacing:0.3px;">
          Pescobar Seafood Bruxelles &bull; SRL BE 1022.567.070
        </div>
        <div style="color:#8E9EB5;font-size:12px;">
          Ouvert 7j/7 de 12:00 à 23:00 (Cuisine continue)
        </div>
        <div style="margin-top:10px;">
          <a href="tel:${SITE_CONFIG.phoneRaw}" style="color:#C8A96A;text-decoration:none;font-weight:600;margin:0 6px;">${SITE_CONFIG.phone}</a>
          &bull;
          <a href="https://wa.me/${SITE_CONFIG.whatsappNumber}" style="color:#25D366;text-decoration:none;font-weight:600;margin:0 6px;">WhatsApp</a>
          &bull;
          <a href="${SITE_CONFIG.domain}" style="color:#C8A96A;text-decoration:none;margin:0 6px;">pescobarseafoodbruxelles.be</a>
        </div>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

// -------------------------------------------------------------
// RESERVATIONS
// -------------------------------------------------------------

export interface ReservationEmailData {
  id?: string | null;
  reservationDate: string;
  reservationTime: string;
  service: ReservationService;
  partySize: number;
  zone: ReservationZone;
  firstName: string;
  lastName: string;
  phone: string;
  email?: string | null;
  occasion?: string | null;
  notes?: string | null;
  locale?: Locale;
}

interface CustomerEmailLabels {
  summaryTitle: string;
  date: string;
  time: string;
  guests: string;
  guestsCount: (count: number) => string;
  zone: string;
  contact: string;
  phone: string;
  occasion: string;
  notes: string;
  accessTitle: string;
  accessAddress: string;
  accessTransports: string;
  accessParking: string;
  contactNote: string;
  menuCta: string;
}

const CUSTOMER_LABELS: Record<Locale, CustomerEmailLabels> = {
  fr: {
    summaryTitle: 'Récapitulatif de votre réservation',
    date: 'Date',
    time: 'Heure',
    guests: 'Couverts',
    guestsCount: (n) => `${n} personne${n > 1 ? 's' : ''}`,
    zone: 'Espace souhaité',
    contact: 'Nom du contact',
    phone: 'Téléphone',
    occasion: 'Occasion',
    notes: 'Demandes particulières',
    accessTitle: 'Accès & informations pratiques',
    accessAddress: 'Rue Jourdan 18, 1060 Saint-Gilles (à 250m de la Place Stéphanie & Avenue Louise)',
    accessTransports: 'Métro Louise (lignes 2 & 6) à 3 min à pied • Trams 8, 92, 93, 97 (Arrêt Stéphanie)',
    accessParking: 'Interparking Stéphanie-Louise (Avenue Louise 83) & Interparking Toison d’Or',
    contactNote: `Pour toute question ou modification, notre équipe reste à votre entière disposition au ${SITE_CONFIG.phone} ou par WhatsApp.`,
    menuCta: 'Découvrir la carte & les plateaux',
  },
  nl: {
    summaryTitle: 'Overzicht van uw reservering',
    date: 'Datum',
    time: 'Tijdstip',
    guests: 'Aantal gasten',
    guestsCount: (n) => `${n} ${n > 1 ? 'personen' : 'persoon'}`,
    zone: 'Gewenste ruimte',
    contact: 'Contactpersoon',
    phone: 'Telefoon',
    occasion: 'Gelegenheid',
    notes: 'Speciale wensen',
    accessTitle: 'Bereikbaarheid & praktische informatie',
    accessAddress: 'Jourdanstraat 18, 1060 Sint-Gillis (op 250m van het Stefaniaplein & Louizalaan)',
    accessTransports: 'Metro Louiza (lijnen 2 & 6) op 3 min loopafstand • Trams 8, 92, 93, 97 (Halte Stefania)',
    accessParking: 'Interparking Stéphanie-Louise (Louizalaan 83) & Interparking Gulden Vlies',
    contactNote: `Mocht u later zijn of uw reservering willen aanpassen, neem dan gerust contact met ons op via ${SITE_CONFIG.phone} of WhatsApp.`,
    menuCta: 'Bekijk de menukaart & plateaus',
  },
  en: {
    summaryTitle: 'Reservation Summary',
    date: 'Date',
    time: 'Time',
    guests: 'Guests',
    guestsCount: (n) => `${n} guest${n > 1 ? 's' : ''}`,
    zone: 'Seating area',
    contact: 'Guest name',
    phone: 'Phone',
    occasion: 'Occasion',
    notes: 'Special requests',
    accessTitle: 'Access & practical details',
    accessAddress: 'Rue Jourdan 18, 1060 Saint-Gilles (250m from Place Stéphanie & Avenue Louise)',
    accessTransports: 'Metro Louise (lines 2 & 6) 3 min walk • Trams 8, 92, 93, 97 (Stop Stéphanie)',
    accessParking: 'Interparking Stéphanie-Louise (Avenue Louise 83) & Interparking Toison d’Or',
    contactNote: `If you are running late or wish to adjust your reservation, reach out to us anytime at ${SITE_CONFIG.phone} or via WhatsApp.`,
    menuCta: 'Discover our menu & seafood platters',
  },
  ro: {
    summaryTitle: 'Sumarul rezervării dumneavoastră',
    date: 'Dată',
    time: 'Oră',
    guests: 'Oaspeți',
    guestsCount: (n) => `${n} ${n > 1 ? 'persoane' : 'persoană'}`,
    zone: 'Zonă preferată',
    contact: 'Persoană de contact',
    phone: 'Telefon',
    occasion: 'Ocazie',
    notes: 'Observații speciale',
    accessTitle: 'Acces & informații utile',
    accessAddress: 'Rue Jourdan 18, 1060 Saint-Gilles (la 250m de Place Stéphanie & Avenue Louise)',
    accessTransports: 'Metrou Louise (liniile 2 & 6) la 3 min de mers pe jos • Tramvaie 8, 92, 93, 97 (Stația Stéphanie)',
    accessParking: 'Interparking Stéphanie-Louise (Avenue Louise 83) & Interparking Toison d’Or',
    contactNote: `Pentru orice întârziere sau modificare a rezervării, vă stăm cu drag la dispoziție la ${SITE_CONFIG.phone} sau pe WhatsApp.`,
    menuCta: 'Consultați meniul & platourile noastre',
  },
};

export async function sendReservationEmail(data: ReservationEmailData): Promise<{
  adminSent: boolean;
  customerSent: boolean;
  errors?: string[];
}> {
  if (!resend) {
    console.warn('[Resend] RESEND_API_KEY is not set. Skipping reservation email dispatch.');
    return { adminSent: false, customerSent: false, errors: ['No API key'] };
  }

  const locale = (['fr', 'nl', 'en', 'ro'].includes(data.locale || '') ? data.locale : 'fr') as Locale;
  const fullName = [data.firstName.trim(), data.lastName.trim()].filter(Boolean).join(' ');
  const formattedDate = formatDisplayDate(data.reservationDate, locale);
  const zoneName = ZONE_NAMES[locale][data.zone] || data.zone;
  const serviceName = SERVICE_NAMES[locale][data.service] || data.service;
  const cleanPhone = data.phone.replace(/[^0-9+]/g, '');
  const fromEmail = getFromEmail();
  const alertEmail = getAlertEmail();

  const hasOccasion = isMeaningfulValue(data.occasion);
  const hasNotes = isMeaningfulValue(data.notes);

  const errors: string[] = [];
  let adminSent = false;
  let customerSent = false;

  const { settings } = await getCachedRestaurantSettings();
  const templatesBundle = resolveEmailTemplatesBundle(settings.email_templates);

  // 1. Admin Alert Email (Sent to restaurant)
  try {
    const renderedAdmin = renderEmailTemplatePreview(
      'reservation_admin',
      locale,
      templatesBundle,
      {
        firstName: data.firstName.trim(),
        lastName: data.lastName.trim() === '-' ? '' : data.lastName.trim(),
        fullName,
        date: formattedDate,
        time: data.reservationTime,
        partySize: data.partySize,
        zone: zoneName,
        service: serviceName,
        phone: data.phone,
        email: data.email,
        occasion: hasOccasion ? data.occasion : null,
        notes: hasNotes ? data.notes : null,
      }
    );

    const adminRes = await resend.emails.send({
      from: fromEmail,
      to: alertEmail,
      subject: renderedAdmin.subject,
      html: renderedAdmin.html,
    });

    if (adminRes.error) {
      console.error('[Resend] Error sending admin reservation alert:', adminRes.error);
      errors.push(`Admin email error: ${adminRes.error.message}`);
    } else {
      adminSent = true;
      console.log('[Resend] Admin reservation alert sent successfully:', adminRes.data?.id);
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[Resend] Exception sending admin reservation alert:', msg);
    errors.push(`Admin email exception: ${msg}`);
  }

  // 2. Customer Confirmation Email (if customer provided an email)
  if (data.email && data.email.includes('@')) {
    try {
      const renderedCustomer = renderEmailTemplatePreview(
        'reservation_customer',
        locale,
        templatesBundle,
        {
          firstName: data.firstName.trim(),
          lastName: data.lastName.trim() === '-' ? '' : data.lastName.trim(),
          fullName,
          date: formattedDate,
          time: data.reservationTime,
          partySize: data.partySize,
          zone: zoneName,
          service: serviceName,
          phone: data.phone,
          email: data.email,
          occasion: hasOccasion ? data.occasion : null,
          notes: hasNotes ? data.notes : null,
        }
      );

      const custRes = await resend.emails.send({
        from: fromEmail,
        to: data.email,
        subject: renderedCustomer.subject,
        html: renderedCustomer.html,
        replyTo: SITE_CONFIG.email,
      });

      if (custRes.error) {
        console.warn('[Resend Sandbox Notice] Customer confirmation email could not be delivered to non-account address:', custRes.error.message);
        errors.push(`Customer email note: ${custRes.error.message}`);
      } else {
        customerSent = true;
        console.log('[Resend] Customer confirmation email sent:', custRes.data?.id);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn('[Resend] Exception delivering customer confirmation email:', msg);
      errors.push(`Customer email exception: ${msg}`);
    }
  }

  return { adminSent, customerSent, errors: errors.length ? errors : undefined };
}

// -------------------------------------------------------------
// CONTACT FORM
// -------------------------------------------------------------

export interface ContactEmailData {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  subject: string;
  message: string;
  locale?: Locale;
}

export async function sendContactEmail(data: ContactEmailData): Promise<{
  adminSent: boolean;
  customerSent: boolean;
  errors?: string[];
}> {
  if (!resend) {
    console.warn('[Resend] RESEND_API_KEY is not set. Skipping contact email dispatch.');
    return { adminSent: false, customerSent: false, errors: ['No API key'] };
  }

  const fullName = [data.firstName.trim(), data.lastName.trim()].filter(Boolean).join(' ');
  const cleanPhone = (data.phone || '').replace(/[^0-9+]/g, '');
  const fromEmail = getFromEmail();
  const alertEmail = getAlertEmail();
  const errors: string[] = [];
  let adminSent = false;
  let customerSent = false;

  // Admin alert
  try {
    const adminHtml = buildEmailTemplate({
      title: `Message de contact : ${escapeHtml(data.subject)}`,
      preheader: `Message de ${fullName} (${data.email})`,
      contentHtml: `
        <div style="background-color:#070D17;border:1px solid #1E2D44;border-radius:12px;overflow:hidden;margin-bottom:20px;">
          <table width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;color:#FFFFFF;border-collapse:collapse;">
            <tr>
              <td style="color:#8E9EB5;width:35%;padding:12px 18px;border-bottom:1px solid #142032;font-size:13px;font-weight:500;">Expéditeur</td>
              <td style="color:#FFFFFF;font-weight:700;padding:12px 18px;border-bottom:1px solid #142032;">${escapeHtml(fullName)}</td>
            </tr>
            <tr>
              <td style="color:#8E9EB5;padding:12px 18px;border-bottom:1px solid #142032;font-size:13px;font-weight:500;">E-mail</td>
              <td style="padding:12px 18px;border-bottom:1px solid #142032;"><a href="mailto:${escapeHtml(data.email)}" style="color:#C8A96A;font-weight:600;text-decoration:none;">${escapeHtml(data.email)}</a></td>
            </tr>
            ${data.phone ? `
            <tr>
              <td style="color:#8E9EB5;padding:12px 18px;border-bottom:1px solid #142032;font-size:13px;font-weight:500;">Téléphone</td>
              <td style="padding:12px 18px;border-bottom:1px solid #142032;"><a href="tel:${escapeHtml(cleanPhone)}" style="color:#C8A96A;text-decoration:none;">${escapeHtml(data.phone)}</a></td>
            </tr>` : ''}
            <tr>
              <td style="color:#8E9EB5;padding:12px 18px;border-bottom:1px solid #142032;font-size:13px;font-weight:500;">Sujet</td>
              <td style="color:#DFC286;font-weight:700;padding:12px 18px;border-bottom:1px solid #142032;">${escapeHtml(data.subject)}</td>
            </tr>
          </table>
        </div>

        <div style="background-color:#070D17;border:1px solid #1E2D44;border-left:3px solid #C8A96A;padding:18px 20px;border-radius:10px;margin-bottom:20px;">
          <div style="font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#C8A96A;margin-bottom:10px;">
            Message reçu :
          </div>
          <div style="font-size:14px;line-height:1.7;color:#FFFFFF;white-space:pre-wrap;">
            ${escapeHtml(data.message)}
          </div>
        </div>
      `,
      ctaHtml: `
        <div style="text-align:center;">
          <a href="mailto:${escapeHtml(data.email)}?subject=${encodeURIComponent(`Re: ${data.subject} — Pescobar Seafood Bruxelles`)}" style="display:inline-block;padding:12px 22px;margin:4px;background-color:#C8A96A;color:#070D17;font-weight:700;font-size:13px;border-radius:10px;text-decoration:none;letter-spacing:0.3px;">
            Répondre par e-mail
          </a>
          ${data.phone ? `
          <a href="https://wa.me/${cleanPhone.replace('+', '')}" style="display:inline-block;padding:12px 22px;margin:4px;background-color:#25D366;color:#070D17;font-weight:700;font-size:13px;border-radius:10px;text-decoration:none;letter-spacing:0.3px;">
            Contacter sur WhatsApp
          </a>` : ''}
        </div>
      `,
    });

    const res = await resend.emails.send({
      from: fromEmail,
      to: alertEmail,
      subject: `Message de contact : ${data.subject} — ${fullName}`,
      html: adminHtml,
      replyTo: data.email,
    });

    if (res.error) {
      errors.push(`Admin contact email error: ${res.error.message}`);
    } else {
      adminSent = true;
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    errors.push(`Admin contact email exception: ${msg}`);
  }

  // Customer receipt
  if (data.email && data.email.includes('@')) {
    try {
      const { settings } = await getCachedRestaurantSettings();
      const templatesBundle = resolveEmailTemplatesBundle(settings.email_templates);
      const renderedContactCustomer = renderEmailTemplatePreview(
        'contact_customer',
        'fr',
        templatesBundle,
        {
          firstName: data.firstName.trim(),
          lastName: data.lastName.trim(),
          email: data.email,
          subject: data.subject,
        }
      );

      const custRes = await resend.emails.send({
        from: fromEmail,
        to: data.email,
        subject: renderedContactCustomer.subject,
        html: renderedContactCustomer.html,
        replyTo: SITE_CONFIG.email,
      });

      if (!custRes.error) {
        customerSent = true;
      }
    } catch {
      // Sandbox restrictions for guest recipient caught cleanly
    }
  }

  return { adminSent, customerSent, errors: errors.length ? errors : undefined };
}

// -------------------------------------------------------------
// PRIVATE EVENTS & GROUP DINING
// -------------------------------------------------------------

export interface PrivateEventEmailData {
  eventType: string;
  locationType?: 'restaurant' | 'offsite' | string;
  offsiteLocation?: string | null;
  withMobileBar?: boolean;
  eventDate?: string | null;
  guestsCount?: string | null;
  firstName: string;
  lastName: string;
  company?: string | null;
  email?: string | null;
  phone: string;
  message?: string | null;
  locale?: Locale;
}

export async function sendPrivateEventEmail(data: PrivateEventEmailData): Promise<{
  adminSent: boolean;
  customerSent: boolean;
  errors?: string[];
}> {
  if (!resend) {
    console.warn('[Resend] RESEND_API_KEY is not set. Skipping private event email dispatch.');
    return { adminSent: false, customerSent: false, errors: ['No API key'] };
  }

  const fullName = [data.firstName.trim(), data.lastName.trim()].filter(Boolean).join(' ');
  const contactWithCompany = data.company?.trim() ? `${fullName} (${data.company.trim()})` : fullName;
  const cleanPhone = data.phone.replace(/[^0-9+]/g, '');
  const fromEmail = getFromEmail();
  const alertEmail = getAlertEmail();
  const hasMessage = isMeaningfulValue(data.message);

  const locationLabel = data.locationType === 'offsite'
    ? `Déplacement extérieur / Traiteur${data.offsiteLocation ? ` (${escapeHtml(data.offsiteLocation)})` : ''}`
    : 'Au restaurant (Rue Jourdan 18)';

  const errors: string[] = [];
  let adminSent = false;
  let customerSent = false;

  // Admin alert
  try {
    const adminHtml = buildEmailTemplate({
      title: `Demande d'événement privé : ${escapeHtml(data.eventType)}`,
      preheader: `Demande de ${contactWithCompany} - ${data.guestsCount || 'Groupe'} invités`,
      contentHtml: `
        <div style="background-color:#070D17;border:1px solid #1E2D44;border-radius:12px;overflow:hidden;margin-bottom:20px;">
          <table width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;color:#FFFFFF;border-collapse:collapse;">
            <tr>
              <td style="color:#8E9EB5;width:35%;padding:12px 18px;border-bottom:1px solid #142032;font-size:13px;font-weight:500;">Format</td>
              <td style="color:#DFC286;font-weight:700;padding:12px 18px;border-bottom:1px solid #142032;">${escapeHtml(data.eventType)}</td>
            </tr>
            ${data.locationType ? `
            <tr>
              <td style="color:#8E9EB5;padding:12px 18px;border-bottom:1px solid #142032;font-size:13px;font-weight:500;">Lieu souhaité</td>
              <td style="color:#FFFFFF;font-weight:600;padding:12px 18px;border-bottom:1px solid #142032;">${locationLabel}</td>
            </tr>` : ''}
            ${data.withMobileBar ? `
            <tr>
              <td style="color:#8E9EB5;padding:12px 18px;border-bottom:1px solid #142032;font-size:13px;font-weight:500;">Option Bar Mobile</td>
              <td style="color:#DFC286;font-weight:600;padding:12px 18px;border-bottom:1px solid #142032;">Oui (Bar mobile de dégustation)</td>
            </tr>` : ''}
            <tr>
              <td style="color:#8E9EB5;padding:12px 18px;border-bottom:1px solid #142032;font-size:13px;font-weight:500;">Date envisagée</td>
              <td style="color:#FFFFFF;font-weight:700;padding:12px 18px;border-bottom:1px solid #142032;">${escapeHtml(data.eventDate || 'À définir')}</td>
            </tr>
            <tr>
              <td style="color:#8E9EB5;padding:12px 18px;border-bottom:1px solid #142032;font-size:13px;font-weight:500;">Nombre d'invités</td>
              <td style="color:#FFFFFF;font-weight:700;padding:12px 18px;border-bottom:1px solid #142032;">${escapeHtml(data.guestsCount || 'Non précisé')}</td>
            </tr>
            <tr>
              <td style="color:#8E9EB5;padding:12px 18px;border-bottom:1px solid #142032;font-size:13px;font-weight:500;">Contact</td>
              <td style="color:#FFFFFF;font-weight:700;padding:12px 18px;border-bottom:1px solid #142032;">${escapeHtml(contactWithCompany)}</td>
            </tr>
            <tr>
              <td style="color:#8E9EB5;padding:12px 18px;border-bottom:1px solid #142032;font-size:13px;font-weight:500;">Téléphone</td>
              <td style="padding:12px 18px;border-bottom:1px solid #142032;"><a href="tel:${escapeHtml(cleanPhone)}" style="color:#C8A96A;font-weight:600;text-decoration:none;">${escapeHtml(data.phone)}</a></td>
            </tr>
            ${data.email ? `
            <tr>
              <td style="color:#8E9EB5;padding:12px 18px;border-bottom:1px solid #142032;font-size:13px;font-weight:500;">E-mail</td>
              <td style="padding:12px 18px;border-bottom:1px solid #142032;"><a href="mailto:${escapeHtml(data.email)}" style="color:#C8A96A;text-decoration:none;">${escapeHtml(data.email)}</a></td>
            </tr>` : ''}
          </table>
        </div>

        ${hasMessage ? `
        <div style="background-color:#070D17;border:1px solid #1E2D44;border-left:3px solid #DFC286;padding:18px 20px;border-radius:10px;margin-bottom:20px;">
          <div style="font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#DFC286;margin-bottom:10px;">
            Brief & Souhaits particuliers :
          </div>
          <div style="font-size:14px;line-height:1.7;color:#FFFFFF;white-space:pre-wrap;">
            ${escapeHtml(data.message)}
          </div>
        </div>` : ''}
      `,
      ctaHtml: `
        <div style="text-align:center;">
          <a href="https://wa.me/${cleanPhone.replace('+', '')}?text=${encodeURIComponent(`Bonjour ${fullName}, nous avons bien reçu votre demande pour votre événement "${data.eventType}" chez Pescobar Seafood Bruxelles.`)}" style="display:inline-block;padding:12px 22px;margin:4px;background-color:#25D366;color:#070D17;font-weight:700;font-size:13px;border-radius:10px;text-decoration:none;letter-spacing:0.3px;">
            Contacter sur WhatsApp
          </a>
          <a href="tel:${escapeHtml(cleanPhone)}" style="display:inline-block;padding:12px 22px;margin:4px;background-color:#162438;border:1px solid #2C3E5A;color:#FFFFFF;font-weight:700;font-size:13px;border-radius:10px;text-decoration:none;letter-spacing:0.3px;">
            Appeler le client
          </a>
        </div>
      `,
    });

    const res = await resend.emails.send({
      from: fromEmail,
      to: alertEmail,
      subject: `Demande d'événement privé : ${data.eventType} — ${contactWithCompany}`,
      html: adminHtml,
      replyTo: data.email || undefined,
    });

    if (res.error) {
      errors.push(`Admin event email error: ${res.error.message}`);
    } else {
      adminSent = true;
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    errors.push(`Admin event email exception: ${msg}`);
  }

  // Customer receipt
  if (data.email && data.email.includes('@')) {
    try {
      const custHtml = buildEmailTemplate({
        title: `Demande d'événement bien reçue`,
        preheader: `Votre projet d'événement chez Pescobar Seafood Bruxelles`,
        contentHtml: `
          <p style="font-size:15px;line-height:1.65;color:#E0E8F5;margin-bottom:20px;">
            Bonjour ${escapeHtml(data.firstName)},<br><br>
            Nous vous confirmons la bonne réception de votre demande pour l'organisation de votre événement <strong>“${escapeHtml(data.eventType)}”</strong> chez <strong>Pescobar Seafood Bruxelles</strong>.
          </p>

          <div style="background-color:#070D17;border:1px solid #1E2D44;border-radius:12px;padding:18px;margin-bottom:20px;font-size:13px;line-height:1.7;">
            <div style="color:#C8A96A;font-weight:700;margin-bottom:8px;font-size:11px;letter-spacing:1px;text-transform:uppercase;">Détails enregistrés :</div>
            <div>&bull; <strong>Format :</strong> ${escapeHtml(data.eventType)}</div>
            ${data.locationType ? `<div>&bull; <strong>Lieu :</strong> ${locationLabel}</div>` : ''}
            ${data.withMobileBar ? `<div>&bull; <strong>Option :</strong> Bar mobile de dégustation</div>` : ''}
            ${data.eventDate ? `<div>&bull; <strong>Date souhaitée :</strong> ${escapeHtml(data.eventDate)}</div>` : ''}
            ${data.guestsCount ? `<div>&bull; <strong>Invités estimés :</strong> ${escapeHtml(data.guestsCount)}</div>` : ''}
          </div>

          <p style="font-size:13px;line-height:1.65;color:#BAC7D8;">
            Notre responsable événementiel prendra contact avec vous dans les plus brefs délais afin de concevoir une formule personnalisée selon vos attentes (plateaux royaux de fruits de mer, Seafood Boil signature, accords vins et desserts).
          </p>
        `,
      });

      const custRes = await resend.emails.send({
        from: fromEmail,
        to: data.email,
        subject: `Votre demande d'événement chez Pescobar Seafood Bruxelles`,
        html: custHtml,
        replyTo: SITE_CONFIG.email,
      });

      if (!custRes.error) {
        customerSent = true;
      }
    } catch {
      // Sandbox restrictions caught cleanly
    }
  }

  return { adminSent, customerSent, errors: errors.length ? errors : undefined };
}

// -------------------------------------------------------------
// STATUS UPDATE (Confirmed / Cancelled by Admin)
// -------------------------------------------------------------

export async function sendReservationStatusUpdateEmail(
  reservation: {
    first_name: string;
    last_name: string;
    email: string | null;
    reservation_date: string;
    reservation_time: string;
    party_size: number;
    locale: Locale;
  },
  newStatus: ReservationStatus
): Promise<boolean> {
  if (!resend || !reservation.email || !reservation.email.includes('@')) {
    return false;
  }
  if (newStatus !== 'confirmed' && newStatus !== 'cancelled') {
    return false;
  }

  const locale = (['fr', 'nl', 'en', 'ro'].includes(reservation.locale || '') ? reservation.locale : 'fr') as Locale;
  const firstName = reservation.first_name.trim();
  const formattedDate = formatDisplayDate(reservation.reservation_date, locale);
  const fromEmail = getFromEmail();

  const isConfirmed = newStatus === 'confirmed';

  const titles: Record<Locale, { confirmed: string; cancelled: string }> = {
    fr: {
      confirmed: 'Votre réservation est confirmée — Pescobar Seafood Bruxelles',
      cancelled: 'Mise à jour de votre réservation — Pescobar Seafood Bruxelles',
    },
    nl: {
      confirmed: 'Uw reservering is bevestigd — Pescobar Seafood Brussel',
      cancelled: 'Annulering van uw reservering — Pescobar Seafood Brussel',
    },
    en: {
      confirmed: 'Your reservation is confirmed — Pescobar Seafood Brussels',
      cancelled: 'Reservation update — Pescobar Seafood Brussels',
    },
    ro: {
      confirmed: 'Rezervarea dumneavoastră este confirmată — Pescobar Seafood Bruxelles',
      cancelled: 'Actualizare rezervare — Pescobar Seafood Bruxelles',
    },
  };

  const subject = isConfirmed ? titles[locale].confirmed : titles[locale].cancelled;

  const messages: Record<Locale, { confirmed: string; cancelled: string }> = {
    fr: {
      confirmed: `Bonjour ${escapeHtml(firstName)},<br><br>Nous avons le grand plaisir de vous confirmer que votre réservation pour <strong>${reservation.party_size} personnes</strong> le <strong>${escapeHtml(formattedDate)} à ${escapeHtml(reservation.reservation_time)}</strong> est officiellement <strong>confirmée</strong> par notre équipe.<br><br>Toute notre brigade se réjouit de vous accueillir chez <strong>Pescobar Seafood Bruxelles</strong> (Rue Jourdan 18, 1060 Saint-Gilles) pour un agréable moment gastronomique.`,
      cancelled: `Bonjour ${escapeHtml(firstName)},<br><br>Nous vous informons que votre réservation pour le <strong>${escapeHtml(formattedDate)} à ${escapeHtml(reservation.reservation_time)}</strong> a été annulée.<br><br>Si vous souhaitez réserver à une autre date ou pour toute question, notre équipe reste à votre entière disposition au <strong>${SITE_CONFIG.phone}</strong> ou sur WhatsApp.`,
    },
    nl: {
      confirmed: `Beste ${escapeHtml(firstName)},<br><br>Met genoegen bevestigen wij dat uw reservering voor <strong>${reservation.party_size} gasten</strong> op <strong>${escapeHtml(formattedDate)} om ${escapeHtml(reservation.reservation_time)}</strong> officieel <strong>bevestigd</strong> is door ons team.<br><br>Wij kijken ernaar uit u te ontvangen bij <strong>Pescobar Seafood Brussel</strong> (Jourdanstraat 18, 1060 Sint-Gillis) voor een verfijnde culinaire ervaring.`,
      cancelled: `Beste ${escapeHtml(firstName)},<br><br>Hierbij informeren wij u dat uw reservering voor <strong>${escapeHtml(formattedDate)} om ${escapeHtml(reservation.reservation_time)}</strong> is geannuleerd.<br><br>Mocht u een nieuwe datum willen reserveren of vragen hebben, neem dan gerust contact met ons op via <strong>${SITE_CONFIG.phone}</strong> of WhatsApp.`,
    },
    en: {
      confirmed: `Dear ${escapeHtml(firstName)},<br><br>We are pleased to confirm that your reservation for <strong>${reservation.party_size} guests</strong> on <strong>${escapeHtml(formattedDate)} at ${escapeHtml(reservation.reservation_time)}</strong> has been officially <strong>confirmed</strong> by our team.<br><br>We look forward to welcoming you to <strong>Pescobar Seafood Brussels</strong> (Rue Jourdan 18, 1060 Saint-Gilles) for an unforgettable dining experience.`,
      cancelled: `Dear ${escapeHtml(firstName)},<br><br>This is to inform you that your reservation for <strong>${escapeHtml(formattedDate)} at ${escapeHtml(reservation.reservation_time)}</strong> has been cancelled.<br><br>If you would like to reschedule or if you have any questions, our team remains at your full disposal at <strong>${SITE_CONFIG.phone}</strong> or via WhatsApp.`,
    },
    ro: {
      confirmed: `Stimate/Stimată ${escapeHtml(firstName)},<br><br>Avem deosebita plăcere de a vă confirma că rezervarea dumneavoastră pentru <strong>${reservation.party_size} oaspeți</strong> din data de <strong>${escapeHtml(formattedDate)} la ora ${escapeHtml(reservation.reservation_time)}</strong> este oficial <strong>confirmată</strong> de echipa noastră.<br><br>Vă așteptăm cu drag la <strong>Pescobar Seafood Bruxelles</strong> (Rue Jourdan 18, 1060 Saint-Gilles) pentru a vă bucura de o experiență gastronomică desăvârșită.`,
      cancelled: `Stimate/Stimată ${escapeHtml(firstName)},<br><br>Vă informăm că rezervarea dumneavoastră pentru data de <strong>${escapeHtml(formattedDate)} la ora ${escapeHtml(reservation.reservation_time)}</strong> a fost anulată.<br><br>Dacă doriți să reprogramați masa sau aveți orice întrebare, vă stăm cu drag la dispoziție la <strong>${SITE_CONFIG.phone}</strong> sau pe WhatsApp.`,
    },
  };

  const bodyMsg = isConfirmed ? messages[locale].confirmed : messages[locale].cancelled;

  try {
    const html = buildEmailTemplate({
      title: isConfirmed ? (locale === 'nl' ? 'Reservering bevestigd' : locale === 'en' ? 'Reservation Confirmed' : locale === 'ro' ? 'Rezervare confirmată' : 'Réservation confirmée') : (locale === 'nl' ? 'Reservering geannuleerd' : locale === 'en' ? 'Reservation Cancelled' : locale === 'ro' ? 'Rezervare anulată' : 'Réservation annulée'),
      contentHtml: `
        <div style="font-size:15px;line-height:1.65;color:#E0E8F5;">
          ${bodyMsg}
        </div>
      `,
    });

    const res = await resend.emails.send({
      from: fromEmail,
      to: reservation.email,
      subject,
      html,
      replyTo: SITE_CONFIG.email,
    });

    return !res.error;
  } catch {
    return false;
  }
}
