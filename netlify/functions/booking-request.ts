// Reçoit une demande de réservation du site et la transmet au webhook Make
// depuis le serveur. Le navigateur du client n'a donc plus besoin de joindre
// make.com (souvent bloqué par les réseaux d'entreprise).

const ATTEMPTS = 2;
const ATTEMPT_TIMEOUT_MS = 4000;

const json = (statusCode: number, body: Record<string, unknown>) => ({
  statusCode,
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify(body),
});

/** Chaîne nettoyée et plafonnée ; tout ce qui n'est pas une chaîne devient ''. */
const str = (value: unknown, max: number): string =>
  typeof value === 'string' ? value.trim().slice(0, max) : '';

type Outcome = 'ok' | 'failed' | 'timeout';

async function postToMake(url: string, payload: unknown): Promise<Outcome> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ATTEMPT_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    if (res.ok) return 'ok';
    console.error(`[Booking] Make a répondu ${res.status}`);
    return 'failed';
  } catch (err) {
    if (controller.signal.aborted) {
      console.error(`[Booking] Make n'a pas répondu en ${ATTEMPT_TIMEOUT_MS} ms`);
      return 'timeout';
    }
    console.error('[Booking] Make injoignable :', err instanceof Error ? err.message : err);
    return 'failed';
  } finally {
    clearTimeout(timer);
  }
}

export const handler = async (event: { httpMethod: string; body: string | null }) => {
  if (event.httpMethod !== 'POST') {
    return json(405, { error: 'Méthode non autorisée' });
  }

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(event.body || '{}');
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('not an object');
    body = parsed as Record<string, unknown>;
  } catch {
    return json(400, { error: 'Requête invalide' });
  }

  const email = str(body.email, 254);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json(400, { error: 'Adresse e-mail invalide' });
  }

  const webhookUrl = process.env.MAKE_BOOKING_WEBHOOK_URL || process.env.VITE_MAKE_BOOKING_WEBHOOK_URL;
  if (!webhookUrl) {
    console.error(
      '[Booking] Webhook Make non configuré : définir MAKE_BOOKING_WEBHOOK_URL (ou VITE_MAKE_BOOKING_WEBHOOK_URL avec le scope « Functions ») dans Netlify.',
    );
    return json(500, { error: 'Erreur de configuration serveur', code: 'not_configured' });
  }

  // Liste blanche : on reconstruit la charge utile champ par champ, au format
  // exact attendu par le scénario Make. Ne pas renommer ni réordonner sans
  // adapter le scénario.
  const payload = {
    source: 'site_reservation',
    submitted_at: new Date().toISOString(),
    lang: str(body.lang, 10),
    page_url: str(body.page_url, 500),
    first_name: str(body.first_name, 100),
    last_name: str(body.last_name, 100),
    email,
    phone: str(body.phone, 40),
    company: str(body.company, 200),
    space_id: str(body.space_id, 100),
    space_label: str(body.space_label, 200),
    date: str(body.date, 40),
    time_slot_id: str(body.time_slot_id, 100),
    time_slot_label: str(body.time_slot_label, 200),
    time_slot_hours: str(body.time_slot_hours, 100),
    guests: str(body.guests, 20),
    services: Array.isArray(body.services)
      ? body.services.map(s => str(s, 200)).filter(Boolean).slice(0, 30)
      : [],
    comments: str(body.comments, 5000),
    newsletter_opt_in: body.newsletter_opt_in === true,
  };

  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    const outcome = await postToMake(webhookUrl, payload);
    if (outcome === 'ok') return json(200, { success: true });
    console.error(`[Booking] Tentative ${attempt}/${ATTEMPTS} échouée (${outcome}) pour ${email}`);
    // Délai dépassé : Make a peut-être reçu la demande. On ne renvoie pas, pour
    // ne jamais créer deux deals ; le relais par e-mail côté Make rattrapera.
    if (outcome === 'timeout') {
      return json(504, { error: 'Service de réservation trop lent à répondre', code: 'make_timeout' });
    }
  }

  return json(502, { error: 'Service de réservation injoignable', code: 'make_unreachable' });
};
