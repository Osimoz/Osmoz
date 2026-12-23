const FUNCTION_URL = '/.netlify/functions/booking-request';
const DIRECT_WEBHOOK_URL = import.meta.env.VITE_MAKE_BOOKING_WEBHOOK_URL as string | undefined;

export type BookingWebhookPayload = {
  source: 'site_reservation';
  submitted_at: string;
  lang: string;
  page_url: string;
  first_name: string; last_name: string; email: string; phone: string; company: string;
  space_id: string; space_label: string;
  date: string;
  time_slot_id: string; time_slot_label: string; time_slot_hours: string;
  guests: string;
  services: string[];
  comments: string;
  newsletter_opt_in: boolean;
};

/** 'ok' : reçu. 'failed' : pas reçu, c'est sûr. 'unknown' : délai dépassé, peut-être reçu. */
type Outcome = 'ok' | 'failed' | 'unknown';

async function post(url: string, payload: BookingWebhookPayload, timeoutMs: number): Promise<Outcome> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
      keepalive: true,
    });
    if (res.ok) return 'ok';
    // 504 = notre fonction a attendu Make trop longtemps : Make l'a peut-être reçue.
    return res.status === 504 ? 'unknown' : 'failed';
  } catch (err) {
    console.warn('[bookingWebhook] échec', url === FUNCTION_URL ? 'fonction' : 'direct', err);
    return controller.signal.aborted ? 'unknown' : 'failed';
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Transmet la demande de réservation à Make. Ne lève jamais.
 * 1. Par la fonction Netlify du site (le serveur appelle Make).
 * 2. Seulement si la fonction a échoué de façon certaine : appel direct du
 *    navigateur à Make. Si l'issue est incertaine (délai dépassé), on ne
 *    renvoie pas, pour ne jamais traiter deux fois la même demande.
 * Retourne true si la demande est arrivée.
 */
export async function sendBookingRequest(payload: BookingWebhookPayload): Promise<boolean> {
  const viaFunction = await post(FUNCTION_URL, payload, 12000);
  if (viaFunction === 'ok') return true;
  if (viaFunction === 'unknown' || !DIRECT_WEBHOOK_URL) return false;
  return (await post(DIRECT_WEBHOOK_URL, payload, 5000)) === 'ok';
}
