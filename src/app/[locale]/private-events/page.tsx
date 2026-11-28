import React from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Sparkles,
  Truck,
  Users,
  UtensilsCrossed,
  Wine,
} from 'lucide-react';
import {
  SITE_CONFIG,
  type Locale,
} from '@/config/site';
import { getDictionary } from '@/i18n/dictionaries';
import {
  buildBreadcrumbJsonLd,
  buildServiceOfferJsonLd,
} from '@/lib/schema';
import { buildPageMetadata } from '@/lib/seo';
import { OctopusCornerTentacles } from '@/components/OctopusAccents';
import {
  PrivateEventsWizard,
  type PrivateEventsWizardCopy,
} from '@/components/PrivateEventsWizard';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDictionary(locale);

  return buildPageMetadata({
    locale,
    path: '/private-events',
    title: dict.seo.privateEvents.title,
    description: dict.seo.privateEvents.description,
    pageKey: 'privateEvents',
  });
}

interface PrivateEventsLocaleCopy extends PrivateEventsWizardCopy {
  heroTitle: string;
  heroSubtitle: string;
  sidebarTitle: string;
  keyFacts: Array<{ label: string; value: string; highlight?: boolean }>;
  img1Badge: string;
  img1Caption: string;
  img2Badge: string;
  img2Caption: string;
  mobileBarSection: {
    kicker: string;
    title: string;
    subtitle: string;
    ctaWizard: string;
    ctaWhatsapp: string;
    features: Array<{
      title: string;
      description: string;
    }>;
    specs: Array<{
      label: string;
      value: string;
    }>;
  };
}

const PRIVATE_EVENTS_COPY: Record<Locale, PrivateEventsLocaleCopy> = {
  fr: {
    heroTitle: 'Événements privés & repas d’affaires',
    heroSubtitle:
      'Menus de groupe sur mesure, grands plateaux de fruits de mer et facturation TVA — réponse rapide.',
    sidebarTitle: 'Infos pratiques',
    keyFacts: [
      { label: 'Formules', value: 'Groupes & Privatisation', highlight: true },
      { label: 'Ouvert 7j/7', value: '12:00 – 23:00' },
      { label: 'Facturation TVA', value: SITE_CONFIG.vatNumber },
      { label: 'Adresse', value: 'Rue Jourdan 18, 1060' },
    ],
    img1Badge: 'Rue Jourdan 18',
    img1Caption: 'Salle modulable',
    img2Badge: 'Vins & Champagnes',
    img2Caption: 'Accords sur mesure',
    eventTypeLabel: 'Type d’événement',
    eventTypes: [
      'Repas d’affaires / Corporate',
      'Anniversaire / Fête privée',
      'Dîner de groupe',
      'Privatisation',
    ],
    dateLabel: 'Date souhaitée',
    guestsLabel: 'Nombre d’invités',
    guestsPlaceholder: 'Ex. 15',
    nameLabel: 'Nom / Société',
    namePlaceholder: 'Votre nom ou entreprise',
    phoneLabel: 'Téléphone',
    emailLabel: 'E-mail',
    messageLabel: 'Message / Souhaits',
    messagePlaceholder:
      'Précisez vos préférences de menu, vins ou demandes particulières...',
    sendEmailCta: 'Envoyer par E-mail',
    sendWhatsappCta: 'Envoyer sur WhatsApp Direct',
    directNote: `Envoi direct à ${SITE_CONFIG.email} ou au ${SITE_CONFIG.phone}.`,
    locationTypeLabel: 'Format & Lieu de l’événement',
    locationRestaurantTitle: 'Au Restaurant (Rue Jourdan 18)',
    locationRestaurantDesc: 'Privatisation partielle ou totale du restaurant et de la terrasse vitrée.',
    locationOffsiteTitle: 'Catering & Déplacement Pescobar',
    locationOffsiteDesc: 'L’équipe Pescobar vient dans vos bureaux, votre villa, jardin ou salle privée.',
    offsiteLocationLabel: 'Ville / Adresse de l’événement (ex. Bruxelles, Waterloo, Uccle...)',
    offsiteLocationPlaceholder: 'Ex : Bruxelles, Waterloo, Uccle, Wavre, Anvers...',
    mobileBarTitle: 'Include Bar Mobil Pescobar (Bar à Huîtres & Cocktails)',
    mobileBarDesc: 'Huîtres fraîches ouvertes en direct sur glace, Prosecco / Champagne & cocktails signature.',
    mobileBarBadge: 'Live Oyster & Cocktail Bar',
    mobileBarSection: {
      kicker: 'EXPÉRIENCE MOBILE HAUT DE GAMME',
      title: 'Bar Mobil Pescobar — Huîtres en Direct, Bulles & Cocktails',
      subtitle:
        'Un bar mobile complet de fruits de mer équipé d’un maître écailler pour l’ouverture d’huîtres en direct, service de prosecco, champagnes et cocktails signature, ainsi que plateaux de fruits de mer froids et chauds. Idéal pour vos soirées d’entreprise, garden parties privées, mariages et réceptions VIP partout en Belgique.',
      ctaWizard: 'Demander un devis avec Bar Mobil',
      ctaWhatsapp: 'WhatsApp Bar Mobil',
      features: [
        {
          title: 'Écailler en direct & Huîtres fraîches',
          description:
            'Huîtres Fine de Claire, Gillardeau et Royales ouvertes minute sur lit de glace pilée avec vinaigre échalote et citrons frais.',
        },
        {
          title: 'Prosecco, Champagne & Cocktails',
          description:
            'Comptoir bar avec coupes de Prosecco DOCG frais, champagnes de prestige, Gin Tonic signature et spritz rafraîchissants.',
        },
        {
          title: 'Plateaux froids & chauds sur mesure',
          description:
            'Crevettes géantes, homards frais, poulpe fondant à la galicienne et bouchées croustillantes panko pour régaler vos invités.',
        },
        {
          title: 'Autonomie totale partout en Belgique',
          description:
            'Comptoir bar illuminé, verres élégants, glace et matériel autonome : nous nous déplaçons à Bruxelles, Waterloo, Uccle, Anvers ou chez vous.',
        },
      ],
      specs: [
        { label: 'Capacité', value: '20 à 300+ invités' },
        { label: 'Zone couverte', value: 'Toute la Belgique' },
        { label: 'Installation', value: 'Autonome en 1 heure' },
        { label: 'Équipe', value: 'Écailler & Mixologue dédiés' },
      ],
    },
  },
  nl: {
    heroTitle: 'Privé-evenementen & zakenlunches',
    heroSubtitle:
      'Groepsmenu’s op maat, royale zeevruchtenschotels en btw-facturatie — snel voorstel op maat.',
    sidebarTitle: 'Praktische info',
    keyFacts: [
      { label: 'Formules', value: 'Groepen & Privatisering', highlight: true },
      { label: '7/7 Geopend', value: '12:00 – 23:00' },
      { label: 'Btw-facturatie', value: SITE_CONFIG.vatNumber },
      { label: 'Adres', value: 'Rue Jourdan 18, 1060' },
    ],
    img1Badge: 'Rue Jourdan 18',
    img1Caption: 'Flexibele zaal',
    img2Badge: 'Wijnen & Champagnes',
    img2Caption: 'Pairings op maat',
    eventTypeLabel: 'Type evenement',
    eventTypes: [
      'Zakendiner / Corporate',
      'Verjaardag / Privéfeest',
      'Groepsdiner',
      'Privatisering',
    ],
    dateLabel: 'Gewenste datum',
    guestsLabel: 'Aantal gasten',
    guestsPlaceholder: 'Bijv. 15',
    nameLabel: 'Naam / Bedrijf',
    namePlaceholder: 'Uw naam of bedrijfsnaam',
    phoneLabel: 'Telefoonnummer',
    emailLabel: 'E-mailadres',
    messageLabel: 'Bericht / Wensen',
    messagePlaceholder:
      'Beschrijf uw menuvoorkeuren, wijnen of speciale wensen...',
    sendEmailCta: 'Versturen via E-mail',
    sendWhatsappCta: 'Versturen via WhatsApp Direct',
    directNote: `Rechtstreeks naar ${SITE_CONFIG.email} of ${SITE_CONFIG.phone}.`,
    locationTypeLabel: 'Formule & Locatie van het evenement',
    locationRestaurantTitle: 'In het Restaurant (Rue Jourdan 18)',
    locationRestaurantDesc: 'Gedeeltelijke of volledige privatisering van het restaurant en glazen terras.',
    locationOffsiteTitle: 'Catering & Wij komen naar u toe',
    locationOffsiteDesc: 'Het Pescobar-team komt naar uw kantoor, villa, tuin of privéfeestzaal.',
    offsiteLocationLabel: 'Stad / Locatie evenement (bijv. Brussel, Waterloo, Ukkel...)',
    offsiteLocationPlaceholder: 'Bijv. Brussel, Waterloo, Ukkel, Waver, Antwerpen...',
    mobileBarTitle: 'Include Bar Mobil Pescobar (Oesterbar & Cocktails)',
    mobileBarDesc: 'Verse oesters ter plaatse geopend, gekoelde Prosecco / Champagne & signature cocktails.',
    mobileBarBadge: 'Live Oyster & Cocktail Bar',
    mobileBarSection: {
      kicker: 'PREMIUM MOBIELE CATERING',
      title: 'Pescobar Mobiele Bar — Live Oesters, Bubbels & Cocktails',
      subtitle:
        'Een complete mobiele zeevruchtenbar met live oestersteker, gekoelde prosecco, champagne en signature cocktails, gecombineerd met royale koude en warme zeevruchtenschotels. Ideaal voor bedrijfsevenementen, privétuinfeesten, huwelijken en VIP-recepties in heel België.',
      ctaWizard: 'Offerte met Mobiele Bar aanvragen',
      ctaWhatsapp: 'WhatsApp Mobiele Bar',
      features: [
        {
          title: 'Live oestersteker ter plaatse',
          description:
            'Fine de Claire, Gillardeau en Royal oesters à la minute geopend op gemalen ijs met sjalotvinaigrette en verse citroen.',
        },
        {
          title: 'Prosecco, Champagne & Cocktails',
          description:
            'Volledig barstation met gekoelde Prosecco, Franse champagne, signature gin & tonic en verfrissende mocktails.',
        },
        {
          title: 'Koude & warme schotels op maat',
          description:
            'Grote gamba’s, verse kreeft, zachte octopus en knapperige panko fingerfood bereid volgens Pescobar-standaarden.',
        },
        {
          title: 'Volledig autonoom in heel België',
          description:
            'Verlichte bar, kwaliteitsglazen, ijs en autonoom materiaal: we reizen naar Brussel, Waterloo, Ukkel, Antwerpen of uw privédomein.',
        },
      ],
      specs: [
        { label: 'Capaciteit', value: '20 tot 300+ gasten' },
        { label: 'Werkgebied', value: 'Heel België' },
        { label: 'Opbouw', value: 'Autonoom binnen 1 uur' },
        { label: 'Team', value: 'Oestersteker & Barmannen' },
      ],
    },
  },
  en: {
    heroTitle: 'Private events & corporate dining',
    heroSubtitle:
      'Tailored group menus, signature seafood platters and Belgian VAT invoicing — fast turnaround.',
    sidebarTitle: 'Practical Details',
    keyFacts: [
      { label: 'Formats', value: 'Groups & Venue Buyout', highlight: true },
      { label: 'Open daily', value: '12:00 – 23:00' },
      { label: 'VAT invoicing', value: SITE_CONFIG.vatNumber },
      { label: 'Address', value: 'Rue Jourdan 18, 1060' },
    ],
    img1Badge: 'Rue Jourdan 18',
    img1Caption: 'Adaptable dining room',
    img2Badge: 'Wines & Champagnes',
    img2Caption: 'Curated pairings',
    eventTypeLabel: 'Event type',
    eventTypes: [
      'Corporate Dining / Business',
      'Birthday / Celebration',
      'Group Dinner',
      'Venue Privatization',
    ],
    dateLabel: 'Preferred date',
    guestsLabel: 'Number of guests',
    guestsPlaceholder: 'e.g. 15',
    nameLabel: 'Name / Company',
    namePlaceholder: 'Your name or company',
    phoneLabel: 'Phone',
    emailLabel: 'E-mail',
    messageLabel: 'Event notes & wishes',
    messagePlaceholder:
      'Share your preferred platters, wine pairings or special requests...',
    sendEmailCta: 'Send via E-mail',
    sendWhatsappCta: 'Send via WhatsApp Direct',
    directNote: `Sent directly to ${SITE_CONFIG.email} or ${SITE_CONFIG.phone}.`,
    locationTypeLabel: 'Event Format & Location',
    locationRestaurantTitle: 'At the Restaurant (Rue Jourdan 18)',
    locationRestaurantDesc: 'Partial or full buyout of our restaurant and glass-enclosed terrace.',
    locationOffsiteTitle: 'Catering & We Come to You',
    locationOffsiteDesc: 'The Pescobar team travels to your office, private villa, garden, or venue.',
    offsiteLocationLabel: 'City / Event Location (e.g. Brussels, Waterloo, Uccle...)',
    offsiteLocationPlaceholder: 'E.g. Brussels, Waterloo, Uccle, Wavre, Antwerp...',
    mobileBarTitle: 'Include Bar Mobil Pescobar (Oyster & Cocktail Bar)',
    mobileBarDesc: 'Freshly shucked oysters on-site, Prosecco / Champagne & signature cocktails.',
    mobileBarBadge: 'Live Oyster & Cocktail Bar',
    mobileBarSection: {
      kicker: 'PREMIUM MOBILE CATERING',
      title: 'Pescobar Mobile Bar — Live Oyster Shucking, Bubbles & Cocktails',
      subtitle:
        'A fully equipped mobile seafood bar featuring live oyster shucking on crushed ice, chilled prosecco, champagne, signature cocktails, and cold/hot seafood platters. Perfect for corporate events, private garden parties, weddings, and VIP celebrations anywhere in Belgium.',
      ctaWizard: 'Request Mobile Bar Proposal',
      ctaWhatsapp: 'WhatsApp Mobile Bar',
      features: [
        {
          title: 'Master Shucker & Fresh Oysters',
          description:
            'Fine de Claire, Gillardeau, and Royal oysters freshly shucked on-demand over crushed ice with mignonette and lemon wedges.',
        },
        {
          title: 'Prosecco, Champagne & Cocktails',
          description:
            'Full cocktail bar station featuring chilled Prosecco DOCG, boutique champagnes, signature gin & tonics, and spritzes.',
        },
        {
          title: 'Cold & Hot Signature Seafood Platters',
          description:
            'Jumbo grilled prawns, fresh lobster bites, tender octopus, and crispy panko finger food prepared to Pescobar standards.',
        },
        {
          title: '100% Autonomous Anywhere in Belgium',
          description:
            'Illuminated bar station, glassware, ice, and dedicated crew traveling to Brussels, Waterloo, Uccle, Antwerp, or your private venue.',
        },
      ],
      specs: [
        { label: 'Capacity', value: '20 to 300+ guests' },
        { label: 'Coverage', value: 'All of Belgium' },
        { label: 'Setup Time', value: '1 hour autonomous' },
        { label: 'Crew', value: 'Dedicated Shucker & Bartenders' },
      ],
    },
  },
  ro: {
    heroTitle: 'Evenimente private & mese corporate',
    heroSubtitle:
      'Meniuri dedicate de grup, platouri signature și facturare TVA — ofertă rapidă.',
    sidebarTitle: 'Informații utile',
    keyFacts: [
      { label: 'Opțiuni', value: 'Grupuri & Privatizare', highlight: true },
      { label: 'Deschis zilnic', value: '12:00 – 23:00' },
      { label: 'Facturare TVA', value: SITE_CONFIG.vatNumber },
      { label: 'Adresă', value: 'Rue Jourdan 18, 1060' },
    ],
    img1Badge: 'Rue Jourdan 18',
    img1Caption: 'Sală configurabilă',
    img2Badge: 'Vinuri & Șampanie',
    img2Caption: 'Meniuri dedicate',
    eventTypeLabel: 'Tipul evenimentului',
    eventTypes: [
      'Masă de afaceri / Corporate',
      'Aniversare / Petrecere',
      'Cină de grup',
      'Privatizare completă',
    ],
    dateLabel: 'Data dorită',
    guestsLabel: 'Număr de persoane',
    guestsPlaceholder: 'Ex: 15',
    nameLabel: 'Nume / Companie',
    namePlaceholder: 'Numele tău sau al companiei',
    phoneLabel: 'Telefon',
    emailLabel: 'E-mail',
    messageLabel: 'Mesaj / Preferințe',
    messagePlaceholder:
      'Scrie preferințele de meniu, vinuri sau alte detalii pentru eveniment...',
    sendEmailCta: 'Trimite prin E-mail',
    sendWhatsappCta: 'Trimite pe WhatsApp Direct',
    directNote: `Trimitere directă la ${SITE_CONFIG.email} sau ${SITE_CONFIG.phone}.`,
    locationTypeLabel: 'Format & Locație Eveniment',
    locationRestaurantTitle: 'La Restaurant (Rue Jourdan 18)',
    locationRestaurantDesc: 'Privatizare parțială sau completă a restaurantului și a terasei vitrate.',
    locationOffsiteTitle: 'Catering & Ne deplasăm noi',
    locationOffsiteDesc: 'Echipa Pescobar vine la biroul, vila, grădina sau sala privată a clientului.',
    offsiteLocationLabel: 'Oraș / Locație eveniment (ex. Bruxelles, Waterloo, Uccle...)',
    offsiteLocationPlaceholder: 'Ex: Bruxelles, Waterloo, Uccle, Wavre, Anvers...',
    mobileBarTitle: 'Include Bar Mobil Pescobar (Bar de Stridii & Cocktailuri)',
    mobileBarDesc: 'Stridii proaspăt deschise pe loc, Prosecco / Șampanie rece & cocktailuri signature.',
    mobileBarBadge: 'Live Oyster & Cocktail Bar',
    mobileBarSection: {
      kicker: 'CATERING MOBIL DE LUX',
      title: 'Bar Mobil Pescobar — Stridii Deschise pe Loc, Prosecco & Cocktailuri',
      subtitle:
        'Bar mobil complet de fructe de mare echipat cu maître écailler pentru deschiderea stridiilor în direct pe pat de gheață, prosecco rece, șampanie și cocktailuri signature, alături de platouri reci și calde cu fructe de mare. Ideal pentru petreceri corporate, garden parties la vilă, nunți și evenimente VIP oriunde în Belgia.',
      ctaWizard: 'Cere Ofertă cu Bar Mobil',
      ctaWhatsapp: 'WhatsApp Bar Mobil',
      features: [
        {
          title: 'Stridii proaspăt deschise pe loc (Live Shucking)',
          description:
            'Stridii Fine de Claire, Gillardeau și Regale deschise în fața invitaților pe gheață zdrobită, cu sos mignonette și lămâie.',
        },
        {
          title: 'Prosecco, Șampanie & Cocktailuri Bar',
          description:
            'Stație de bar cu Prosecco rece, șampanie franțuzească, vinuri Aerosoli, Gin Tonic infuzat și Spritz mediteranean.',
        },
        {
          title: 'Platouri calde & reci cu fructe de mare',
          description:
            'Creveți regali, homar proaspăt, caracatiță la grătar și gustări calde crispy panko în stilul inconfundabil Pescobar.',
        },
        {
          title: 'Autonomie 100% oriunde în Belgia',
          description:
            'Bar mobil iluminat, pahare de cristal, gheață și echipă dedicată ce se deplasează în Bruxelles, Waterloo, Uccle, Anvers sau reședința ta.',
        },
      ],
      specs: [
        { label: 'Capacitate', value: '20 – 300+ persoane' },
        { label: 'Zonă de deplasare', value: 'Toată Belgia' },
        { label: 'Timp instalare', value: 'Autonom în 1 oră' },
        { label: 'Personal', value: 'Écailler & Barmani dedicați' },
      ],
    },
  },
};

export default async function PrivateEventsPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  const dict = getDictionary(locale);
  const copy = PRIVATE_EVENTS_COPY[locale] ?? PRIVATE_EVENTS_COPY.fr;

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(locale, [
    { name: SITE_CONFIG.name, path: '' },
    { name: dict.nav.privateEvents, path: '/private-events' },
  ]);
  const serviceJsonLd = buildServiceOfferJsonLd(locale, {
    path: '/private-events',
    name: dict.seo.privateEvents.title,
    description: dict.seo.privateEvents.description,
    serviceType: 'Private Events & Corporate Group Dining',
  });

  const whatsappDirectUrl = `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
    `${SITE_CONFIG.name} — ${dict.nav.privateEvents}`
  )}`;

  const whatsappMobileBarUrl = `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
    `${SITE_CONFIG.name} — ${copy.mobileBarSection.title}`
  )}`;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }}
      />

      {/* Compact, Punchy Header */}
      <section className="relative overflow-hidden border-b border-white/10 bg-[#070D17] py-4 sm:py-6">
        <OctopusCornerTentacles position="top-right" className="opacity-45" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="max-w-3xl">
              <nav aria-label="Breadcrumb" className="mb-1 text-[11px] text-[#B8C7DC]">
                <ol className="flex items-center gap-1.5">
                  <li>
                    <Link
                      href={`/${locale}`}
                      className="transition-colors hover:text-white"
                    >
                      Pescobar
                    </Link>
                  </li>
                  <li className="text-white/30">/</li>
                  <li className="font-semibold text-[#C8A96A]">
                    {dict.nav.privateEvents}
                  </li>
                </ol>
              </nav>

              <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
                {copy.heroTitle}
              </h1>

              <p className="mt-1 text-xs font-medium leading-relaxed text-[#B8C7DC] sm:text-sm">
                {copy.heroSubtitle}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0">
              <a
                href={whatsappDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#C8A96A] px-3.5 text-xs font-bold tracking-wider uppercase text-[#070D17] transition-all hover:bg-[#DFC286]"
              >
                <MessageSquare className="h-3.5 w-3.5 shrink-0" />
                <span>WhatsApp</span>
              </a>
              <a
                href={`tel:${SITE_CONFIG.phoneRaw}`}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[#0C1524] px-3.5 text-xs font-bold tabular-nums text-white transition-colors hover:border-[#C8A96A]"
              >
                <Phone className="h-3.5 w-3.5 shrink-0 text-[#C8A96A]" />
                <span className="truncate">{SITE_CONFIG.phone}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Primary Layout: 8-Col Wizard + 4-Col Key Facts & Visuals Sidebar */}
      <section
        id="private-event-inquiry"
        className="bg-[#070D17] py-5 sm:py-9 scroll-mt-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            {/* Left Column: 3-Step Private Events Wizard */}
            <div className="lg:col-span-8">
              <PrivateEventsWizard locale={locale} copy={copy} />
            </div>

            {/* Right Column: Compact Key Facts & Visuals Sidebar */}
            <aside className="space-y-5 lg:col-span-4">
              {/* 1. Key Facts Card */}
              <div className="rounded-2xl border border-white/10 bg-[#0C1524] p-5 sm:p-6">
                <div className="flex items-center gap-2.5 text-xs font-bold tracking-[0.16em] uppercase text-[#C8A96A]">
                  <Users className="h-4 w-4" />
                  <span>{copy.sidebarTitle}</span>
                </div>

                <div className="mt-4 space-y-2.5 text-xs">
                  {copy.keyFacts.map((fact, idx) => (
                    <div
                      key={fact.label}
                      className={`flex items-center justify-between ${
                        idx < copy.keyFacts.length - 1
                          ? 'border-b border-white/10 pb-2.5'
                          : ''
                      }`}
                    >
                      <span className="text-[#B8C7DC]">{fact.label}</span>
                      {fact.highlight ? (
                        <span className="rounded-md bg-[#C8A96A]/15 px-2.5 py-1 font-bold tabular-nums text-[#DFC286]">
                          {fact.value}
                        </span>
                      ) : (
                        <span className="font-bold tabular-nums text-white">
                          {fact.value}
                        </span>
                      )}
                    </div>
                  ))}
                </div>

                <div className="mt-4 space-y-2 border-t border-white/10 pt-4 text-xs">
                  <a
                    href={`mailto:${SITE_CONFIG.email}`}
                    className="flex items-center gap-2 truncate text-[#B8C7DC] transition-colors hover:text-[#DFC286]"
                  >
                    <Mail className="h-3.5 w-3.5 shrink-0 text-[#C8A96A]" />
                    <span className="truncate">{SITE_CONFIG.email}</span>
                  </a>
                  <Link
                    href={`/${locale}/menu`}
                    className="inline-flex items-center gap-1.5 font-bold tracking-wider uppercase text-[#C8A96A] transition-colors hover:text-white"
                  >
                    <span>{dict.nav.viewMenuCta}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              {/* 2. Compact Dual Visuals */}
              <div className="grid grid-cols-2 gap-3">
                <div className="relative h-36 overflow-hidden rounded-2xl border border-white/10 bg-[#0C1524] sm:h-44">
                  <Image
                    src="/images/pescobar-storefront-bruxelles.jpg"
                    alt="Pescobar Seafood Bruxelles — Rue Jourdan 18"
                    fill
                    priority
                    sizes="(max-width: 1024px) 50vw, 185px"
                    className="object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#070D17] via-[#070D17]/85 to-transparent p-3">
                    <span className="text-[10px] font-bold tracking-wider uppercase text-[#C8A96A]">
                      {copy.img1Badge}
                    </span>
                    <p className="mt-0.5 text-xs font-bold leading-snug text-white">
                      {copy.img1Caption}
                    </p>
                  </div>
                </div>

                <div className="relative h-36 overflow-hidden rounded-2xl border border-white/10 bg-[#0C1524] sm:h-44">
                  <Image
                    src="/images/cocktails-wine.jpg"
                    alt="Vins, champagnes et cocktails Pescobar Seafood Bruxelles"
                    fill
                    priority
                    sizes="(max-width: 1024px) 50vw, 185px"
                    className="object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#070D17] via-[#070D17]/85 to-transparent p-3">
                    <span className="text-[10px] font-bold tracking-wider uppercase text-[#C8A96A]">
                      {copy.img2Badge}
                    </span>
                    <p className="mt-0.5 text-xs font-bold leading-snug text-white">
                      {copy.img2Caption}
                    </p>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Dedicated Showcase Section: Bar Mobil Pescobar (Mobile Oyster & Cocktail Bar) */}
      <section className="relative overflow-hidden border-t border-white/10 bg-[#0C1524] py-12 sm:py-16">
        <OctopusCornerTentacles position="bottom-right" className="opacity-20" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C8A96A]/30 bg-[#C8A96A]/10 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#DFC286]">
              <Sparkles className="h-3 w-3 text-[#C8A96A]" />
              <span>{copy.mobileBarSection.kicker}</span>
            </span>
            <h2 className="mt-3 text-2xl font-black tracking-tight text-white sm:text-4xl">
              {copy.mobileBarSection.title}
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-[#B8C7DC] sm:text-base">
              {copy.mobileBarSection.subtitle}
            </p>
          </div>

          {/* Key Specs Pills */}
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {copy.mobileBarSection.specs.map((spec) => (
              <div
                key={spec.label}
                className="rounded-xl border border-white/10 bg-[#070D17] p-3.5 text-center transition-colors hover:border-[#C8A96A]/40"
              >
                <span className="block text-[11px] font-medium text-[#B8C7DC]">
                  {spec.label}
                </span>
                <span className="mt-1 block text-sm font-extrabold text-[#DFC286]">
                  {spec.value}
                </span>
              </div>
            ))}
          </div>

          {/* 4 Feature Pillars Grid */}
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {copy.mobileBarSection.features.map((feat, index) => {
              const icons = [
                <Sparkles key="f0" className="h-5 w-5 text-[#C8A96A]" />,
                <Wine key="f1" className="h-5 w-5 text-[#C8A96A]" />,
                <UtensilsCrossed key="f2" className="h-5 w-5 text-[#C8A96A]" />,
                <Truck key="f3" className="h-5 w-5 text-[#C8A96A]" />,
              ];
              return (
                <div
                  key={feat.title}
                  className="group rounded-2xl border border-white/10 bg-[#070D17] p-5 transition-all hover:border-[#C8A96A]/50 hover:bg-[#070D17]/90"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C8A96A]/15 transition-transform group-hover:scale-105">
                    {icons[index] ?? <Sparkles className="h-5 w-5 text-[#C8A96A]" />}
                  </div>
                  <h3 className="mt-4 text-sm font-bold text-white">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#B8C7DC]">
                    {feat.description}
                  </p>
                </div>
              );
            })}
          </div>

          {/* High-res Image Showcase + Action CTAs */}
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
            {/* Visual Double Card */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-8">
              <div className="relative h-56 overflow-hidden rounded-2xl border border-white/15 bg-[#070D17] shadow-xl sm:h-64">
                <Image
                  src="/images/cocktails-wine.jpg"
                  alt="Bar Mobil Pescobar — Prosecco, Champagne & Cocktails"
                  fill
                  sizes="(max-width: 768px) 100vw, 400px"
                  className="object-cover transition-transform duration-500 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#070D17] via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <span className="rounded-md bg-[#C8A96A] px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#070D17]">
                    Cocktails & Bubbles Bar
                  </span>
                  <p className="mt-1 text-xs font-bold text-white">
                    Prosecco DOC, Champagne & Signature Gin Tonics
                  </p>
                </div>
              </div>

              <div className="relative h-56 overflow-hidden rounded-2xl border border-white/15 bg-[#070D17] shadow-xl sm:h-64">
                <Image
                  src="/images/catalog/oysters-caviar-taverna-racilor.jpg"
                  alt="Bar Mobil Pescobar — Stridii proaspăt deschise pe loc & Caviar"
                  fill
                  sizes="(max-width: 768px) 100vw, 400px"
                  className="object-cover transition-transform duration-500 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#070D17] via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <span className="rounded-md bg-[#C8A96A] px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#070D17]">
                    Live Oyster Shucking
                  </span>
                  <p className="mt-1 text-xs font-bold text-white">
                    Stridii Regale & Fine de Claire deschise la minut
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Action Card */}
            <div className="flex flex-col justify-between rounded-2xl border border-[#C8A96A]/30 bg-gradient-to-b from-[#070D17] to-[#0A1322] p-6 shadow-xl lg:col-span-4 lg:h-64">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#C8A96A]">
                  RÉSERVATION & DEVIS RAPIDE
                </span>
                <h3 className="mt-1 text-lg font-black text-white">
                  {copy.locationOffsiteTitle}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#B8C7DC]">
                  {copy.locationOffsiteDesc}
                </p>
              </div>

              <div className="mt-5 space-y-2.5">
                <a
                  href="#private-event-inquiry"
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#C8A96A] px-4 text-xs font-bold tracking-wider uppercase text-[#070D17] shadow-md transition-all hover:bg-[#DFC286]"
                >
                  <span>{copy.mobileBarSection.ctaWizard}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href={whatsappMobileBarUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#25D366]/40 bg-[#070D17] px-4 text-xs font-bold tracking-wider uppercase text-[#25D366] transition-colors hover:border-[#25D366] hover:bg-[#25D366]/10"
                >
                  <MessageSquare className="h-3.5 w-3.5 text-[#25D366]" />
                  <span>{copy.mobileBarSection.ctaWhatsapp}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
