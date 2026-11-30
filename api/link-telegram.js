import { authenticateSupabase, callBotBridge } from '../lib/bot-bridge.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'METHOD_NOT_ALLOWED' });
  try {
    const user = await authenticateSupabase(req);
    const initData = typeof req.body?.initData === 'string' ? req.body.initData : '';
    if (!initData) return res.status(400).json({ ok: false, error: 'Открой сайт внутри Telegram Mini App.' });
    const data = await callBotBridge('/v1/account/link-telegram', { auth_user_id: user.id, init_data: initData });
    return res.status(200).json(data);
  } catch (error) {
    return res.status(error.status || 500).json({ ok: false, error: error.message || 'INTERNAL_ERROR' });
  }
}
