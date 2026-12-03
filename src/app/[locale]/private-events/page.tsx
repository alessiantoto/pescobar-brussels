import React from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  Mail,
  MessageSquare,
  Phone,
  Users,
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

interface OfferCardCopy {
  tag: string;
  title: string;
  description: string;
  specs: [string, string, string];
  imageAlt: string;
}

interface PrivateEventsLocaleCopy extends PrivateEventsWizardCopy {
  heroTitle: string;
  heroSubtitle: string;
  restaurantOffer: OfferCardCopy;
  cateringOffer: OfferCardCopy;
  sidebarTitle: string;
  keyFacts: Array<{ label: string; value: string; highlight?: boolean }>;
  sidebarPhotoKicker: string;
  sidebarPhotoTitle: string;
  sidebarPhotoDesc: string;
}

const PRIVATE_EVENTS_COPY: Record<Locale, PrivateEventsLocaleCopy> = {
  fr: {
    heroTitle: 'Événements privés & Traiteur',
    heroSubtitle:
      'Dîners de groupe et privatisation à Rue Jourdan 18, ou Bar Mobile huîtres & cocktails livré sur votre lieu partout en Belgique.',
    restaurantOffer: {
      tag: 'Au restaurant • Bruxelles',
      title: 'Dîners de groupe & Privatisation',
      description:
        'Repas d’affaires, anniversaires ou privatisation de la salle et de la terrasse vitrée avec menus sur mesure.',
      specs: ['10 – 80+ pers.', 'Salle & terrasse vitrée', 'Facturation TVA'],
      imageAlt: 'Restaurant Pescobar Seafood Bruxelles — Rue Jourdan 18',
    },
    cateringOffer: {
      tag: 'À votre adresse • Belgique',
      title: 'Bar Mobile Huîtres & Cocktails',
      description:
        'Écailler sur glace pilée, Prosecco, Champagne, cocktails et plateaux de fruits de mer au bureau ou à domicile.',
      specs: ['20 – 300+ pers.', 'Installation en 1 h', 'Écailler & barman'],
      imageAlt: 'Bar Mobile Pescobar — Huîtres ouvertes en direct et fruits de mer',
    },
    sidebarTitle: 'Infos pratiques',
    keyFacts: [
      { label: 'Formats', value: 'Restaurant & Traiteur', highlight: true },
      { label: 'Horaires', value: '7j/7 • 12:00 – 23:00' },
      { label: 'Facturation TVA', value: SITE_CONFIG.vatNumber },
      { label: 'Adresse', value: 'Rue Jourdan 18, 1060' },
    ],
    sidebarPhotoKicker: 'Bar Mobile & Cave',
    sidebarPhotoTitle: 'Accords vins, Prosecco & huîtres',
    sidebarPhotoDesc: 'Service complet sur place ou dans nos espaces Rue Jourdan 18.',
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
    messageLabel: 'Message / Préférences',
    messagePlaceholder:
      'Indiquez vos envies de plateaux, accords vins ou demandes particulières...',
    sendEmailCta: 'Envoyer par E-mail',
    sendWhatsappCta: 'WhatsApp direct',
    directNote: `Envoi direct à ${SITE_CONFIG.email} ou au ${SITE_CONFIG.phone}.`,
    locationTypeLabel: 'Lieu de l’événement',
    locationRestaurantTitle: 'Au restaurant (Rue Jourdan 18)',
    locationRestaurantDesc: 'Salle privée, grande tablée ou terrasse vitrée.',
    locationOffsiteTitle: 'Sur votre lieu (Traiteur)',
    locationOffsiteDesc: 'Bureaux, domicile, jardin ou salle en Belgique.',
    offsiteLocationLabel: 'Ville / Adresse de l’événement',
    offsiteLocationPlaceholder: 'Ex : Bruxelles, Waterloo, Uccle, Wavre, Anvers...',
    mobileBarTitle: 'Ajouter le Bar Mobile Pescobar (Huîtres & Cocktails)',
    mobileBarDesc:
      'Écailler sur glace pilée, Prosecco, Champagne et cocktails préparés sur place.',
    mobileBarBadge: 'Bar Mobile',
  },
  nl: {
    heroTitle: 'Privé-evenementen & Catering',
    heroSubtitle:
      'Groepsdiners en privatisering in de Jourdanstraat 18, of onze Mobiele Bar met oesters en cocktails op uw locatie in heel België.',
    restaurantOffer: {
      tag: 'In het restaurant • Brussel',
      title: 'Groepsdiners & Privatisering',
      description:
        'Zakenlunches, verjaardagen of volledige privatisering van zaal en glazen terras met groepsmenu’s op maat.',
      specs: ['10 – 80+ pers.', 'Zaal & glazen terras', 'Btw-facturatie'],
      imageAlt: 'Pescobar Seafood Brussel — Jourdanstraat 18',
    },
    cateringOffer: {
      tag: 'Op uw locatie • België',
      title: 'Mobiele Bar Oesters & Cocktails',
      description:
        'Live oestersteker op ijs, Prosecco, Champagne, cocktails en zeevruchtenschotels bij u op kantoor of thuis.',
      specs: ['20 – 300+ pers.', 'Opbouw in 1 uur', 'Oestersteker & barman'],
      imageAlt: 'Pescobar Mobiele Bar — Verse oesters en zeevruchten',
    },
    sidebarTitle: 'Praktische info',
    keyFacts: [
      { label: 'Formules', value: 'Restaurant & Catering', highlight: true },
      { label: 'Openingsuren', value: '7/7 • 12:00 – 23:00' },
      { label: 'Btw-facturatie', value: SITE_CONFIG.vatNumber },
      { label: 'Adres', value: 'Rue Jourdan 18, 1060' },
    ],
    sidebarPhotoKicker: 'Mobiele Bar & Wijnkaart',
    sidebarPhotoTitle: 'Wijnen, Prosecco & verse oesters',
    sidebarPhotoDesc: 'Volledige bediening op uw locatie of in ons restaurant.',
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
      'Deel uw voorkeuren voor schotels, wijnen of speciale verzoeken...',
    sendEmailCta: 'Versturen via E-mail',
    sendWhatsappCta: 'Direct WhatsApp',
    directNote: `Rechtstreeks naar ${SITE_CONFIG.email} of ${SITE_CONFIG.phone}.`,
    locationTypeLabel: 'Locatie van het evenement',
    locationRestaurantTitle: 'In het restaurant (Rue Jourdan 18)',
    locationRestaurantDesc: 'Privétafel, zaal of glazen terras.',
    locationOffsiteTitle: 'Op uw locatie (Catering)',
    locationOffsiteDesc: 'Kantoor, tuin, villa of feestzaal in België.',
    offsiteLocationLabel: 'Stad / Adres van het evenement',
    offsiteLocationPlaceholder: 'Bijv. Brussel, Waterloo, Ukkel, Waver, Antwerpen...',
    mobileBarTitle: 'Pescobar Mobiele Bar toevoegen (Oesters & Cocktails)',
    mobileBarDesc:
      'Verse oesters op gemalen ijs, gekoelde Prosecco, Champagne en cocktails ter plaatse.',
    mobileBarBadge: 'Mobiele Bar',
  },
  en: {
    heroTitle: 'Private Events & Catering',
    heroSubtitle:
      'Group dinners and full buyouts at Rue Jourdan 18, or our live Oyster & Cocktail Mobile Bar brought to your venue anywhere in Belgium.',
    restaurantOffer: {
      tag: 'At the restaurant • Brussels',
      title: 'Group Dining & Venue Buyout',
      description:
        'Corporate dinners, celebrations, or partial/full buyout of our dining room and glass terrace with tailored menus.',
      specs: ['10 – 80+ guests', 'Room & glass terrace', 'Belgian VAT invoice'],
      imageAlt: 'Pescobar Seafood Brussels — Rue Jourdan 18',
    },
    cateringOffer: {
      tag: 'At your venue • Belgium',
      title: 'Mobile Oyster & Cocktail Bar',
      description:
        'Master shucker over crushed ice, chilled Prosecco, Champagne, cocktails, and seafood platters at your office or home.',
      specs: ['20 – 300+ guests', '1h autonomous setup', 'Shucker & bartender'],
      imageAlt: 'Pescobar Mobile Bar — Fresh shucked oysters and seafood',
    },
    sidebarTitle: 'Practical Details',
    keyFacts: [
      { label: 'Formats', value: 'Restaurant & Catering', highlight: true },
      { label: 'Open daily', value: '12:00 – 23:00' },
      { label: 'VAT invoicing', value: SITE_CONFIG.vatNumber },
      { label: 'Address', value: 'Rue Jourdan 18, 1060' },
    ],
    sidebarPhotoKicker: 'Mobile Bar & Cellar',
    sidebarPhotoTitle: 'Wines, Prosecco & fresh oysters',
    sidebarPhotoDesc: 'Hosted at Rue Jourdan 18 or served live at your private venue.',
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
    messageLabel: 'Notes & preferences',
    messagePlaceholder:
      'Share preferred seafood platters, wine pairings or special requests...',
    sendEmailCta: 'Send via E-mail',
    sendWhatsappCta: 'Direct WhatsApp',
    directNote: `Sent directly to ${SITE_CONFIG.email} or ${SITE_CONFIG.phone}.`,
    locationTypeLabel: 'Event location',
    locationRestaurantTitle: 'At the restaurant (Rue Jourdan 18)',
    locationRestaurantDesc: 'Group tables, dining room, or glass terrace.',
    locationOffsiteTitle: 'At your venue (Catering)',
    locationOffsiteDesc: 'Office, villa, garden, or private venue in Belgium.',
    offsiteLocationLabel: 'City / Venue address',
    offsiteLocationPlaceholder: 'E.g. Brussels, Waterloo, Uccle, Wavre, Antwerp...',
    mobileBarTitle: 'Include Pescobar Mobile Bar (Oysters & Cocktails)',
    mobileBarDesc:
      'Live oyster shucking on crushed ice, chilled Prosecco, Champagne, and cocktails on site.',
    mobileBarBadge: 'Mobile Bar',
  },
  ro: {
    heroTitle: 'Evenimente private & Catering',
    heroSubtitle:
      'Cine de grup și privatizări pe Rue Jourdan 18, sau Bar Mobil cu stridii deschise pe loc și cocktailuri la locația ta oriunde în Belgia.',
    restaurantOffer: {
      tag: 'La restaurant • Bruxelles',
      title: 'Cine de grup & Privatizare',
      description:
        'Mese corporate, aniversări sau închiriere parțială/completă a sălii și terasei vitrate cu meniuri dedicate.',
      specs: ['10 – 80+ pers.', 'Sală & terasă vitrată', 'Facturare TVA'],
      imageAlt: 'Pescobar Seafood Bruxelles — Rue Jourdan 18',
    },
    cateringOffer: {
      tag: 'La locația ta • Belgia',
      title: 'Bar Mobil Stridii & Cocktailuri',
      description:
        'Stridii deschise pe loc pe gheață, Prosecco, Șampanie, cocktailuri și platouri cu fructe de mare la birou sau acasă.',
      specs: ['20 – 300+ pers.', 'Instalare în 1 oră', 'Écailler & barman'],
      imageAlt: 'Bar Mobil Pescobar — Stridii proaspete și fructe de mare',
    },
    sidebarTitle: 'Informații utile',
    keyFacts: [
      { label: 'Opțiuni', value: 'Restaurant & Catering', highlight: true },
      { label: 'Program', value: 'Zilnic • 12:00 – 23:00' },
      { label: 'Facturare TVA', value: SITE_CONFIG.vatNumber },
      { label: 'Adresă', value: 'Rue Jourdan 18, 1060' },
    ],
    sidebarPhotoKicker: 'Bar Mobil & Selecție',
    sidebarPhotoTitle: 'Vinuri, Prosecco & stridii proaspete',
    sidebarPhotoDesc: 'Servire completă la locația ta sau în restaurantul nostru.',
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
      'Scrie preferințele de platouri, vinuri sau detalii despre eveniment...',
    sendEmailCta: 'Trimite prin E-mail',
    sendWhatsappCta: 'WhatsApp direct',
    directNote: `Trimitere directă la ${SITE_CONFIG.email} sau ${SITE_CONFIG.phone}.`,
    locationTypeLabel: 'Locația evenimentului',
    locationRestaurantTitle: 'La restaurant (Rue Jourdan 18)',
    locationRestaurantDesc: 'Mese mari de grup, sală sau terasă vitrată.',
    locationOffsiteTitle: 'La locația ta (Catering)',
    locationOffsiteDesc: 'Birou, vilă, grădină sau sală privată în Belgia.',
    offsiteLocationLabel: 'Oraș / Adresa evenimentului',
    offsiteLocationPlaceholder: 'Ex: Bruxelles, Waterloo, Uccle, Wavre, Anvers...',
    mobileBarTitle: 'Adaugă Barul Mobil Pescobar (Stridii & Cocktailuri)',
    mobileBarDesc:
      'Stridii deschise pe loc pe gheață zdrobită, Prosecco, Șampanie și cocktailuri.',
    mobileBarBadge: 'Bar Mobil',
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

  const offers = [
    {
      data: copy.restaurantOffer,
      image: '/images/pescobar-storefront-bruxelles.jpg',
      Icon: Building2,
    },
    {
      data: copy.cateringOffer,
      image: '/images/catalog/oysters-caviar-taverna-racilor.jpg',
      Icon: Wine,
    },
  ];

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

      {/* Editorial Header — Clear Purpose at First Glance */}
      <section className="border-b border-white/10 bg-[#070D17] py-6 sm:py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <nav aria-label="Breadcrumb" className="mb-1.5 text-[11px] text-[#B8C7DC]">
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

              <p className="mt-1.5 text-sm leading-relaxed text-[#B8C7DC]">
                {copy.heroSubtitle}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:flex sm:shrink-0">
              <a
                href={whatsappDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#C8A96A] px-4 text-xs font-bold tracking-wider uppercase text-[#070D17] transition-colors hover:bg-[#DFC286]"
              >
                <MessageSquare className="h-3.5 w-3.5 shrink-0" />
                <span>WhatsApp</span>
              </a>
              <a
                href={`tel:${SITE_CONFIG.phoneRaw}`}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[#0C1524] px-4 text-xs font-bold tabular-nums text-white transition-colors hover:border-[#C8A96A]"
              >
                <Phone className="h-3.5 w-3.5 shrink-0 text-[#C8A96A]" />
                <span className="truncate">{SITE_CONFIG.phone}</span>
              </a>
            </div>
          </div>

          {/* Two Clean Editorial Format Cards: Restaurant vs Mobile Bar & Catering */}
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {offers.map(({ data, image, Icon }) => (
              <a
                key={data.title}
                href="#private-event-inquiry"
                className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0C1524] transition-colors hover:border-[#C8A96A]/50 sm:flex-row"
              >
                <div className="relative h-40 w-full shrink-0 overflow-hidden bg-[#050911] sm:h-auto sm:w-44">
                  <Image
                    src={image}
                    alt={data.imageAlt}
                    fill
                    priority
                    sizes="(max-width: 640px) 100vw, 176px"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>

                <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                  <div>
                    <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.14em] uppercase text-[#C8A96A]">
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span>{data.tag}</span>
                    </div>
                    <h2 className="mt-1 text-base font-extrabold text-white transition-colors group-hover:text-[#DFC286] sm:text-lg">
                      {data.title}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-[#B8C7DC]">
                      {data.description}
                    </p>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-white/10 pt-2.5 text-[11px] font-semibold text-white/85">
                    {data.specs.map((spec, idx) => (
                      <React.Fragment key={spec}>
                        <span>{spec}</span>
                        {idx < data.specs.length - 1 && (
                          <span className="text-white/25" aria-hidden="true">
                            ·
                          </span>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Primary Layout: 8-Col Clean Inquiry Wizard + 4-Col Concierge Sidebar */}
      <section
        id="private-event-inquiry"
        className="scroll-mt-20 bg-[#070D17] py-7 sm:py-10"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
            {/* Left Column: Clean 3-Step Inquiry Form */}
            <div className="lg:col-span-8">
              <PrivateEventsWizard locale={locale} copy={copy} />
            </div>

            {/* Right Column: Compact Practical Info & One Visual */}
            <aside className="space-y-4 lg:col-span-4">
              <div className="rounded-2xl border border-white/10 bg-[#0C1524] p-5 sm:p-6">
                <div className="flex items-center gap-2 text-xs font-bold tracking-[0.16em] uppercase text-[#C8A96A]">
                  <Users className="h-4 w-4" />
                  <span>{copy.sidebarTitle}</span>
                </div>

                <div className="mt-4 space-y-2.5 text-xs">
                  {copy.keyFacts.map((fact, idx) => (
                    <div
                      key={fact.label}
                      className={`flex items-center justify-between gap-3 ${
                        idx < copy.keyFacts.length - 1
                          ? 'border-b border-white/10 pb-2.5'
                          : ''
                      }`}
                    >
                      <span className="text-[#B8C7DC]">{fact.label}</span>
                      {fact.highlight ? (
                        <span className="rounded-md bg-[#C8A96A]/15 px-2.5 py-1 font-bold text-[#DFC286]">
                          {fact.value}
                        </span>
                      ) : (
                        <span className="text-right font-bold tabular-nums text-white">
                          {fact.value}
                        </span>
                      )}
                    </div>
                  ))}
                </div>

                <div className="mt-4 space-y-2.5 border-t border-white/10 pt-4 text-xs">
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

              <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0C1524]">
                <div className="relative h-44 w-full">
                  <Image
                    src="/images/cocktails-wine.jpg"
                    alt={copy.sidebarPhotoTitle}
                    fill
                    sizes="(max-width: 1024px) 100vw, 380px"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0C1524] via-[#0C1524]/30 to-transparent" />
                </div>
                <div className="p-4">
                  <span className="text-[10px] font-bold tracking-[0.16em] uppercase text-[#C8A96A]">
                    {copy.sidebarPhotoKicker}
                  </span>
                  <p className="mt-0.5 text-sm font-bold text-white">
                    {copy.sidebarPhotoTitle}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#B8C7DC]">
                    {copy.sidebarPhotoDesc}
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
