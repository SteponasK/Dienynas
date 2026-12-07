// Nustatymai skaitomi iš aplinkos kintamųjų; numatytosios reikšmės tinka lokaliam paleidimui su docker compose.
export const config = {
  port: Number(process.env.PORT) || 47111,
  dbUrl: process.env.DATABASE_URL || 'postgres://dienynas:dienynas@localhost:47114/dienynas',
  jwtPaslaptis: process.env.JWT_SECRET || 'tik-lokaliam-paleidimui',
  smtp: { host: process.env.SMTP_HOST || '127.0.0.1', port: Number(process.env.SMTP_PORT) || 47113 },
  klientoUrl: process.env.KLIENTO_URL || 'http://localhost:47110',
  sistemosPastas: 'sistema@dienynas.lt',
  priedaiDir: process.env.PRIEDAI_DIR || new URL('../priedai/', import.meta.url).pathname,
}
