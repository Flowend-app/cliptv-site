/* Code van 6 cijfers invullen in losse vakjes (3 + 3). Gebruikt door koppel.html en op cliptv.app door /tv/ en /beheer/.
   Zelfde vorm als src/components/CodeVakjes.vue in de app. Over de vakjes ligt het echte invoerveld, doorzichtig: de code
   uit je mail voorstellen, plakken ("123 456") en wissen blijven gewoon werken. Laadt dit bestand niet, dan blijft het een
   gewoon invoerveld.
   Gebruik: codeVakjes(veld, { vol(code) {} })  ·  veld.leeg() = wissen  ·  veld.leeg(true) = wissen en rood schudden */
function codeVakjes(veld, { vol } = {}) {
  const N = 6
  if (!document.getElementById('cvk-stijl')) {
    const s = document.createElement('style'); s.id = 'cvk-stijl'
    s.textContent = `
.cvk{position:relative;display:flex;justify-content:center;width:100%;margin:0 0 16px}
label .cvk{margin-top:6px}
.cvk input.cvk-in,.cvk input.cvk-in:focus{position:absolute;top:0;left:0;z-index:1;width:100%;height:100%;margin:0;padding:0;border:0;background:transparent;color:transparent;-webkit-text-fill-color:transparent;caret-color:transparent;font-size:16px;letter-spacing:normal;text-align:center;outline:none;box-shadow:none}
.cvk input.cvk-in::selection{background:transparent}
.cvk input.cvk-in:-webkit-autofill{opacity:0}
.cvk span{flex:1 1 0;min-width:0;max-width:56px;height:58px;margin-left:8px;box-sizing:border-box;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.07);color:#fff;display:flex;align-items:center;justify-content:center;font-size:26px;font-weight:700;letter-spacing:0;font-variant-numeric:tabular-nums;transition:border-color .15s}
.cvk input+span{margin-left:0}
.cvk span.groep{margin-left:20px}
.cvk span.nu{border-color:var(--rood,var(--accent,#C20A15));box-shadow:0 0 0 1px var(--rood,var(--accent,#C20A15))}
.cvk span.nu:empty:after{content:"";width:2px;height:44%;border-radius:1px;background:#fff;animation:cvk-knipper 1.1s steps(1) infinite}
.cvk.fout{animation:cvk-schud .35s ease}
.cvk.fout span{border-color:#ff6b6b}
@keyframes cvk-knipper{50%{opacity:0}}
@keyframes cvk-schud{0%,100%{transform:none}25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}`
    document.head.append(s)
  }
  const doos = document.createElement('div'); doos.className = 'cvk'
  veld.before(doos); doos.append(veld)
  veld.className = 'cvk-in'; veld.removeAttribute('maxlength'); veld.placeholder = '' // geplakt "123 456" is 7 tekens
  if (!veld.getAttribute('aria-label') && !veld.closest('label')) veld.setAttribute('aria-label', window.TELTAAL ? TELTAAL.t('Code van 6 cijfers') : document.documentElement.lang === 'en' ? '6-digit code' : 'Code van 6 cijfers')
  const vakjes = Array.from({ length: N }, (_, i) => { const v = document.createElement('span'); v.setAttribute('aria-hidden', 'true'); if (i === N / 2) v.className = 'groep'; doos.append(v); return v })
  let oud = ''
  const teken = () => {
    const c = veld.value, actief = document.activeElement === veld, nu = Math.min(c.length, N - 1)
    vakjes.forEach((v, i) => { v.textContent = c[i] || ''; v.classList.toggle('nu', actief && i === nu) })
  }
  /* de cursor staat altijd achteraan: tikken op een vakje zet hem anders midden in de code */
  const achteraan = () => { const n = veld.value.length; if (veld.selectionStart === veld.selectionEnd && veld.selectionEnd !== n) veld.setSelectionRange(n, n) }
  veld.addEventListener('input', () => {
    const c = veld.value.replace(/\D/g, '').slice(0, N)
    if (veld.value !== c) veld.value = c
    if (c) doos.classList.remove('fout')
    teken()
    if (c === oud) return
    oud = c
    if (c.length === N && vol) vol(c)
  })
  veld.addEventListener('focus', () => { achteraan(); teken() })
  veld.addEventListener('blur', teken)
  veld.addEventListener('click', achteraan)
  veld.addEventListener('keyup', achteraan)
  veld.leeg = fout => { veld.value = oud = ''; doos.classList.remove('fout'); if (fout) { void doos.offsetWidth; doos.classList.add('fout') } teken() }
  teken()
}
