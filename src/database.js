import postgres from 'postgres';

let client;
export function database(env) {
  if (!client) {
    const url = new URL(env.ENGAGEMENT_DATABASE_URL);
    if (!['postgres:', 'postgresql:'].includes(url.protocol)) throw new Error('Unsupported database');
    url.search = ''; // do not let connection parameters weaken TLS
    client = postgres(url.href, {
      ssl: { rejectUnauthorized: true },
      prepare: false,
      max: 2,
      connect_timeout: 5,
      idle_timeout: 10,
      onnotice: () => {},
    });
  }
  return (statement, params = []) => client.unsafe(statement, params);
}
export const closeDatabase = () => client?.end({ timeout: 5 });
