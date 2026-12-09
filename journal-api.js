import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { emptyJournal, validJournal } from './src/utils/journal.js'

export function journalApi() {
  const directory = process.env.JOURNAL_DATA_DIR || 'data'
  mkdirSync(directory, { recursive: true })
  const db = new DatabaseSync(directory + '/journal.sqlite')
  db.exec('CREATE TABLE IF NOT EXISTS journal (id INTEGER PRIMARY KEY, revision INTEGER NOT NULL, body TEXT NOT NULL)')
  db.prepare('INSERT OR IGNORE INTO journal VALUES (1,0,?)').run(JSON.stringify(emptyJournal()))
  const read = db.prepare('SELECT revision,body FROM journal WHERE id=1')
  const write = db.prepare('UPDATE journal SET body=?, revision=revision+1 WHERE id=1 AND revision=?')
  return async (req,res) => {
    function reply(code, body) {
      res.writeHead(code, {'Content-Type':'application/json','Cache-Control':'no-store'})
      res.end(JSON.stringify(body))
    }
    if (!['localhost','127.0.0.1','[::1]'].includes((req.headers.host || '').replace(/:\d+$/,''))) return reply(403,{error:'Local access only'})
    if (req.method === 'GET') {
      const row = read.get()
      return reply(200,{revision:row.revision, data:JSON.parse(row.body)})
    }
    if (req.method !== 'PUT') return reply(405,{error:'Unsupported method'})
    if (req.headers.origin && req.headers.origin !== 'http://' + req.headers.host) return reply(403,{error:'Origin rejected'})
    if (req.headers['content-type'] !== 'application/json') return reply(415,{error:'JSON required'})
    try {
      const chunks = []
      let bytes = 0
      for await (const chunk of req) {
        bytes += chunk.length
        if (bytes > 4000000) return reply(413,{error:'Journal exceeds the size limit'})
        chunks.push(chunk)
      }
      const {revision,data} = JSON.parse(Buffer.concat(chunks).toString())
      if (!Number.isSafeInteger(revision) || !validJournal(data)) return reply(400,{error:'Invalid journal data'})
      if (!write.run(JSON.stringify(data),revision).changes) return reply(409,{error:'Journal changed in another tab. Reload and try again.'})
      reply(200,{revision:revision+1,data})
    } catch { reply(400,{error:'Could not save journal'}) }
  }
}

