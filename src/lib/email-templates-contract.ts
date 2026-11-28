import { SITE_CONFIG, type Locale } from '@/config/site';

export type EmailTemplateKey =
  | 'reservation_customer'
  | 'reservation_admin'
  | 'review_followup'
  | 'contact_customer';

export interface LocalizedEmailTemplateFields {
  subject: string;
  headline: string;
  intro: string;
  body: string;
  ctaLabel: string;
  footerNote: string;
}

export type LocalizedEmailTemplateMap = Record<Locale, LocalizedEmailTemplateFields>;

export interface EmailTemplatesBundle {
  reviewAutomation: {
    enabled: boolean;
    delayDays: number;
    googleReviewUrl: string;
  };
  templates: Record<EmailTemplateKey, LocalizedEmailTemplateMap>;
}

export interface EmailTemplateMeta {
  key: EmailTemplateKey;
  labelRo: string;
  descriptionRo: string;
  audienceRo: string;
  variables: { token: string; labelRo: string }[];
  hasCtaButton: boolean;
}

export const EMAIL_TEMPLATE_METAS: EmailTemplateMeta[] = [
  {
    key: 'reservation_customer',
    labelRo: 'Confirmare Rezervare (Client)',
    descriptionRo:
      'Trimis automat clientului imediat ce finalizează o rezervare online (confirmată direct).',
    audienceRo: 'Client',
    variables: [
      { token: '{firstName}', labelRo: 'Prenume' },
      { token: '{lastName}', labelRo: 'Nume' },
      { token: '{date}', labelRo: 'Data rezervării' },
      { token: '{time}', labelRo: 'Ora' },
      { token: '{partySize}', labelRo: 'Nr. persoane' },
      { token: '{zone}', labelRo: 'Zonă masă' },
    ],
    hasCtaButton: true,
  },
  {
    key: 'review_followup',
    labelRo: 'Recenzie Google (după 7 zile)',
    descriptionRo:
      'Trimis automat la o săptămână după vizită pentru a invita oaspetele să lase o recenzie Google.',
    audienceRo: 'Client (post-vizită)',
    variables: [
      { token: '{firstName}', labelRo: 'Prenume' },
      { token: '{lastName}', labelRo: 'Nume' },
      { token: '{date}', labelRo: 'Data vizitei' },
      { token: '{partySize}', labelRo: 'Nr. persoane' },
    ],
    hasCtaButton: true,
  },
  {
    key: 'reservation_admin',
    labelRo: 'Alertă Rezervare (Restaurant)',
    descriptionRo:
      'Notificarea primită pe emailul restaurantului atunci când intră o rezervare nouă.',
    audienceRo: 'Echipă Restaurant',
    variables: [
      { token: '{fullName}', labelRo: 'Nume complet' },
      { token: '{date}', labelRo: 'Data' },
      { token: '{time}', labelRo: 'Ora' },
      { token: '{partySize}', labelRo: 'Nr. persoane' },
      { token: '{phone}', labelRo: 'Telefon' },
      { token: '{zone}', labelRo: 'Zonă masă' },
    ],
    hasCtaButton: true,
  },
  {
    key: 'contact_customer',
    labelRo: 'Confirmare Contact & Evenimente',
    descriptionRo:
      'Răspuns automat trimis clienților care completează formularul de contact sau evenimente private.',
    audienceRo: 'Client',
    variables: [
      { token: '{firstName}', labelRo: 'Prenume' },
      { token: '{subject}', labelRo: 'Subiect / Tip eveniment' },
    ],
    hasCtaButton: true,
  },
];

export const DEFAULT_EMAIL_TEMPLATES: EmailTemplatesBundle = {
  reviewAutomation: {
    enabled: true,
    delayDays: 7,
    googleReviewUrl: SITE_CONFIG.address.googleMapsUrl,
  },
  templates: {
    reservation_customer: {
      fr: {
        subject: 'Confirmation de votre table — Pescobar Seafood Bruxelles ({date} à {time})',
        headline: 'Votre table est confirmée',
        intro: 'Bonjour {firstName},',
        body: 'Nous avons le plaisir de vous confirmer votre réservation chez Pescobar Seafood Bruxelles pour {partySize} personnes le {date} à {time}. Toute notre équipe se prépare à vous accueillir au Rue Jourdan 18 autour de nos fruits de mer frais.',
        ctaLabel: 'Itinéraire Google Maps',
        footerNote:
          'Pour toute modification ou demande particulière, répondez simplement à cet e-mail ou contactez-nous par téléphone.',
      },
      nl: {
        subject: 'Bevestiging van uw tafel — Pescobar Seafood Brussel ({date} om {time})',
        headline: 'Uw tafel is bevestigd',
        intro: 'Beste {firstName},',
        body: 'Wij bevestigen met plezier uw reservatie bij Pescobar Seafood Brussel voor {partySize} personen op {date} om {time}. Ons team kijkt ernaar uit u te verwelkomen in de Jourdanstraat 18.',
        ctaLabel: 'Route openen in Google Maps',
        footerNote:
          'Voor wijzigingen of speciale wensen kunt u rechtstreeks op deze e-mail reageren of ons bellen.',
      },
      en: {
        subject: 'Table Confirmed — Pescobar Seafood Brussels ({date} at {time})',
        headline: 'Your table is confirmed',
        intro: 'Dear {firstName},',
        body: 'We are pleased to confirm your table at Pescobar Seafood Brussels for {partySize} guests on {date} at {time}. Our culinary team looks forward to welcoming you at Rue Jourdan 18.',
        ctaLabel: 'Directions on Google Maps',
        footerNote:
          'Should you wish to modify your booking or share dietary preferences, simply reply to this email or call our host desk.',
      },
      ro: {
        subject: 'Rezervare confirmată — Pescobar Seafood Bruxelles ({date} la {time})',
        headline: 'Masa dumneavoastră este confirmată',
        intro: 'Bună ziua, {firstName},',
        body: 'Avem bucuria să vă confirmăm direct rezervarea la Pescobar Seafood Bruxelles pentru {partySize} persoane în data de {date}, ora {time}. Vă așteptăm cu drag pe Rue Jourdan 18 pentru o experiență autentică cu fructe de mer și preparate signature.',
        ctaLabel: 'Deschide traseul pe Google Maps',
        footerNote:
          'Dacă doriți să modificați ora sau numărul de persoane, ne puteți contacta oricând telefonic sau pe WhatsApp.',
      },
    },
    review_followup: {
      fr: {
        subject: 'Merci pour votre visite chez Pescobar Seafood Bruxelles, {firstName}',
        headline: 'Votre avis compte pour notre maison',
        intro: 'Bonjour {firstName},',
        body: 'Il y a une semaine, nous avions le plaisir de vous accueillir chez Pescobar Seafood Bruxelles. Toute notre équipe espère que vous avez passé un moment mémorable autour de nos plateaux et spécialités marines.\n\nSi votre expérience vous a séduit, quelques secondes pour partager votre avis sur Google nous aideraient énormément.',
        ctaLabel: 'Laisser un avis sur Google',
        footerNote:
          'Merci de tout cœur pour votre confiance. Au plaisir de vous revoir très bientôt au Quartier Louise.',
      },
      nl: {
        subject: 'Bedankt voor uw bezoek aan Pescobar Seafood Brussel, {firstName}',
        headline: 'Uw mening betekent veel voor ons',
        intro: 'Beste {firstName},',
        body: 'Een week geleden mochten wij u verwelkomen bij Pescobar Seafood Brussel. Wij hopen dat u hebt genoten van onze verse zeevruchten en gastvrijheid.\n\nAls uw bezoek naar wens was, zouden wij het enorm waarderen als u kort uw ervaring wilt delen op Google.',
        ctaLabel: 'Beoordeling plaatsen op Google',
        footerNote:
          'Hartelijk dank voor uw vertrouwen en graag tot een volgende keer in Brussel.',
      },
      en: {
        subject: 'Thank you for dining at Pescobar Seafood Brussels, {firstName}',
        headline: 'How was your evening with us?',
        intro: 'Dear {firstName},',
        body: 'One week ago we had the pleasure of hosting you at Pescobar Seafood Brussels. We truly hope you enjoyed our fresh seafood and warm hospitality.\n\nIf you loved your experience, taking a brief moment to leave a Google review means the world to our kitchen and service team.',
        ctaLabel: 'Share a Google Review',
        footerNote:
          'Thank you sincerely for dining with us. We look forward to welcoming you back soon.',
      },
      ro: {
        subject: 'Vă mulțumim pentru vizita la Pescobar Bruxelles, {firstName}',
        headline: 'Cum a fost experiența dumneavoastră?',
        intro: 'Bună ziua, {firstName},',
        body: 'Acum o săptămână am avut bucuria să vă fim gazde la Pescobar Seafood Bruxelles. Sperăm că preparatele noastre proaspete și atmosfera din Rue Jourdan v-au oferit o seară memorabilă.\n\nDacă v-a plăcut experiența, ne-ar ajuta enorm să ne lăsați o recenzie scurtă pe Google.',
        ctaLabel: 'Lasă o recenzie pe Google',
        footerNote:
          'Vă mulțumim sincer și vă așteptăm oricând cu drag la Bruxelles.',
      },
    },
    reservation_admin: {
      fr: {
        subject: 'Nouvelle réservation confirmée : {partySize} pers. — {fullName} ({date} à {time})',
        headline: 'Nouvelle réservation enregistrée',
        intro: 'Une nouvelle table a été réservée en ligne et confirmée automatiquement.',
        body: 'Retrouvez ci-dessous l’ensemble des coordonnées du client pour préparer l’accueil en salle.',
        ctaLabel: 'Contacter sur WhatsApp',
        footerNote: 'Gestion directe disponible depuis votre espace administration.',
      },
      nl: {
        subject: 'Nieuwe bevestigde reservatie: {partySize} pers. — {fullName} ({date} om {time})',
        headline: 'Nieuwe reservatie geregistreerd',
        intro: 'Een nieuwe tafel is online geboekt en automatisch bevestigd.',
        body: 'Hieronder vindt u alle gastgegevens om het onthaal vlot voor te bereiden.',
        ctaLabel: 'Contacteer via WhatsApp',
        footerNote: 'Beheer alle tafels rechtstreeks vanuit het admin-portaal.',
      },
      en: {
        subject: 'New Confirmed Booking: {partySize} guests — {fullName} ({date} at {time})',
        headline: 'New booking registered',
        intro: 'A new table has been booked online and automatically confirmed.',
        body: 'All guest details are summarized below for your front-of-house team.',
        ctaLabel: 'Message on WhatsApp',
        footerNote: 'Manage reservations anytime in the admin portal.',
      },
      ro: {
        subject: 'Rezervare nouă confirmată: {partySize} pers. — {fullName} ({date} la {time})',
        headline: 'Rezervare nouă înregistrată',
        intro: 'O nouă rezervare a fost efectuată online și confirmată automat.',
        body: 'Detaliile complete ale oaspetelui sunt afișate mai jos pentru echipa de sală.',
        ctaLabel: 'Contactează pe WhatsApp',
        footerNote: 'Poți administra oricând rezervările din panoul de administrare.',
      },
    },
    contact_customer: {
      fr: {
        subject: 'Votre demande chez Pescobar Seafood Bruxelles — {subject}',
        headline: 'Demande bien reçue',
        intro: 'Bonjour {firstName},',
        body: 'Nous avons bien reçu votre message concernant « {subject} ». Un responsable de Pescobar Seafood Bruxelles vous répondra personnellement dans les plus brefs délais.',
        ctaLabel: 'Découvrir notre carte',
        footerNote: 'Pour toute demande urgente, notre équipe reste joignable au +32 499 00 70 22.',
      },
      nl: {
        subject: 'Uw bericht aan Pescobar Seafood Brussel — {subject}',
        headline: 'Bericht goed ontvangen',
        intro: 'Beste {firstName},',
        body: 'Wij hebben uw aanvraag over « {subject} » goed ontvangen. Ons team neemt spoedig persoonlijk contact met u op.',
        ctaLabel: 'Bekijk de menukaart',
        footerNote: 'Voor dringende vragen kunt u ons bereiken op +32 499 00 70 22.',
      },
      en: {
        subject: 'We received your message — Pescobar Seafood Brussels ({subject})',
        headline: 'Inquiry received',
        intro: 'Dear {firstName},',
        body: 'Thank you for contacting Pescobar Seafood Brussels regarding "{subject}". Our management team will get back to you personally as soon as possible.',
        ctaLabel: 'Explore our menu',
        footerNote: 'For urgent inquiries, feel free to call us at +32 499 00 70 22.',
      },
      ro: {
        subject: 'Am primit mesajul dumneavoastră — Pescobar Bruxelles ({subject})',
        headline: 'Solicitare înregistrată',
        intro: 'Bună ziua, {firstName},',
        body: 'Vă mulțumim că ne-ați contactat cu privire la « {subject} ». Echipa Pescobar Seafood Bruxelles vă va răspunde personal în cel mai scurt timp.',
        ctaLabel: 'Descoperă meniul nostru',
        footerNote: 'Pentru urgențe ne puteți suna direct la +32 499 00 70 22.',
      },
    },
  },
};

export function interpolateEmailTokens(
  template: string,
  tokens: Record<string, string | number | null | undefined>
): string {
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (_, key: string) => {
    const val = tokens[key];
    return val !== undefined && val !== null ? String(val) : '';
  });
}

export function resolveEmailTemplatesBundle(
  raw?: Partial<EmailTemplatesBundle> | null
): EmailTemplatesBundle {
  return {
    reviewAutomation: {
      ...DEFAULT_EMAIL_TEMPLATES.reviewAutomation,
      ...(raw?.reviewAutomation ?? {}),
    },
    templates: {
      reservation_customer: {
        ...DEFAULT_EMAIL_TEMPLATES.templates.reservation_customer,
        ...(raw?.templates?.reservation_customer ?? {}),
      },
      reservation_admin: {
        ...DEFAULT_EMAIL_TEMPLATES.templates.reservation_admin,
        ...(raw?.templates?.reservation_admin ?? {}),
      },
      review_followup: {
        ...DEFAULT_EMAIL_TEMPLATES.templates.review_followup,
        ...(raw?.templates?.review_followup ?? {}),
      },
      contact_customer: {
        ...DEFAULT_EMAIL_TEMPLATES.templates.contact_customer,
        ...(raw?.templates?.contact_customer ?? {}),
      },
    },
  };
}
