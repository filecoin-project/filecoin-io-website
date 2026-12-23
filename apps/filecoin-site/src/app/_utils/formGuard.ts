import { checkBotId } from 'botid/server'

/**
 * Bot screening shared by the form routes (/api/contact, /api/partner, /api/provider), run before
 * a submission is validated and saved.
 *
 * - Vercel BotID: instrumentation-client.ts attaches an invisible browser challenge to POSTs to
 *   FORM_ENDPOINTS (src/app/_constants/formEndpoints.ts), and checkBotId() reads its verdict. It
 *   only runs on a Vercel deployment; `next dev` and `next start` (CI) skip it. If BotID itself
 *   fails, the submission is refused with a 503, so the form asks the visitor to try again: a
 *   check that errors can't be used to slip past it. Setting BOTID_FAIL_OPEN=1 in the Vercel
 *   project lets submissions through instead, as a stopgap while BotID is being fixed.
 * - Honeypot: the forms send their hidden "website" field. People never fill it in, so a value
 *   means a bot; it gets the usual success answer and nothing is saved.
 *
 * Rate limiting is not here: it is a Vercel Firewall rule on these paths (see the README).
 */

/** A response to send instead of saving the submission, or null when it may go on. */
export async function screenSubmission(
  body: unknown,
): Promise<Response | null> {
  const verdict = await botVerdict()
  if (verdict === 'bot') {
    return Response.json(
      { ok: false, error: 'The submission could not be verified.' },
      { status: 403 },
    )
  }
  if (verdict === 'unchecked') {
    return Response.json(
      {
        ok: false,
        error: 'The submission could not be checked. Please try again.',
      },
      { status: 503 },
    )
  }
  if (filledHoneypot(body)) {
    return Response.json({ ok: true, saved: false })
  }
  return null
}

/** 'unchecked' means BotID itself failed, so nothing is known about the sender. */
async function botVerdict(): Promise<'human' | 'bot' | 'unchecked'> {
  if (!process.env.VERCEL) return 'human'
  try {
    const verification = await checkBotId()
    return verification.isBot ? 'bot' : 'human'
  } catch (error) {
    if (process.env.BOTID_FAIL_OPEN === '1') {
      console.error(
        'BotID check failed; let through (BOTID_FAIL_OPEN=1):',
        error,
      )
      return 'human'
    }
    console.error('BotID check failed; the submission was refused:', error)
    return 'unchecked'
  }
}

function filledHoneypot(body: unknown): boolean {
  if (typeof body !== 'object' || body === null) return false
  const website = (body as Record<string, unknown>).website
  return typeof website === 'string' && website.trim() !== ''
}
