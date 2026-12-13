import { createServer } from 'node:http'
import { randomBytes } from 'node:crypto'
import { google } from 'googleapis'

/*
  npm run google:auth: one-time setup that gives the server access to the artist's Google Calendar.
  Needs GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET (an OAuth client of type "Desktop app") in .env.
  It prints a link; the artist opens it, signs in and allows access; Google sends the browser back to
  this script on this computer, which exchanges the code and prints the refresh token for .env.
*/
const clientId = process.env.GOOGLE_CLIENT_ID
const clientSecret = process.env.GOOGLE_CLIENT_SECRET
if (!clientId || !clientSecret) {
  console.error('Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in server/.env first.')
  process.exit(1)
}

const PORT = 53682
const REDIRECT = `http://127.0.0.1:${PORT}/oauth2callback`
/* Events only: the server can read, create, change and delete events, but not touch calendar settings */
const SCOPE = 'https://www.googleapis.com/auth/calendar.events'

const auth = new google.auth.OAuth2(clientId, clientSecret, REDIRECT)
const state = randomBytes(16).toString('hex')
const url = auth.generateAuthUrl({
  access_type: 'offline',
  /* Without "consent" Google omits the refresh token when access was granted before */
  prompt: 'consent',
  scope: SCOPE,
  state,
})

const page = (text: string) => `<!doctype html><meta charset="utf-8"><body style="font-family:sans-serif;padding:2rem">${text}</body>`

const done = new Promise<string>((resolve, reject) => {
  const server = createServer((req, res) => {
    const u = new URL(req.url ?? '/', REDIRECT)
    if (u.pathname !== '/oauth2callback') {
      res.writeHead(404).end()
      return
    }
    const error = u.searchParams.get('error')
    const code = u.searchParams.get('code')
    if (error || !code || u.searchParams.get('state') !== state) {
      res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' }).end(page('Доступ не надано. Поверніться до терміналу.'))
      server.close()
      reject(new Error(error ?? 'bad state or missing code'))
      return
    }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(page('Готово. Це вікно можна закрити й повернутися до терміналу.'))
    server.close()
    resolve(code)
  })
  server.listen(PORT, '127.0.0.1')
  server.on('error', reject)
  setTimeout(() => {
    server.close()
    reject(new Error('Timed out after 5 minutes'))
  }, 5 * 60_000).unref()
})

console.log('\nOpen this link in a browser, sign in as the artist and allow access:\n')
console.log(url)
console.log('\nWaiting for Google to answer (up to 5 minutes)...')

const code = await done
const { tokens } = await auth.getToken(code)
if (!tokens.refresh_token) {
  console.error('\nGoogle did not return a refresh token. Remove this app at https://myaccount.google.com/permissions and run the script again.')
  process.exit(1)
}
console.log('\nPut this line into server/.env (keep it secret):\n')
console.log(`GOOGLE_REFRESH_TOKEN=${tokens.refresh_token}`)
console.log('\nAlso set GOOGLE_CALENDAR_ID=primary (the artist\'s main calendar) or the id of another calendar of hers.')
