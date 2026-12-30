import { database } from '../src/database.js';
import { delivery } from '../src/mail.js';
import { engage, settings } from '../src/engagement.js';

export function handler(env, connect = database, deliver = delivery) {
  return async (req, res) => {
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    const respond = (code, body = { ok: code < 300 }) => {
      res.statusCode = code;
      res.end(code === 204 ? undefined : JSON.stringify(body));
    };
    try {
      const config = settings(env);
      const { headers, method } = req;
      if (Number(headers['content-length'] || 0) > 2048) return respond(413);
      const data = method === 'POST' ? req.body : undefined;
      if (data && Buffer.byteLength(JSON.stringify(data)) > 2048) return respond(413);
      const query = (...args) => connect(env)(...args);
      const leave = new URL(req.url, 'https://localhost').searchParams.get('leave');
      if (method === 'GET' && (config.analytics || config.withdrawal)) {
        await query('SELECT 1 FROM engagement_daily, letter_dispatch, letter_subscriber LIMIT 0');
      }
      const result = await engage(
        {
          method,
          origin: headers.origin,
          type: headers['content-type'],
          data,
          leave,
          privateMode: headers.dnt === '1' || headers['sec-gpc'] === '1',
        },
        config,
        query,
        deliver(env),
      );
      respond(...result);
    } catch (error) {
      if (error instanceof SyntaxError) return respond(400);
      console.error('engagement_unavailable');
      respond(503);
    }
  };
}

export default handler(process.env);
