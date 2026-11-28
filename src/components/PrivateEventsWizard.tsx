'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  Loader2,
  MapPin,
  MessageSquare,
  PenLine,
  Phone,
  Sparkles,
  Truck,
  Users,
  UtensilsCrossed,
  Wine,
} from 'lucide-react';
import { SITE_CONFIG, type Locale } from '@/config/site';
import {
  OctopusCornerTentacles,
  OctopusTentacleSide,
} from '@/components/OctopusAccents';
import { OctopusTentacleProgress } from '@/components/OctopusTentacleProgress';
import { ModernDatePicker } from '@/components/ModernDatePicker';
import {
  focusFirstInvalidField,
  getFieldBorderClass,
  getFieldLabelClass,
  INVALID_EMAIL_ERROR,
  isValidEmail,
  REQUIRED_FIELD_ERROR,
  scrollToElementBelowNavbar,
} from '@/lib/formValidation';

export interface PrivateEventsWizardCopy {
  eventTypeLabel: string;
  eventTypes: [string, string, string, string];
  dateLabel: string;
  guestsLabel: string;
  guestsPlaceholder: string;
  nameLabel: string;
  namePlaceholder: string;
  phoneLabel: string;
  emailLabel: string;
  messageLabel: string;
  messagePlaceholder: string;
  sendEmailCta: string;
  sendWhatsappCta: string;
  directNote: string;
  locationTypeLabel: string;
  locationRestaurantTitle: string;
  locationRestaurantDesc: string;
  locationOffsiteTitle: string;
  locationOffsiteDesc: string;
  offsiteLocationLabel: string;
  offsiteLocationPlaceholder: string;
  mobileBarTitle: string;
  mobileBarDesc: string;
  mobileBarBadge: string;
}

interface WizardUiCopy {
  stepLabels: [string, string, string];
  stepProgressLabel: string;
  tablistAriaLabel: string;
  guestOptions: string[];
  eventTypePlaceholder: string;
  continueBtn: string;
  backBtn: string;
  reviewBtn: string;
  editBtn: string;
  firstNameLabel: string;
  firstNamePlaceholder: string;
  lastNameLabel: string;
  lastNamePlaceholder: string;
  companyOptionalLabel: string;
  companyPlaceholder: string;
  emailPlaceholder: string;
  summaryKicker: string;
  summaryTitle: string;
  summarySubtitle: string;
  helpLabel: string;
  helpWhatsApp: string;
  helpCall: string;
  newInquiryBtn: string;
  nameDisplayLabel: string;
  notesDisplayLabel: string;
  nextKicker: string;
  nextTitle: string;
  menuBadge: string;
  menuTitle: string;
  menuDesc: string;
  menuBtn: string;
  addressBadge: string;
  addressTitle: string;
  addressDesc: string;
  addressBtn: string;
  mapsBtn: string;
  locationDisplayLabel: string;
  restaurantLocationName: string;
  offsiteLocationPrefix: string;
  mobileBarSummaryLabel: string;
  mobileBarSelectedLabel: string;
  mobileBarNotSelectedLabel: string;
  offsiteLocationRequiredError: string;
}

const UI_COPY: Record<Locale, WizardUiCopy> = {
  fr: {
    stepLabels: ['01. Format & Date', '02. Coordonnées & Brief', '03. Confirmation'],
    stepProgressLabel: 'Étape',
    tablistAriaLabel: 'Étapes de demande événementielle',
    guestOptions: ['10–15 personnes', '15–25 personnes', '25–40 personnes', '40–60 personnes', '60–100 personnes', '100+ personnes'],
    eventTypePlaceholder: 'Ex : Repas d’affaires, Anniversaire, Mariage, Baptême...',
    continueBtn: 'Continuer',
    backBtn: 'Retour',
    reviewBtn: 'Envoyer ma demande',
    editBtn: 'Modifier',
    firstNameLabel: 'Prénom',
    firstNamePlaceholder: 'Ex : Jean',
    lastNameLabel: 'Nom',
    lastNamePlaceholder: 'Ex : Dupont',
    companyOptionalLabel: 'Société (optionnel)',
    companyPlaceholder: 'Ex : Cabinet Horizon',
    emailPlaceholder: 'contact@entreprise.com',
    summaryKicker: 'DEMANDE ENREGISTRÉE',
    summaryTitle: 'Nous avons bien reçu votre demande !',
    summarySubtitle:
      'Notre équipe événementielle vous contactera dans les plus brefs délais avec une proposition personnalisée.',
    helpLabel: 'Besoin d’un renseignement urgent ?',
    helpWhatsApp: 'Écrire sur WhatsApp',
    helpCall: 'Appeler le restaurant',
    newInquiryBtn: 'Faire une autre demande',
    nameDisplayLabel: 'Contact / Société',
    notesDisplayLabel: 'Détails & souhaits',
    nextKicker: 'PRÉPARER VOTRE ÉVÉNEMENT',
    nextTitle: 'Explorez notre carte et notre emplacement • Rue Jourdan 18',
    menuBadge: 'Spécialité Maison',
    menuTitle: 'Découvrir toute la carte',
    menuDesc: 'Plateaux royaux de fruits de mer, Seafood Boil, huîtres et champagnes pour vos invités.',
    menuBtn: 'Voir le menu & les tarifs',
    addressBadge: 'Saint-Gilles • Louise',
    addressTitle: 'Visiter Rue Jourdan 18',
    addressDesc: 'Rue Jourdan 18, 1060 Saint-Gilles • À 2 min de l’Avenue Louise.',
    addressBtn: 'Adresse & accès',
    mapsBtn: 'Ouvrir Google Maps',
    locationDisplayLabel: 'Format & Lieu',
    restaurantLocationName: 'Au Restaurant (Rue Jourdan 18)',
    offsiteLocationPrefix: 'Catering / Déplacement : ',
    mobileBarSummaryLabel: 'Bar Mobile Pescobar',
    mobileBarSelectedLabel: 'Inclus (Huîtres live, Prosecco & Cocktails)',
    mobileBarNotSelectedLabel: 'Non sélectionné',
    offsiteLocationRequiredError: 'Veuillez préciser la ville ou l’adresse de l’événement.',
  },
  nl: {
    stepLabels: ['01. Formule & Datum', '02. Gegevens & Wensen', '03. Bevestiging'],
    stepProgressLabel: 'Stap',
    tablistAriaLabel: 'Stappen evenementaanvraag',
    guestOptions: ['10–15 personen', '15–25 personen', '25–40 personen', '40–60 personen', '60–100 personen', '100+ personen'],
    eventTypePlaceholder: 'Bijv. Zakendiner, Verjaardag, Huwelijk, Receptie...',
    continueBtn: 'Doorgaan',
    backBtn: 'Terug',
    reviewBtn: 'Aanvraag versturen',
    editBtn: 'Wijzigen',
    firstNameLabel: 'Voornaam',
    firstNamePlaceholder: 'Bijv. Jan',
    lastNameLabel: 'Achternaam',
    lastNamePlaceholder: 'Bijv. Peeters',
    companyOptionalLabel: 'Bedrijf (optioneel)',
    companyPlaceholder: 'Bijv. Horizon Partners',
    emailPlaceholder: 'contact@bedrijf.be',
    summaryKicker: 'AANVRAAG ONTVANGEN',
    summaryTitle: 'Uw aanvraag is succesvol ontvangen!',
    summarySubtitle:
      'Ons evenemententeam neemt zo snel mogelijk contact met u op met een voorstel op maat.',
    helpLabel: 'Dringende vraag of wijziging?',
    helpWhatsApp: 'Stuur een WhatsApp',
    helpCall: 'Bel het restaurant',
    newInquiryBtn: 'Nog een aanvraag indienen',
    nameDisplayLabel: 'Contactpersoon / Bedrijf',
    notesDisplayLabel: 'Details & menuwensen',
    nextKicker: 'VOORBEREIDING',
    nextTitle: 'Ontdek ons menu en onze locatie • Rue Jourdan 18',
    menuBadge: 'Huisspecialiteit',
    menuTitle: 'Menukaart bekijken',
    menuDesc: 'Koninklijke zeevruchtenschotels, Seafood Boil, oesters en champagnes voor uw gasten.',
    menuBtn: 'Bekijk menu & prijzen',
    addressBadge: 'Sint-Gillis • Louiza',
    addressTitle: 'Bezoek Rue Jourdan 18',
    addressDesc: 'Rue Jourdan 18, 1060 Sint-Gillis • Op 2 min van de Louizalaan.',
    addressBtn: 'Adres & route',
    mapsBtn: 'Open Google Maps',
    locationDisplayLabel: 'Formule & Locatie',
    restaurantLocationName: 'In het Restaurant (Rue Jourdan 18)',
    offsiteLocationPrefix: 'Catering / Op verplaatsing: ',
    mobileBarSummaryLabel: 'Pescobar Mobiele Bar',
    mobileBarSelectedLabel: 'Inbegrepen (Live oesters, Prosecco & Cocktails)',
    mobileBarNotSelectedLabel: 'Niet geselecteerd',
    offsiteLocationRequiredError: 'Gelieve de stad of locatie van het evenement op te geven.',
  },
  en: {
    stepLabels: ['01. Event & Date', '02. Contact & Brief', '03. Confirmation'],
    stepProgressLabel: 'Step',
    tablistAriaLabel: 'Event inquiry steps',
    guestOptions: ['10–15 guests', '15–25 guests', '25–40 guests', '40–60 guests', '60–100 guests', '100+ guests'],
    eventTypePlaceholder: 'E.g. Corporate Dinner, Birthday, Wedding, Reception...',
    continueBtn: 'Continue',
    backBtn: 'Back',
    reviewBtn: 'Send Inquiry',
    editBtn: 'Edit',
    firstNameLabel: 'First Name',
    firstNamePlaceholder: 'E.g. John',
    lastNameLabel: 'Last Name',
    lastNamePlaceholder: 'E.g. Smith',
    companyOptionalLabel: 'Company (optional)',
    companyPlaceholder: 'E.g. Horizon Group',
    emailPlaceholder: 'contact@company.com',
    summaryKicker: 'INQUIRY RECEIVED',
    summaryTitle: 'Your inquiry has been received!',
    summarySubtitle:
      'Our events coordinator will contact you shortly with a tailored proposal.',
    helpLabel: 'Need immediate assistance?',
    helpWhatsApp: 'Message on WhatsApp',
    helpCall: 'Call restaurant',
    newInquiryBtn: 'Submit another inquiry',
    nameDisplayLabel: 'Contact / Company',
    notesDisplayLabel: 'Notes & preferences',
    nextKicker: 'PLAN YOUR GATHERING',
    nextTitle: 'Explore our Menu & Location • Rue Jourdan 18',
    menuBadge: 'House Specialty',
    menuTitle: 'Browse the Full Menu',
    menuDesc: 'Explore Seafood Boil pots, royal platters, fresh oysters, and champagne options.',
    menuBtn: 'View Menu & Prices',
    addressBadge: 'Saint-Gilles • Louise',
    addressTitle: 'Visit Rue Jourdan 18',
    addressDesc: 'Rue Jourdan 18, 1060 Saint-Gilles • 2 min from Avenue Louise.',
    addressBtn: 'Address & Access',
    mapsBtn: 'Open Google Maps',
    locationDisplayLabel: 'Format & Location',
    restaurantLocationName: 'At the Restaurant (Rue Jourdan 18)',
    offsiteLocationPrefix: 'Catering & Mobile Service: ',
    mobileBarSummaryLabel: 'Pescobar Mobile Bar',
    mobileBarSelectedLabel: 'Included (Live Oyster Bar & Cocktails)',
    mobileBarNotSelectedLabel: 'Not selected',
    offsiteLocationRequiredError: 'Please specify the event city or venue address.',
  },
  ro: {
    stepLabels: ['01. Format & Dată', '02. Contact & Detalii', '03. Confirmare'],
    stepProgressLabel: 'Pasul',
    tablistAriaLabel: 'Pașii solicitării de eveniment',
    guestOptions: ['10–15 persoane', '15–25 persoane', '25–40 persoane', '40–60 persoane', '60–100 persoane', '100+ persoane'],
    eventTypePlaceholder: 'Ex: Masă corporate, Aniversare, Nuntă, Botez, Petrecere...',
    continueBtn: 'Continuă',
    backBtn: 'Înapoi',
    reviewBtn: 'Trimite solicitarea',
    editBtn: 'Modifică',
    firstNameLabel: 'Prenume',
    firstNamePlaceholder: 'Ex: Andrei',
    lastNameLabel: 'Nume',
    lastNamePlaceholder: 'Ex: Popescu',
    companyOptionalLabel: 'Companie (opțional)',
    companyPlaceholder: 'Ex: Horizon Partners',
    emailPlaceholder: 'contact@companie.com',
    summaryKicker: 'SOLICITARE ÎNREGISTRATĂ',
    summaryTitle: 'Solicitarea dumneavoastră a fost înregistrată!',
    summarySubtitle:
      'Echipa noastră de evenimente vă va contacta în cel mai scurt timp cu o ofertă personalizată.',
    helpLabel: 'Aveți o întrebare urgentă?',
    helpWhatsApp: 'Scrie pe WhatsApp',
    helpCall: 'Sună restaurantul',
    newInquiryBtn: 'Trimite o altă solicitare',
    nameDisplayLabel: 'Nume / Companie',
    notesDisplayLabel: 'Detalii & preferințe',
    nextKicker: 'PREGĂTEȘTE EVENIMENTUL',
    nextTitle: 'Descoperă meniul și locația noastră • Rue Jourdan 18',
    menuBadge: 'Specialitatea Casei',
    menuTitle: 'Descoperă Meniul Complet',
    menuDesc: 'Platouri regale cu fructe de mare, Seafood Boil, stridii și șampanii pentru invitați.',
    menuBtn: 'Vezi Meniul & Prețurile',
    addressBadge: 'Saint-Gilles • Louise',
    addressTitle: 'Vizitează Rue Jourdan 18',
    addressDesc: 'Rue Jourdan 18, 1060 Saint-Gilles • La 2 min de Avenue Louise.',
    addressBtn: 'Adresă & acces',
    mapsBtn: 'Deschide Google Maps',
    locationDisplayLabel: 'Format & Locație',
    restaurantLocationName: 'La Restaurant (Rue Jourdan 18)',
    offsiteLocationPrefix: 'Catering & Ne deplasăm noi: ',
    mobileBarSummaryLabel: 'Bar Mobil Pescobar',
    mobileBarSelectedLabel: 'Inclus (Stridii deschise pe loc, Prosecco & Cocktailuri)',
    mobileBarNotSelectedLabel: 'Neinclus',
    offsiteLocationRequiredError: 'Te rugăm să indici orașul sau adresa evenimentului.',
  },
};

export function PrivateEventsWizard({
  locale,
  copy,
}: {
  locale: Locale;
  copy: PrivateEventsWizardCopy;
}) {
  const ui = UI_COPY[locale] ?? UI_COPY.fr;
  const wizardCardRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [locationType, setLocationType] = useState<'restaurant' | 'offsite'>('restaurant');
  const [offsiteLocation, setOffsiteLocation] = useState<string>('');
  const [withMobileBar, setWithMobileBar] = useState<boolean>(false);
  const [eventType, setEventType] = useState<string>('');
  const [date, setDate] = useState<string>('');
  const [guests, setGuests] = useState<string>(ui.guestOptions[1] || '15–25');
  const [firstName, setFirstName] = useState<string>('');
  const [lastName, setLastName] = useState<string>('');
  const [company, setCompany] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [showStep1Errors, setShowStep1Errors] = useState<boolean>(false);
  const [showStep2Errors, setShowStep2Errors] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState<boolean>(false);

  const eventTypeInvalid = !eventType.trim();
  const eventTypeMissing = showStep1Errors && eventTypeInvalid;

  const guestsInvalid = !guests.trim();
  const guestsMissing = showStep1Errors && guestsInvalid;

  const offsiteLocationInvalid = locationType === 'offsite' && !offsiteLocation.trim();
  const offsiteLocationMissing = showStep1Errors && offsiteLocationInvalid;

  const firstNameInvalid = !firstName.trim();
  const lastNameInvalid = !lastName.trim();
  const phoneInvalid = !phone.trim();
  const emailInvalid = Boolean(email.trim()) && !isValidEmail(email);

  const firstNameMissing = showStep2Errors && firstNameInvalid;
  const lastNameMissing = showStep2Errors && lastNameInvalid;
  const phoneMissing = showStep2Errors && phoneInvalid;
  const emailHasError = showStep2Errors && emailInvalid;

  const step1ValidationFields = () => [
    { id: 'pe-offsite-location', invalid: offsiteLocationInvalid },
    { id: 'pe-event-type', invalid: eventTypeInvalid },
    { id: 'pe-guests', invalid: guestsInvalid },
  ];

  const step2ValidationFields = () => [
    { id: 'pe-first-name', invalid: !firstName.trim() },
    { id: 'pe-last-name', invalid: !lastName.trim() },
    { id: 'pe-phone', invalid: !phone.trim() },
    {
      id: 'pe-email',
      invalid: Boolean(email.trim()) && !isValidEmail(email),
    },
  ];

  const fullName = [firstName.trim(), lastName.trim()].filter(Boolean).join(' ');
  const contactDisplay = company.trim()
    ? `${fullName} (${company.trim()})`
    : fullName;

  const buildSummaryText = () => {
    const locText = locationType === 'restaurant'
      ? ui.restaurantLocationName
      : `${ui.offsiteLocationPrefix}${offsiteLocation.trim() || '—'}`;
    const barText = withMobileBar
      ? `• ${ui.mobileBarSummaryLabel}: ${ui.mobileBarSelectedLabel}`
      : '';

    return [
      `Pescobar Seafood — ${eventType}`,
      `• ${ui.locationDisplayLabel}: ${locText}`,
      barText,
      date ? `• ${copy.dateLabel}: ${date}` : '',
      guests ? `• ${copy.guestsLabel}: ${guests}` : '',
      contactDisplay ? `• ${copy.nameLabel}: ${contactDisplay}` : '',
      phone ? `• ${copy.phoneLabel}: ${phone}` : '',
      email ? `• ${copy.emailLabel}: ${email}` : '',
      message.trim() ? `\n${message.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  };

  const mailtoUrl = `mailto:${SITE_CONFIG.email}?subject=${encodeURIComponent(
    `Pescobar — ${eventType}${locationType === 'offsite' ? ' (Catering & Bar Mobil)' : ''}${date ? ` (${date})` : ''}${contactDisplay ? ` — ${contactDisplay}` : ''}`
  )}&body=${encodeURIComponent(buildSummaryText())}`;

  const whatsappUrl = `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
    buildSummaryText()
  )}`;

  const goToStep = (nextStep: 1 | 2 | 3) => {
    setStep(nextStep);
    scrollToElementBelowNavbar(wizardCardRef.current);
  };

  const handleStep1Next = () => {
    if (eventTypeInvalid || guestsInvalid || offsiteLocationInvalid) {
      setShowStep1Errors(true);
      focusFirstInvalidField(step1ValidationFields());
      return;
    }
    setShowStep1Errors(false);
    goToStep(2);
  };

  const handleStep2Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (firstNameInvalid || lastNameInvalid || phoneInvalid || emailInvalid) {
      setShowStep2Errors(true);
      focusFirstInvalidField(step2ValidationFields());
      return;
    }
    setShowStep2Errors(false);
    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'private_event',
          event_type: eventType,
          location_type: locationType,
          offsite_location: locationType === 'offsite' ? offsiteLocation.trim() : null,
          with_mobile_bar: withMobileBar,
          event_date: date || null,
          guests_count: guests || null,
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          company: company.trim() || null,
          email: email.trim() || null,
          phone: phone.trim(),
          message: message.trim() || null,
          locale,
        }),
      });
      const json = (await res.json().catch(() => null)) as
        | { ok?: boolean; error?: string }
        | null;

      if (!res.ok || (json && json.ok === false)) {
        setSubmitError(
          json?.error ||
            (locale === 'ro'
              ? 'Solicitarea nu a putut fi trimisă. Încercați din nou sau folosiți WhatsApp.'
              : locale === 'nl'
              ? 'Uw aanvraag kon niet worden verzonden. Probeer het opnieuw.'
              : locale === 'en'
              ? 'Could not send inquiry. Please try again or reach us on WhatsApp.'
              : 'L’envoi a échoué. Veuillez réessayer ou nous joindre par téléphone.')
        );
        return;
      }

      setHasSubmitted(true);
      goToStep(3);
    } catch {
      setSubmitError(
        locale === 'ro'
          ? 'Eroare de conexiune. Încercați din nou.'
          : locale === 'nl'
          ? 'Verbindingsfout. Probeer het opnieuw.'
          : locale === 'en'
          ? 'Network error. Please try again.'
          : 'Erreur réseau. Veuillez réessayer.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTabClick = (targetStep: 1 | 2 | 3) => {
    if (targetStep === 1) {
      goToStep(1);
      return;
    }
    if (eventTypeInvalid || guestsInvalid || offsiteLocationInvalid) {
      setStep(1);
      setShowStep1Errors(true);
      setTimeout(
        () => focusFirstInvalidField(step1ValidationFields()),
        20
      );
      return;
    }
    setShowStep1Errors(false);
    if (targetStep === 2) {
      goToStep(2);
      return;
    }
    if (hasSubmitted) {
      goToStep(3);
      return;
    }
    setStep(2);
    if (firstNameInvalid || lastNameInvalid || phoneInvalid || emailInvalid) {
      setShowStep2Errors(true);
      setTimeout(() => focusFirstInvalidField(step2ValidationFields()), 20);
    }
  };

  return (
    <div
      ref={wizardCardRef}
      className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0C1524] p-4 shadow-2xl sm:p-7 lg:p-8"
    >
      <OctopusTentacleSide side="right" className="opacity-20" />

      {/* Compact Interactive Progress Header */}
      <div className="relative z-10 mb-5 space-y-2 border-b border-white/10 pb-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-xs font-bold">
            <span className="text-[#DFC286]">
              {ui.stepProgressLabel} {step}/3
            </span>
            <span className="text-white/30">•</span>
            <span className="text-white">{ui.stepLabels[step - 1]}</span>
          </h2>
          <span className="hidden rounded-lg border border-[#C8A96A]/30 bg-[#070D17] px-2.5 py-1 text-[11px] font-semibold tabular-nums text-[#DFC286] sm:inline-block">
            {SITE_CONFIG.vatNumber}
          </span>
        </div>

        <OctopusTentacleProgress step={step} totalSteps={3} />

        <div
          role="tablist"
          aria-label={ui.tablistAriaLabel}
          className="grid grid-cols-3 gap-1.5 rounded-xl border border-white/10 bg-[#070D17] p-1"
        >
          {ui.stepLabels.map((label, idx) => {
            const s = (idx + 1) as 1 | 2 | 3;
            const isActive = step === s;
            const isDone = step > s;
            return (
              <button
                key={label}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleTabClick(s)}
                className={`flex min-h-[36px] items-center justify-center rounded-lg px-2 py-1.5 text-center text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-[#C8A96A] text-[#070D17] shadow-sm'
                    : isDone
                    ? 'bg-white/5 text-[#DFC286] hover:bg-white/10'
                    : 'text-white/55 hover:bg-white/5 hover:text-white/85'
                }`}
              >
                <span className="sm:hidden">0{s}</span>
                <span className="hidden truncate sm:inline">{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* STEP 1: Format, Guests & Date */}
      {step === 1 && (
        <div className="relative z-10 space-y-6">
          {/* 1. Location / Format Selection: Restaurant vs Offsite */}
          <div>
            <label className="mb-2.5 block text-xs font-bold tracking-[0.12em] uppercase text-[#B8C7DC]">
              {copy.locationTypeLabel}
            </label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {/* Option 1: La Restaurant */}
              <button
                type="button"
                onClick={() => setLocationType('restaurant')}
                className={`group relative rounded-xl border p-4 text-left transition-all ${
                  locationType === 'restaurant'
                    ? 'border-[#C8A96A] bg-[#C8A96A]/15 shadow-md shadow-[#C8A96A]/5 ring-1 ring-[#C8A96A]'
                    : 'border-white/15 bg-[#070D17] hover:border-[#C8A96A]/50'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                        locationType === 'restaurant'
                          ? 'bg-[#C8A96A] text-[#070D17]'
                          : 'bg-white/5 text-[#DFC286] group-hover:bg-[#C8A96A]/20'
                      }`}
                    >
                      <Building2 className="h-4 w-4" />
                    </div>
                    <span
                      className={`text-sm font-bold ${
                        locationType === 'restaurant' ? 'text-white' : 'text-white/90'
                      }`}
                    >
                      {copy.locationRestaurantTitle}
                    </span>
                  </div>
                  {locationType === 'restaurant' && (
                    <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#C8A96A] text-[#070D17]">
                      <Check className="h-3 w-3 stroke-[3]" />
                    </div>
                  )}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#B8C7DC]">
                  {copy.locationRestaurantDesc}
                </p>
              </button>

              {/* Option 2: Catering & Ne deplasăm noi */}
              <button
                type="button"
                onClick={() => setLocationType('offsite')}
                className={`group relative rounded-xl border p-4 text-left transition-all ${
                  locationType === 'offsite'
                    ? 'border-[#C8A96A] bg-[#C8A96A]/15 shadow-md shadow-[#C8A96A]/5 ring-1 ring-[#C8A96A]'
                    : 'border-white/15 bg-[#070D17] hover:border-[#C8A96A]/50'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                        locationType === 'offsite'
                          ? 'bg-[#C8A96A] text-[#070D17]'
                          : 'bg-white/5 text-[#DFC286] group-hover:bg-[#C8A96A]/20'
                      }`}
                    >
                      <Truck className="h-4 w-4" />
                    </div>
                    <span
                      className={`text-sm font-bold ${
                        locationType === 'offsite' ? 'text-white' : 'text-white/90'
                      }`}
                    >
                      {copy.locationOffsiteTitle}
                    </span>
                  </div>
                  {locationType === 'offsite' && (
                    <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#C8A96A] text-[#070D17]">
                      <Check className="h-3 w-3 stroke-[3]" />
                    </div>
                  )}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#B8C7DC]">
                  {copy.locationOffsiteDesc}
                </p>
              </button>
            </div>

            {/* Address / City Input if Offsite selected */}
            {locationType === 'offsite' && (
              <div className="mt-3.5 rounded-xl border border-[#C8A96A]/35 bg-[#070D17] p-3.5 sm:p-4 animate-in fade-in slide-in-from-top-1 duration-200">
                <label
                  htmlFor="pe-offsite-location"
                  className={`mb-2 flex items-center gap-2 text-xs font-bold tracking-[0.12em] uppercase transition-colors ${getFieldLabelClass(
                    offsiteLocationMissing
                  )}`}
                >
                  <MapPin
                    className={`h-3.5 w-3.5 ${
                      offsiteLocationMissing ? 'text-rose-400' : 'text-[#C8A96A]'
                    }`}
                  />
                  <span>{copy.offsiteLocationLabel}</span>
                </label>
                <input
                  id="pe-offsite-location"
                  type="text"
                  aria-invalid={offsiteLocationMissing}
                  value={offsiteLocation}
                  onChange={(e) => setOffsiteLocation(e.target.value)}
                  placeholder={copy.offsiteLocationPlaceholder}
                  className={`h-11 w-full rounded-xl border px-3.5 text-sm text-white placeholder:text-[#B8C7DC]/40 transition-colors focus:outline-none ${getFieldBorderClass(
                    offsiteLocationMissing
                  )}`}
                />
                {offsiteLocationMissing && (
                  <p className="mt-1.5 text-xs font-medium text-rose-400">
                    {ui.offsiteLocationRequiredError}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* 2. Event Type Text Input */}
          <div>
            <label
              htmlFor="pe-event-type"
              className={`mb-2 flex items-center gap-2 text-xs font-bold tracking-[0.12em] uppercase transition-colors ${getFieldLabelClass(
                eventTypeMissing
              )}`}
            >
              <Sparkles
                className={`h-3.5 w-3.5 ${
                  eventTypeMissing ? 'text-rose-400' : 'text-[#C8A96A]'
                }`}
              />
              <span>{copy.eventTypeLabel}</span>
            </label>
            <input
              id="pe-event-type"
              type="text"
              required
              aria-invalid={eventTypeMissing}
              value={eventType}
              onChange={(e) => setEventType(e.target.value)}
              placeholder={ui.eventTypePlaceholder}
              className={`h-11 sm:h-12 w-full rounded-xl border px-3.5 text-sm text-white placeholder:text-[#B8C7DC]/40 transition-colors focus:outline-none ${getFieldBorderClass(
                eventTypeMissing
              )}`}
            />
            {eventTypeMissing && (
              <p className="mt-1.5 text-xs font-medium text-rose-400">
                {REQUIRED_FIELD_ERROR[locale]}
              </p>
            )}
          </div>

          {/* 3. Bar Mobil Pescobar (Mobile Oyster & Cocktail Bar) Interactive Option */}
          <div
            onClick={() => setWithMobileBar(!withMobileBar)}
            role="checkbox"
            aria-checked={withMobileBar}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                setWithMobileBar(!withMobileBar);
              }
            }}
            className={`group relative cursor-pointer select-none overflow-hidden rounded-2xl border p-3.5 sm:p-4 transition-all ${
              withMobileBar
                ? 'border-[#C8A96A] bg-gradient-to-r from-[#0C1524] via-[#16243B] to-[#0C1524] shadow-lg shadow-[#C8A96A]/10 ring-1 ring-[#C8A96A]'
                : 'border-white/15 bg-[#070D17] hover:border-[#C8A96A]/55'
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative h-14 w-14 sm:h-16 sm:w-16 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-[#0C1524]">
                  <Image
                    src="/images/cocktails-wine.jpg"
                    alt={copy.mobileBarTitle}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-[#070D17]/25" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#C8A96A]/20 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#DFC286]">
                      <Wine className="h-3 w-3" />
                      {copy.mobileBarBadge}
                    </span>
                    <h3 className="text-xs font-extrabold text-white sm:text-sm">
                      {copy.mobileBarTitle}
                    </h3>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#B8C7DC]">
                    {copy.mobileBarDesc}
                  </p>
                </div>
              </div>

              <div
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition-all ${
                  withMobileBar
                    ? 'border-[#C8A96A] bg-[#C8A96A] text-[#070D17]'
                    : 'border-white/25 bg-white/5 text-transparent'
                }`}
              >
                <Check className="h-3.5 w-3.5 stroke-[3]" />
              </div>
            </div>
          </div>

          {/* 4. Guest Count Dropdown + Preferred Date */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
            <div className="sm:col-span-7">
              <label
                htmlFor="pe-guests"
                className={`mb-2 flex items-center gap-2 text-xs font-bold tracking-[0.12em] uppercase transition-colors ${getFieldLabelClass(
                  guestsMissing
                )}`}
              >
                <Users
                  className={`h-3.5 w-3.5 ${
                    guestsMissing ? 'text-rose-400' : 'text-[#C8A96A]'
                  }`}
                />
                <span>{copy.guestsLabel}</span>
              </label>
              <div className="relative">
                <select
                  id="pe-guests"
                  aria-invalid={guestsMissing}
                  value={guests}
                  onChange={(e) => setGuests(e.target.value)}
                  className={`h-11 sm:h-12 w-full appearance-none rounded-xl border bg-[#070D17] pl-3.5 pr-10 text-sm font-medium text-white transition-colors focus:outline-none cursor-pointer ${getFieldBorderClass(
                    guestsMissing
                  )}`}
                >
                  {ui.guestOptions.map((opt) => (
                    <option key={opt} value={opt} className="bg-[#0C1524] text-white">
                      {opt}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C8A96A]" />
              </div>
              {guestsMissing && (
                <p className="mt-1.5 text-xs font-medium text-rose-400">
                  {REQUIRED_FIELD_ERROR[locale]}
                </p>
              )}
            </div>

            <div className="sm:col-span-5">
              <label
                htmlFor="pe-date"
                className="mb-2 flex items-center gap-2 text-xs font-bold tracking-[0.12em] uppercase text-[#B8C7DC]"
              >
                <Calendar className="h-3.5 w-3.5 text-[#C8A96A]" />
                <span>{copy.dateLabel}</span>
              </label>
              <ModernDatePicker
                id="pe-date"
                locale={locale}
                value={date}
                onChange={setDate}
                allowClear
              />
            </div>
          </div>

          <div className="pt-1">
            <button
              type="button"
              onClick={handleStep1Next}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#C8A96A] px-6 text-sm font-bold text-[#070D17] shadow-lg transition-all hover:bg-[#DFC286]"
            >
              <span>{ui.continueBtn}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: Contact & Event Brief */}
      {step === 2 && (
        <form
          onSubmit={handleStep2Submit}
          noValidate
          className="relative z-10 space-y-5"
        >
          {/* Recap pill */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#C8A96A]/35 bg-[#070D17] px-4 py-3">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold text-white">
              <span className="text-[#DFC286]">{eventType}</span>
              <span className="text-white/30">•</span>
              <span className="inline-flex items-center gap-1.5 text-[#DFC286]">
                {locationType === 'restaurant' ? (
                  <>
                    <Building2 className="h-3.5 w-3.5" />
                    <span>Rue Jourdan 18</span>
                  </>
                ) : (
                  <>
                    <Truck className="h-3.5 w-3.5" />
                    <span>{offsiteLocation ? offsiteLocation : 'Catering'}</span>
                  </>
                )}
              </span>
              {withMobileBar && (
                <>
                  <span className="text-white/30">•</span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-[#C8A96A]/20 px-2 py-0.5 text-[11px] font-bold text-[#DFC286]">
                    <Wine className="h-3 w-3" />
                    <span>Bar Mobil</span>
                  </span>
                </>
              )}
              <span className="text-white/30">•</span>
              <span className="tabular-nums">{guests || '12'} pers.</span>
              {date && (
                <>
                  <span className="text-white/30">•</span>
                  <span className="tabular-nums text-[#B8C7DC]">{date}</span>
                </>
              )}
            </div>
            <button
              type="button"
              onClick={() => goToStep(1)}
              className="rounded-lg border border-white/15 bg-[#0C1524] px-3 py-1 text-xs font-bold text-[#DFC286] hover:border-[#C8A96A]"
            >
              {ui.editBtn}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="pe-first-name"
                className={`mb-1.5 block text-xs font-bold tracking-[0.12em] uppercase transition-colors ${getFieldLabelClass(
                  firstNameMissing
                )}`}
              >
                {ui.firstNameLabel}
              </label>
              <input
                id="pe-first-name"
                type="text"
                required
                aria-invalid={firstNameMissing}
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder={ui.firstNamePlaceholder}
                className={`min-h-[48px] w-full rounded-xl border px-3.5 py-2.5 text-sm text-white placeholder:text-[#B8C7DC]/40 transition-colors focus:outline-none ${getFieldBorderClass(
                  firstNameMissing
                )}`}
              />
              {firstNameMissing && (
                <p className="mt-1.5 text-xs font-medium text-rose-400">
                  {REQUIRED_FIELD_ERROR[locale]}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="pe-last-name"
                className={`mb-1.5 block text-xs font-bold tracking-[0.12em] uppercase transition-colors ${getFieldLabelClass(
                  lastNameMissing
                )}`}
              >
                {ui.lastNameLabel}
              </label>
              <input
                id="pe-last-name"
                type="text"
                required
                aria-invalid={lastNameMissing}
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder={ui.lastNamePlaceholder}
                className={`min-h-[48px] w-full rounded-xl border px-3.5 py-2.5 text-sm text-white placeholder:text-[#B8C7DC]/40 transition-colors focus:outline-none ${getFieldBorderClass(
                  lastNameMissing
                )}`}
              />
              {lastNameMissing && (
                <p className="mt-1.5 text-xs font-medium text-rose-400">
                  {REQUIRED_FIELD_ERROR[locale]}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="pe-company"
                className="mb-1.5 block text-xs font-bold tracking-[0.12em] uppercase text-[#B8C7DC]"
              >
                {ui.companyOptionalLabel}
              </label>
              <input
                id="pe-company"
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder={ui.companyPlaceholder}
                className="min-h-[48px] w-full rounded-xl border border-white/15 bg-[#070D17] px-3.5 py-2.5 text-sm text-white placeholder:text-[#B8C7DC]/40 transition-colors focus:border-[#C8A96A] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="pe-phone"
                className={`mb-1.5 block text-xs font-bold tracking-[0.12em] uppercase transition-colors ${getFieldLabelClass(
                  phoneMissing
                )}`}
              >
                {copy.phoneLabel}
              </label>
              <input
                id="pe-phone"
                type="tel"
                required
                aria-invalid={phoneMissing}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+32 4..."
                className={`min-h-[48px] w-full rounded-xl border px-3.5 py-2.5 text-sm tabular-nums text-white placeholder:text-[#B8C7DC]/40 transition-colors focus:outline-none ${getFieldBorderClass(
                  phoneMissing
                )}`}
              />
              {phoneMissing && (
                <p className="mt-1.5 text-xs font-medium text-rose-400">
                  {REQUIRED_FIELD_ERROR[locale]}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="pe-email"
                className={`mb-1.5 block text-xs font-bold tracking-[0.12em] uppercase transition-colors ${getFieldLabelClass(
                  emailHasError
                )}`}
              >
                {copy.emailLabel}
              </label>
              <input
                id="pe-email"
                type="email"
                aria-invalid={emailHasError}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={ui.emailPlaceholder}
                className={`min-h-[48px] w-full rounded-xl border px-3.5 py-2.5 text-sm text-white placeholder:text-[#B8C7DC]/40 transition-colors focus:outline-none ${getFieldBorderClass(
                  emailHasError
                )}`}
              />
              {emailHasError && (
                <p className="mt-1.5 text-xs font-medium text-rose-400">
                  {INVALID_EMAIL_ERROR[locale]}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="pe-message"
              className="mb-1.5 flex items-center gap-2 text-xs font-bold tracking-[0.12em] uppercase text-[#B8C7DC]"
            >
              <PenLine className="h-3.5 w-3.5 text-[#C8A96A]" />
              <span>{copy.messageLabel}</span>
            </label>
            <textarea
              id="pe-message"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={copy.messagePlaceholder}
              className="w-full rounded-xl border border-white/10 bg-[#070D17] p-3.5 text-sm leading-relaxed text-white placeholder:text-[#B8C7DC]/40 transition-colors focus:border-[#C8A96A] focus:outline-none"
            />
          </div>

          {submitError && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-950/50 px-4 py-3 text-xs font-medium text-rose-200">
              {submitError}
            </div>
          )}

          <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => goToStep(1)}
              className="inline-flex h-12 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[#070D17] px-6 text-xs font-bold uppercase tracking-wider text-white hover:border-[#C8A96A] disabled:opacity-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{ui.backBtn}</span>
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-12 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#C8A96A] px-6 text-sm font-bold text-[#070D17] shadow-lg transition-all hover:bg-[#DFC286] disabled:opacity-70 sm:w-auto sm:flex-1"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <span>{ui.reviewBtn}</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* STEP 3: Luxury Confirmation Pass (No extra confirmation needed) */}
      {step === 3 && (
        <div className="relative z-10 space-y-6">
          <div className="relative overflow-hidden rounded-3xl border border-[#C8A96A]/35 bg-gradient-to-b from-[#0E1A2C] via-[#09111E] to-[#050912] p-5 sm:p-8 md:p-10 shadow-2xl">
            <OctopusCornerTentacles position="bottom-right" className="opacity-20 pointer-events-none" />

            {/* Confirmed Header with Glowing Badge */}
            <div className="relative z-10 flex flex-col items-center text-center pb-6 sm:pb-8 border-b border-white/10">
              <div className="relative flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-500/20 via-[#C8A96A]/20 to-transparent border border-emerald-400/40 text-emerald-400 shadow-[0_0_35px_rgba(16,185,129,0.25)]">
                <CheckCircle2 className="h-8 w-8 sm:h-10 sm:w-10 text-emerald-400 animate-in zoom-in-50 duration-300" />
                <span className="absolute -top-1 -right-1 flex h-4 w-4">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500"></span>
                </span>
              </div>

              <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-1 text-[11px] font-bold tracking-[0.2em] uppercase text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                <span>{ui.summaryKicker}</span>
              </div>

              <h3 className="mt-2 text-2xl font-black text-white sm:text-3xl tracking-tight">
                {ui.summaryTitle}
              </h3>
              <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#B8C7DC] max-w-xl">
                {ui.summarySubtitle}
              </p>
            </div>

            {/* Event Summary Grid */}
            <div className="relative z-10 mt-5 grid grid-cols-1 gap-4 rounded-xl border border-white/10 bg-[#0C1524] p-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <span className="text-[#B8C7DC]">{copy.eventTypeLabel}</span>
                <p className="mt-1 text-sm font-extrabold text-[#DFC286]">{eventType}</p>
              </div>
              <div>
                <span className="text-[#B8C7DC]">{ui.locationDisplayLabel}</span>
                <p className="mt-1 text-sm font-bold text-white">
                  {locationType === 'restaurant'
                    ? ui.restaurantLocationName
                    : `${ui.offsiteLocationPrefix}${offsiteLocation || '—'}`}
                </p>
                {withMobileBar && (
                  <p className="mt-1 inline-flex items-center gap-1 rounded-md bg-[#C8A96A]/15 px-2 py-0.5 text-[11px] font-bold text-[#DFC286]">
                    <Wine className="h-3 w-3" />
                    {ui.mobileBarSummaryLabel}
                  </p>
                )}
              </div>
              <div>
                <span className="text-[#B8C7DC]">{copy.guestsLabel}</span>
                <p className="mt-1 text-sm font-bold tabular-nums text-white">
                  {guests} {date ? `• ${date}` : ''}
                </p>
              </div>
              <div>
                <span className="text-[#B8C7DC]">{ui.nameDisplayLabel}</span>
                <p className="mt-1 text-sm font-bold text-white">
                  {contactDisplay || '—'}
                </p>
                {phone && <p className="text-xs text-[#DFC286] tabular-nums mt-0.5">{phone}</p>}
              </div>
            </div>

            {message.trim() && (
              <div className="relative z-10 mt-3.5 rounded-xl border border-white/10 bg-[#070D17]/70 p-3.5 text-xs">
                <span className="font-bold uppercase tracking-wider text-[10px] text-[#C8A96A]">
                  {ui.notesDisplayLabel}
                </span>
                <p className="mt-1 whitespace-pre-line text-xs italic text-white/90">
                  “{message.trim()}”
                </p>
              </div>
            )}

            {/* Discreet Urgent Support Row */}
            <div className="relative z-10 mt-5 flex flex-wrap items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#0C1524]/40 px-4 py-2.5 text-xs text-[#8E9EB5]">
              <span>{ui.helpLabel}</span>
              <div className="flex items-center gap-2">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-emerald-400 hover:text-emerald-300 underline underline-offset-2 flex items-center gap-1"
                >
                  <MessageSquare className="h-3 w-3" />
                  <span>{ui.helpWhatsApp}</span>
                </a>
                <span>•</span>
                <a
                  href={`tel:${SITE_CONFIG.phoneRaw}`}
                  className="font-bold text-[#DFC286] hover:text-white underline underline-offset-2 flex items-center gap-1"
                >
                  <Phone className="h-3 w-3" />
                  <span>{ui.helpCall}</span>
                </a>
              </div>
            </div>

            {/* Luxury Pre-Event Discovery Cards: Menu & Google Maps */}
            <div className="relative z-10 mt-7 border-t border-white/10 pt-6">
              <div className="mb-4 flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#C8A96A]">
                  {ui.nextKicker}
                </span>
                <span className="text-xs font-medium text-[#B8C7DC]">
                  — {ui.nextTitle}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* CTA 1: Appetizing Seafood Showcase & Menu */}
                <Link
                  href={`/${locale}/menu`}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#C8A96A]/40 bg-[#0C1524] transition-all duration-300 hover:border-[#C8A96A] hover:shadow-2xl hover:shadow-[#C8A96A]/10 active:scale-[0.995]"
                >
                  <div className="relative h-44 sm:h-48 w-full overflow-hidden bg-[#070D17]">
                    <Image
                      src="/images/catalog/topul-de-pe-lume-platter-2-person.jpg"
                      alt="Pescobar Seafood Signature Platter"
                      fill
                      sizes="(max-width: 640px) 100vw, 50vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0C1524] via-[#0C1524]/35 to-transparent" />
                    <div className="absolute inset-0 bg-black/10 transition-colors duration-300 group-hover:bg-transparent" />

                    <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5 rounded-full border border-[#DFC286]/40 bg-[#070D17]/85 px-3 py-1 backdrop-blur-md shadow-lg">
                      <Sparkles className="h-3 w-3 text-[#DFC286]" />
                      <span className="text-[10px] font-black tracking-widest uppercase text-[#DFC286]">
                        {ui.menuBadge}
                      </span>
                    </div>

                    <div className="absolute top-3 right-3 z-10 flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-[#070D17]/80 text-white/90 backdrop-blur-md transition-all duration-300 group-hover:border-[#C8A96A] group-hover:bg-[#C8A96A] group-hover:text-[#070D17]">
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#C8A96A]/15 text-[#DFC286] ring-1 ring-[#C8A96A]/30">
                          <UtensilsCrossed className="h-3.5 w-3.5" />
                        </span>
                        <h4 className="text-sm sm:text-base font-extrabold text-white group-hover:text-[#DFC286] transition-colors">
                          {ui.menuTitle}
                        </h4>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[#B8C7DC]">
                        {ui.menuDesc}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-white/10">
                      <span className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#C8A96A]/50 bg-gradient-to-r from-[#C8A96A]/20 via-[#DFC286]/25 to-[#C8A96A]/20 px-4 py-2.5 text-xs font-black tracking-wide uppercase text-[#DFC286] shadow-sm transition-all duration-300 group-hover:border-[#C8A96A] group-hover:bg-gradient-to-r group-hover:from-[#C8A96A] group-hover:to-[#DFC286] group-hover:text-[#070D17]">
                        <span>{ui.menuBtn}</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                      </span>
                    </div>
                  </div>
                </Link>

                {/* CTA 2: Restaurant Location & Google Maps */}
                <div className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-white/15 bg-[#0C1524] transition-all duration-300 hover:border-white/30 hover:shadow-2xl active:scale-[0.995]">
                  <div className="relative h-44 sm:h-48 w-full overflow-hidden bg-[#070D17]">
                    <Image
                      src="/images/pescobar-storefront-bruxelles.jpg"
                      alt="Pescobar Seafood Restaurant Bruxelles"
                      fill
                      sizes="(max-width: 640px) 100vw, 50vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0C1524] via-[#0C1524]/40 to-transparent" />
                    <div className="absolute inset-0 bg-black/10 transition-colors duration-300 group-hover:bg-transparent" />

                    <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5 rounded-full border border-white/20 bg-[#070D17]/85 px-3 py-1 backdrop-blur-md shadow-lg">
                      <MapPin className="h-3 w-3 text-[#DFC286]" />
                      <span className="text-[10px] font-black tracking-widest uppercase text-white/90">
                        {ui.addressBadge}
                      </span>
                    </div>

                    <a
                      href={SITE_CONFIG.address.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="absolute top-3 right-3 z-10 flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-[#070D17]/85 text-white/90 backdrop-blur-md transition-all duration-300 hover:border-[#C8A96A] hover:bg-[#C8A96A] hover:text-[#070D17]"
                      aria-label={ui.mapsBtn}
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>

                    <div className="absolute bottom-2.5 left-3 z-10">
                      <span className="text-[11px] font-medium text-white/80 drop-shadow-md">
                        Rue Jourdan 18 • Louise
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#C8A96A]/15 text-[#DFC286] ring-1 ring-[#C8A96A]/30">
                          <MapPin className="h-3.5 w-3.5" />
                        </span>
                        <h4 className="text-sm sm:text-base font-extrabold text-white">
                          {ui.addressTitle}
                        </h4>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[#B8C7DC]">
                        {ui.addressDesc}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-white/10 grid grid-cols-2 gap-2">
                      <Link
                        href={`/${locale}/contact`}
                        className="flex items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/5 px-3 py-2.5 text-center text-xs font-bold text-white transition-all duration-200 hover:border-[#C8A96A] hover:bg-[#101C30] hover:text-[#DFC286]"
                      >
                        <span>{ui.addressBtn}</span>
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                      <a
                        href={SITE_CONFIG.address.googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-1.5 rounded-xl border border-[#C8A96A]/40 bg-[#C8A96A]/10 px-3 py-2.5 text-center text-xs font-bold text-[#DFC286] transition-all duration-200 hover:border-[#C8A96A] hover:bg-[#C8A96A]/25 hover:text-white"
                      >
                        <span>{ui.mapsBtn}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative z-10 mt-6 flex justify-center border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={() => {
                  setEventType('');
                  setOffsiteLocation('');
                  setWithMobileBar(false);
                  setGuests(ui.guestOptions[1] || '15–25');
                  setDate('');
                  setFirstName('');
                  setLastName('');
                  setCompany('');
                  setPhone('');
                  setEmail('');
                  setMessage('');
                  setHasSubmitted(false);
                  setSubmitError(null);
                  goToStep(1);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8E9EB5] transition-colors hover:text-[#DFC286]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>{ui.newInquiryBtn}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

