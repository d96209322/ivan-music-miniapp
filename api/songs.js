
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const botApiUrl = process.env.BOT_API_URL;
const botApiSecret = process.env.BOT_API_SECRET;

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const auth = req.headers.authorization || '';

    if (!auth.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    const token = auth.slice(7);
    const { data: { user }, error } =
      await supabase.auth.getUser(token);

    if (error || !user) {
      return res.status(401).json({ error: 'Invalid session' });
    }

    if (!botApiUrl || !botApiSecret) {
      return res.status(500).json({ error: 'Bot API is not configured' });
    }

    const response = await fetch(
      `${botApiUrl.replace(/\/$/, '')}/v1/songs`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${botApiSecret}`,
          'X-Auth-User-Id': user.id
        }
      }
    );

    const result = await response.json();

    return res.status(response.status).json(result);
  } catch (error) {
    console.error('Songs API error:', error);
    return res.status(500).json({ error: 'Songs service unavailable' });
  }
}
