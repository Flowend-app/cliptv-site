// Verzamelt samenvattingen van Nederlandse sportkanalen op YouTube (de kanaalfeed toont alleen de laatste 15 video's,
// dus dit draait elk kwartier en bewaart wat het vindt). Uitvoer: data/samenvattingen.json, gebruikt door de ClipTV-app.
import { readFileSync, writeFileSync } from 'node:fs'

const KANALEN = [
  { id: 'UCT4oPufBQa0f6C67Fw_HXNg', naam: 'NOS Sport' },
  { id: 'UCXnPiEv1DoUCDAqDUXT9shQ', naam: 'ESPN NL' },
]
const BESTAND = new URL('../data/samenvattingen.json', import.meta.url)
const BEWAAR_DAGEN = 21

const ontsnap = s => s.replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
/** "Samenvatting NEC - FC Twente | VriendenLoterij Eredivisie" of "... | Samenvatting Roda JC - De Graafschap" */
function ploegen(titel) {
  const m = titel.match(/samenvatting\s*:?\s*(.+?)\s+[-–]\s+(.+?)(?:\s*[|(]|$)/i)
  if (!m) return null
  const schoon = s => s.replace(/[^\p{L}\p{N} .'’&-]/gu, '').trim()
  return [schoon(m[1]), schoon(m[2])]
}

let oud = []
try { oud = JSON.parse(readFileSync(BESTAND, 'utf8')).video ?? [] } catch {}
const per = new Map(oud.map(v => [v.id, v]))
for (const k of KANALEN) {
  try {
    const r = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${k.id}`)
    if (!r.ok) { console.log(k.naam, r.status); continue }
    const xml = await r.text()
    for (const e of xml.split('<entry>').slice(1)) {
      const id = e.match(/<yt:videoId>(.*?)<\/yt:videoId>/)?.[1]
      const titel = ontsnap(e.match(/<title>(.*?)<\/title>/)?.[1] ?? '')
      const datum = e.match(/<published>(.*?)<\/published>/)?.[1]
      const p = ploegen(titel)
      if (!id || !p || per.has(id)) continue
      per.set(id, { id, titel, kanaal: k.naam, datum, thuis: p[0], uit: p[1] })
    }
  } catch (e) { console.log(k.naam, e.message) }
}
// speelduur ophalen (staat niet in de feed): alleen voor video's die nog geen duur hebben
for (const v of per.values()) {
  if (v.duur) continue
  try {
    const html = await (await fetch(`https://www.youtube.com/watch?v=${v.id}`, { headers: { 'accept-language': 'nl' } })).text()
    const sec = Number(html.match(/"lengthSeconds":"(\d+)"/)?.[1])
    if (sec) v.duur = sec
  } catch {}
}
const grens = Date.now() - BEWAAR_DAGEN * 864e5
const video = [...per.values()].filter(v => Date.parse(v.datum) > grens).sort((a, b) => b.datum.localeCompare(a.datum))
const nieuw = JSON.stringify({ video }, null, 1)
let vorig = ''
try { vorig = readFileSync(BESTAND, 'utf8') } catch {}
if (nieuw !== vorig) { writeFileSync(BESTAND, nieuw); console.log('bijgewerkt', video.length) } else console.log('geen wijziging', video.length)
