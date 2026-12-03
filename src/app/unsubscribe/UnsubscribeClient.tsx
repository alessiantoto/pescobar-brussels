'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Loader2, MailX, ShieldAlert } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';

interface Props {
  email: string;
  token: string;
  isValidToken: boolean;
  alreadyUnsubscribed: boolean;
  lang: string;
}

const COPY = {
  fr: {
    kicker: 'GESTION DES PRÉFÉRENCES E-MAIL',
    title: 'Se désabonner des offres promotionnelles',
    invalidTitle: 'Lien de désabonnement invalide',
    invalidBody:
      'Ce lien semble expiré ou incomplet. Pour vous désabonner immédiatement, écrivez-nous simplement à pescobarseafoodbrussels@gmail.com.',
    confirmPrompt:
      'En confirmant ci-dessous, votre adresse e-mail sera définitivement retirée de nos campagnes promotionnelles et newsletters, même si vous effectuez une nouvelle réservation à l’avenir.',
    noteTransactional:
      'Vous continuerez bien entendu à recevoir les e-mails strictement liés à vos réservations de table.',
    confirmBtn: 'Confirmer le désabonnement',
    loadingBtn: 'Traitement...',
    doneTitle: 'Vous êtes bien désabonné(e)',
    doneBody:
      'Votre adresse e-mail a été supprimée de notre liste de diffusion marketing. Vous ne recevrez plus nos e-mails promotionnels.',
    backHome: 'Retourner sur le site',
  },
  nl: {
    kicker: 'E-MAILVOORKEUREN BEHEREN',
    title: 'Uitschrijven voor promotionele e-mails',
    invalidTitle: 'Ongeldige uitschrijflink',
    invalidBody:
      'Deze link lijkt ongeldig of onvolledig. U kunt ons ook rechtstreeks mailen op pescobarseafoodbrussels@gmail.com om uitgeschreven te worden.',
    confirmPrompt:
      'Door hieronder te bevestigen wordt uw e-mailadres permanent verwijderd uit onze marketinglijst, ook wanneer u in de toekomst opnieuw een tafel reserveert.',
    noteTransactional:
      'Bevestigingsmails voor uw concrete tafelreservaties blijft u uiteraard wel ontvangen.',
    confirmBtn: 'Uitschrijven bevestigen',
    loadingBtn: 'Bezig met verwerken...',
    doneTitle: 'U bent succesvol uitgeschreven',
    doneBody:
      'Uw e-mailadres is definitief verwijderd uit onze promotionele verzendlijst.',
    backHome: 'Terug naar de website',
  },
  en: {
    kicker: 'EMAIL PREFERENCES',
    title: 'Unsubscribe from Promotional Offers',
    invalidTitle: 'Invalid Unsubscribe Link',
    invalidBody:
      'This link appears incomplete or expired. You can email us directly at pescobarseafoodbrussels@gmail.com to be removed immediately.',
    confirmPrompt:
      'By confirming below, your email address will be permanently removed from our marketing list, even if you make a new reservation in the future.',
    noteTransactional:
      'Essential messages regarding your actual table bookings will remain unaffected.',
    confirmBtn: 'Confirm Unsubscribe',
    loadingBtn: 'Processing...',
    doneTitle: 'You have been unsubscribed',
    doneBody:
      'Your email address has been permanently removed from our promotional mailing list.',
    backHome: 'Back to website',
  },
  ro: {
    kicker: 'PREFERINȚE COMUNICĂRI EMAIL',
    title: 'Dezabonare de la oferte și campanii promoționale',
    invalidTitle: 'Link de dezabonare invalid',
    invalidBody:
      'Acest link este incomplet sau invalid. Ne poți scrie direct la pescobarseafoodbrussels@gmail.com pentru ștergere imediată.',
    confirmPrompt:
      'Prin confirmarea de mai jos, adresa dumneavoastră de email va fi ștearsă definitiv din lista noastră de marketing, chiar și dacă faceți o nouă rezervare pe viitor.',
    noteTransactional:
      'Veți continua să primiți exclusiv emailurile legate de rezervările concrete ale meselor.',
    confirmBtn: 'Confirmă dezabonarea',
    loadingBtn: 'Se procesează...',
    doneTitle: 'V-ați dezabonat cu succes',
    doneBody:
      'Adresa dumneavoastră de email a fost ștearsă permanent din lista de emailuri promoționale.',
    backHome: 'Înapoi la site',
  },
} as const;

export default function UnsubscribeClient({
  email,
  token,
  isValidToken,
  alreadyUnsubscribed,
  lang,
}: Props) {
  const safeLang = (lang in COPY ? lang : 'fr') as keyof typeof COPY;
  const t = COPY[safeLang];

  const [done, setDone] = useState(alreadyUnsubscribed);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleConfirm = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/unsubscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-unsubscribe-ui': '1',
        },
        body: JSON.stringify({ email, token }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || 'Error');
        setLoading(false);
        return;
      }
      setDone(true);
    } catch {
      setErrorMsg('Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh bg-[#070D17] text-white flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg rounded-3xl border border-[#C8A96A]/35 bg-[#0C1524] p-6 sm:p-9 shadow-2xl space-y-6">
        <div className="text-center border-b border-white/10 pb-5">
          <span className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#C8A96A]">
            {t.kicker}
          </span>
          <h1 className="mt-2 text-2xl font-extrabold text-white tracking-tight">
            Pescobar Seafood Bruxelles
          </h1>
          <p className="mt-1 text-xs text-[#8E9EB5]">
            {SITE_CONFIG.address.streetAddress}, {SITE_CONFIG.address.postalCode} {SITE_CONFIG.address.addressLocality}
          </p>
        </div>

        {!isValidToken ? (
          <div className="text-center space-y-4">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-400/30 flex items-center justify-center text-rose-400">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <h2 className="text-lg font-bold text-white">{t.invalidTitle}</h2>
            <p className="text-sm text-[#B8C7DC] leading-relaxed">{t.invalidBody}</p>
          </div>
        ) : done ? (
          <div className="text-center space-y-4">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-400/35 flex items-center justify-center text-emerald-400">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-extrabold text-white">{t.doneTitle}</h2>
            <div className="inline-block rounded-xl bg-[#070D17] border border-white/10 px-4 py-2 text-xs font-mono text-[#DFC286]">
              {email}
            </div>
            <p className="text-sm text-[#B8C7DC] leading-relaxed">{t.doneBody}</p>
            <p className="text-xs text-[#8E9EB5]">{t.noteTransactional}</p>
          </div>
        ) : (
          <div className="space-y-5 text-center">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-[#C8A96A]/15 border border-[#C8A96A]/35 flex items-center justify-center text-[#DFC286]">
              <MailX className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">{t.title}</h2>
              <div className="mt-2 inline-block rounded-xl bg-[#070D17] border border-white/10 px-4 py-1.5 text-xs font-mono text-[#DFC286]">
                {email}
              </div>
            </div>
            <p className="text-sm text-[#C8D4E6] leading-relaxed">
              {t.confirmPrompt}
            </p>
            <p className="text-xs text-[#8E9EB5]">{t.noteTransactional}</p>

            {errorMsg && (
              <div className="rounded-xl border border-rose-400/30 bg-rose-950/50 px-4 py-2.5 text-xs text-rose-200">
                {errorMsg}
              </div>
            )}

            <button
              type="button"
              onClick={handleConfirm}
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#C8A96A] to-[#DFC286] px-6 py-3.5 text-sm font-black text-[#070D17] shadow-lg transition hover:brightness-105 disabled:opacity-60"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{loading ? t.loadingBtn : t.confirmBtn}</span>
            </button>
          </div>
        )}

        <div className="pt-4 border-t border-white/10 text-center">
          <Link
            href={`/${safeLang}`}
            className="text-xs font-bold text-[#DFC286] hover:text-white transition"
          >
            ← {t.backHome}
          </Link>
        </div>
      </div>
    </div>
  );
}
