
import { createClient } from '@supabase/supabase-js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const auth = req.headers.authorization || '';

    if (!auth.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_ANON_KEY
    );

    const { data: { user }, error } =
      await supabase.auth.getUser(auth.slice(7));

    if (error || !user) {
      return res.status(401).json({ error: 'Invalid session' });
    }

    const songId = req.query.id;

    if (!songId || !/^\d+$/.test(String(songId))) {
      return res.status(400).json({ error: 'Invalid song ID' });
    }

    const botUrl = process.env.BOT_API_URL;
    const secret = process.env.BOT_API_SECRET;

    const response = await fetch(
      `${botUrl.replace(/\/$/, '')}/v1/songs/audio?id=${encodeURIComponent(songId)}&auth_user_id=${encodeURIComponent(user.id)}`,
      {
        headers: {
          Authorization: `Bearer ${secret}`
        }
      }
    );

    if (!response.ok) {
      return res.status(response.status).json({
        error: 'Audio unavailable'
      });
    }

    res.setHeader(
      'Content-Type',
      response.headers.get('content-type') || 'audio/mpeg'
    );

    res.setHeader('Cache-Control', 'private, no-store');

    const audio = Buffer.from(await response.arrayBuffer());

    return res.status(200).send(audio);
  } catch (error) {
    console.error('Song audio error:', error);
    return res.status(500).json({ error: 'Audio service unavailable' });
  }
}
