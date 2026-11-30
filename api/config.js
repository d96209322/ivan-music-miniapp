
export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'GET') {
    return res.status(405).json({
      ok: false,
      error: 'METHOD_NOT_ALLOWED'
    });
  }

  const supabaseUrl = process.env.SUPABASE_URL || '';
  const supabaseKey =
    process.env.SUPABASE_ANON_KEY ||
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    '';

  if (!supabaseUrl || !supabaseKey) {
    return res.status(503).json({
      ok: false,
      error: 'SUPABASE_NOT_CONFIGURED'
    });
  }

  return res.status(200).json({
    ok: true,
    supabaseUrl,
    supabaseKey
  });
}
