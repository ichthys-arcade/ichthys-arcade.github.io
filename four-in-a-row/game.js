let net = null
async function prepareOffline() {
  const note = document.querySelector('#offline')
  try {
    const registration = await navigator.serviceWorker.register('./sw.js', {
      updateViaCache: 'none',
    })
    if (navigator.serviceWorker.controller) {
      navigator.serviceWorker.addEventListener(
        'controllerchange',
        () => {
          if (
            !net &&
            !moves.length &&
            !scores.some(Boolean) &&
            !crusaderMode &&
            !cpu() &&
            !first &&
            !document.querySelector('dialog[open]')
          )
            location.reload()
          else note.textContent = 'Update ready. Reopen the game after this match.'
        },
        { once: true },
      )
    }
    const worker = registration.installing
    if (worker)
      worker.addEventListener('statechange', () => {
        if (worker.state === 'redundant' && !registration.active)
          note.textContent = 'Offline setup failed. Reload while online.'
      })
    await navigator.serviceWorker.ready
    note.textContent = 'Ready to play offline'
  } catch {
    note.textContent = 'Offline play unavailable. Try reopening online in Safari or Chrome.'
  }
}
prepareOffline()
const march = document.querySelector('#march')
let crusaderMode = false
function syncMusic() {
  if (crusaderMode && audible && !document.hidden) {
    if (march.paused) march.play().catch(() => {})
  } else {
    march.pause()
    if (!crusaderMode && march.currentTime) march.currentTime = 0
  }
}
document.addEventListener('visibilitychange', () => {
  syncMusic()
  if (document.hidden) stopFanfare()
})
document.addEventListener('click', () => {
  if (crusaderMode && audible && march.paused) syncMusic()
})
const start = document.querySelector('#start')
const undo = document.querySelector('#undo')
const help = document.querySelector('#help')
const shareStatus = document.querySelector('#share-status')
const shareLink = document.querySelector('#share-link')
document.querySelector('#instructions').onclick = () => {
  shareStatus.textContent = ''
  shareLink.hidden = true
  help.showModal()
  help.scrollTop = 0
}

async function shareGame(fromMain = false) {
  // Always share the public game root, without a query string or a fragment.
  const url = new URL('./', location.href).href
  shareStatus.textContent = ''
  shareLink.hidden = true
  if (navigator.share) {
    try {
      await navigator.share({ title: 'Four in a Row', url })
      return
    } catch (error) {
      if (error.name === 'AbortError') return
    }
  }
  try {
    await navigator.clipboard.writeText(url)
    shareStatus.textContent = 'Game link copied!'
  } catch {
    shareStatus.textContent = 'Select and copy the game link below.'
    shareLink.value = url
    shareLink.hidden = false
  }
  if (fromMain && !help.open) {
    help.showModal()
    shareStatus.scrollIntoView?.({ block: 'center' })
  }
  if (!shareLink.hidden) {
    shareLink.focus()
    shareLink.select()
  }
}
document.querySelector('#share').onclick = () => shareGame()
document.querySelector('#share-main')?.addEventListener('click', () => shareGame(true))
const output = document.querySelector('output')
const seal = document.querySelector('#seal')
seal.onclick = () => {
  const enabled = document.body.classList.toggle('crusade')
  crusaderMode = enabled
  if (enabled) loadThemeAudio()
  else stopFanfare()
  draw({ themeOnly: true })
  syncMusic()
  seal.setAttribute('aria-pressed', String(enabled))
  document.title = document.querySelector('h1').textContent = enabled
    ? 'Fight for Jerusalem'
    : 'Four in a Row'
  document.querySelector('meta[name=theme-color]').content = enabled ? '#10151e' : '#fff9ec'
}
const all = (s) => [...document.querySelectorAll(s)],
  board = document.querySelector('section'),
  mode = document.querySelector('select')
const sound = document.querySelector('#sound')
let ctx,
  audible = true
try {
  audible = localStorage.getItem('four.sound') !== 'off'
} catch {}
function updateSound() {
  sound.setAttribute('aria-pressed', String(audible))
  sound.title = audible ? 'Mute sounds' : 'Enable sounds'
  document
    .querySelector('#waves')
    .setAttribute('d', audible ? 'M16 9q3 3 0 6M19 6q6 6 0 12' : 'M16 9l6 6m0-6-6 6')
}
const cues = []
let playing
function loadThemeAudio() {
  if (!audible) return
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)()
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
    const context = ctx
    for (const [index, name] of ['crusaders', 'ayyubids', 'heavy', 'swift'].entries()) {
      cues[index] ??= fetch('./' + name + '.mp3')
        .then((r) => r.arrayBuffer())
        .then((data) => context.decodeAudioData(data))
        .catch(() => {
          cues[index] = null
        })
    }
  } catch {}
}
function stopFanfare() {
  if (playing) {
    playing.stop()
    playing = null
  }
}
async function fanfare(player) {
  if (!audible) return
  loadThemeAudio()
  const buffer = await cues[player]
  if (!buffer || !audible || document.hidden || !victory.open || !crusaderMode) return
  stopFanfare()
  playing = ctx.createBufferSource()
  playing.buffer = buffer
  playing.connect(ctx.destination)
  playing.start()
}
let swordSequence = 0
async function sword(player) {
  if (!audible) return
  const when = performance.now(),
    sequence = ++swordSequence
  loadThemeAudio()
  const buffer = await cues[2 + player]
  if (
    sequence !== swordSequence ||
    !buffer ||
    !crusaderMode ||
    !audible ||
    document.hidden ||
    performance.now() - when > 350
  )
    return
  const blade = ctx.createBufferSource()
  blade.buffer = buffer
  blade.connect(ctx.destination)
  blade.start()
}
function effect(kind) {
  if (!audible) return
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)()
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
    function pop(from, to, length, delay = 0) {
      const osc = ctx.createOscillator(),
        gain = ctx.createGain(),
        t = ctx.currentTime + delay
      osc.frequency.setValueAtTime(from, t)
      osc.frequency.exponentialRampToValueAtTime(to, t + length)
      gain.gain.setValueAtTime(0, t)
      gain.gain.linearRampToValueAtTime(0.15, t + 0.004)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + length)
      osc.connect(gain).connect(ctx.destination)
      osc.start(t)
      osc.stop(t + length)
    }
    if (kind === 'drawTone') pop(360, 95, 0.5, 0.34)
    else if (kind === 'undo') pop(320, 1250, 0.19)
    else if (kind === 'on') pop(740, 900, 0.15)
    else {
      pop(820, 140, 0.18)
      pop(260, 90, 0.13, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 0.26)
      if (kind === 'win' && !crusaderMode)
        for (let i = 0; i < 8; i++) pop(750 + Math.random() * 1600, 3100, 0.24, 0.34 + i * 0.045)
      if (kind === 'draw') pop(360, 95, 0.5, 0.34)
    }
  } catch {}
}
sound.onclick = () => {
  audible = !audible
  if (audible && crusaderMode) loadThemeAudio()
  syncMusic()
  if (!audible && ctx) {
    ctx.close().catch(() => {})
    ctx = null
  }
  updateSound()
  try {
    localStorage.setItem('four.sound', audible ? 'on' : 'off')
  } catch {}
  effect('on')
}
updateSound()
const starter = document.querySelector('#starter')
const panel = document.querySelector('#options')
const rows = all('#options button')
const betaBadge = document.querySelector('#help .beta')
const pickers = all('.picker')
const difficulty = document.querySelector('#difficulty')
try {
  const saved = localStorage.getItem('four.difficulty')
  if (['Easy', 'Medium', 'Hard'].includes(saved)) difficulty.value = saved
} catch {}
difficulty.onchange = () => {
  try {
    localStorage.setItem('four.difficulty', difficulty.value)
  } catch {}
}
function syncPickers() {
  pickers[2].hidden = !cpu()
  document.querySelector('#choice').classList.toggle('bot', cpu())
  pickers.forEach((button) => {
    const field = button.nextElementSibling
    const title =
      field === mode
        ? 'Game mode'
        : field === difficulty
          ? 'Difficulty'
          : document.querySelector('#starter-caption').textContent
    if (field !== mode) button.dataset.caption = title
    button.textContent = field.options[field.selectedIndex].textContent
    button.setAttribute('aria-label', title + ', ' + button.textContent)
  })
}
pickers.forEach((button) => {
  button.onclick = () => {
    const field = button.nextElementSibling
    if (net) return roomMenu()
    rows[2].style.display = field === starter ? 'none' : ''
    document.querySelector('#question').textContent =
      field === mode
        ? 'Game mode'
        : field === difficulty
          ? 'Difficulty'
          : hasRound()
            ? crusaderMode
              ? 'Who starts next Fight?'
              : 'Who starts next game?'
            : 'Who starts?'
    Array.from(field.options).forEach((option, index) => {
      const row = rows[index]
      row.textContent = option.textContent
      if (field === mode && index === 2) row.append(' ', betaBadge?.cloneNode(true) ?? 'β Beta')
      row.setAttribute('aria-pressed', String(field.selectedIndex === index))
      row.onclick = () => {
        panel.close()
        if (field.selectedIndex === index) return
        if (field === mode && index === 2) return roomMenu()
        field.selectedIndex = index
        field.onchange()
        syncPickers()
      }
    })
    panel.showModal()
    rows[field.selectedIndex].focus()
  }
})
rows[3].onclick = () => panel.close()
panel.onclick = (e) => {
  const box = panel.getBoundingClientRect()
  if (
    e.target === panel &&
    (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)
  )
    panel.close()
}
let first = 0
let moves = [],
  scores = [0, 0],
  grid,
  end,
  timer
const cpu = () => mode.selectedIndex === 1
const hasRound = () => moves.length > 0 || first !== starter.selectedIndex
const turn = () => (first + moves.length) % 2
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
const columns = []
board.addEventListener('keydown', (event) => {
  const index = columns.indexOf(event.target)
  if (index < 0 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return
  event.preventDefault()
  const delta = event.key === 'ArrowRight' ? 1 : -1
  for (let offset = 1; offset <= 7; offset++) {
    const target = columns[(index + offset * delta + 7) % 7]
    if (!target.disabled) {
      target.focus()
      return
    }
  }
})
for (let c = 0; c < 7; c++) {
  const col = document.createElement('button')
  col.innerHTML = '<b></b>'.repeat(6)
  col.onclick = () => {
    if (!col.disabled) net ? onlineMove(c) : play(c)
  }
  columns.push(col)
  board.append(col)
}
// Only the latest drop can make a new line. A fork may complete two at once.
function line(c, r, p) {
  const won = []
  for (const [x, y] of [
    [1, 0],
    [0, 1],
    [1, 1],
    [1, -1],
  ]) {
    let chain = [[c, r]]
    for (const d of [-1, 1])
      for (let a = c + x * d, b = r + y * d; grid[a]?.[b] === p; a += x * d, b += y * d)
        chain.push([a, b])
    if (chain.length >= 4) won.push(...chain)
  }
  return won.length ? won : null
}
const victory = document.querySelector('#victory'),
  rain = document.querySelector('#rain')
document.querySelector('#inspect').onclick = () => victory.close()
const rematch = ['#again', '#second'].map((id) => document.querySelector(id))
rematch.forEach((button, index) => {
  button.onclick = () => {
    if (net) return vote()
    starter.selectedIndex = index
    victory.close()
    start.click()
  }
})
victory.onclose = () => {
  rain.replaceChildren()
  stopFanfare()
}
const banners = all('.banner')
function celebrate(player) {
  rematch[0].textContent = crusaderMode
    ? 'Crusaders start'
    : cpu()
      ? 'You start'
      : 'Player 1 starts'
  rematch[1].textContent = crusaderMode
    ? 'Ayyubids start'
    : cpu()
      ? 'Computer starts'
      : 'Player 2 starts'
  document.querySelector('#champ').className = player ? 'yellow' : 'red'
  document.querySelector('#winner').textContent = document.querySelector('output').textContent
  banners.forEach((flag) => flag.classList.toggle('gold', player === 1))
  if (net) rematch[0].textContent = 'Rematch'
  victory.showModal()
  if (crusaderMode) {
    fanfare(player)
    return
  }
  if (reducedMotion.matches) return
  const palette = ['#ff605b', '#ffcf39', '#81bcff', '#54ecc2', '#ff93e3', '#fff9ec']
  for (let n = 0; n < 96; n++) {
    const bit = document.createElement('em')
    bit.style.cssText =
      'left:' +
      Math.random() * 100 +
      '%;background:' +
      palette[n % 6] +
      ';--wind:' +
      (Math.random() * 130 - 65) +
      'px;--time:' +
      (2 + Math.random() * 1.5) +
      's;--delay:' +
      Math.random() * 1.3 +
      's'
    bit.onanimationend = () => bit.remove()
    rain.append(bit)
  }
}
function statusText(win, names, p) {
  if (win) {
    const winner = names[1 - p]
    if (crusaderMode) return 'The ' + winner + ' conquered Jerusalem!'
    return winner + (cpu() && p === 1 ? ' win!' : ' wins!')
  }
  if (end) return 'Draw!'
  if (cpu() && p === 1) return crusaderMode ? 'Ayyubids are thinking…' : 'Computer is thinking…'
  if (crusaderMode) return names[p] + '’ turn'
  return cpu() ? 'Your turn' : names[p] + '’s turn'
}

function draw({ drop = false, themeOnly = false } = {}) {
  if (!drop) swordSequence++
  if (!themeOnly) clearTimeout(timer)
  const p = turn()
  const last = moves.at(-1)
  const win = moves.length ? line(last, grid[last].length - 1, 1 - p) : null
  const names = crusaderMode
    ? ['Crusaders', 'Ayyubids']
    : cpu()
      ? ['You', 'Computer']
      : ['Player 1', 'Player 2']
  end = !!win || moves.length === 42
  if (drop) {
    if (crusaderMode) sword(1 - p)
    else effect(win ? 'win' : end ? 'draw' : 'drop')
    if (crusaderMode && end && !win) effect('drawTone')
  }
  if (win && drop) scores[1 - p]++
  starter.options[0].textContent = names[0]
  starter.options[1].textContent = names[1]
  document.querySelector('#choice span').textContent = hasRound()
    ? crusaderMode
      ? 'Starts next Fight'
      : 'Starts next game'
    : 'Starts first'
  syncPickers()
  all('.score').forEach((el, k) => {
    el.classList.toggle('active', win ? k !== p : !end && p === k)
    el.children[1].textContent = net && !crusaderMode ? net.names[k] : names[k]
    el.lastElementChild.textContent = scores[k]
  })
  columns.forEach((el, c) => {
    el.disabled = end || grid[c].length === 6 || !!(cpu() && p)
    const contents = grid[c].map((k) => (crusaderMode ? names[k] : ['red', 'yellow'][k])).join(', ')
    el.setAttribute('aria-label', 'Column ' + (c + 1) + ', ' + (contents || 'empty'))
    if (themeOnly || (drop && c !== last && !win)) return
    Array.from(el.children)
      .reverse()
      .forEach((b, r) => {
        const color = ['red', 'yellow'][grid[c][r]] || ''
        const style = color + (win?.some(([x, y]) => x === c && y === r) ? ' win' : '')
        if (style !== b.className) {
          b.getAnimations?.().forEach((animation) => animation.cancel())
          b.className = style
        }
        if (drop && last === c && r === grid[c].length - 1 && !reducedMotion.matches)
          b.animate(
            [
              { transform: 'translateY(-' + (6 - r) * 115 + '%)', opacity: 0 },
              { opacity: 1, offset: 0.25 },
              { transform: 'none' },
            ],
            280,
          )
      })
  })
  output.textContent = statusText(win, names, p)
  undo.disabled = moves.length <= (cpu() ? first : 0) || end
  start.textContent = end ? 'Play again' : crusaderMode ? 'New Crusade' : 'New game'
  if (net) onlineUI()
  if (themeOnly) return
  if (win && drop)
    timer = setTimeout(
      () => {
        if (panel.open) panel.close()
        if (help.open) help.close()
        if (net) reactions.close()
        if (!room.open) celebrate(1 - p)
      },
      reducedMotion.matches ? 0 : 420,
    )
  if (!end && cpu() && p) timer = setTimeout(computer, 550)
}
function play(c) {
  if (end || grid[c].length >= 6) return
  grid[c].push(turn())
  moves.push(c)
  draw({ drop: true })
}
const columnOrder = [3, 2, 4, 1, 5, 0, 6]
// Score every possible line of four. Mixed lines cannot become wins.
const windowsOfFour = []
for (const [dx, dy] of [
  [1, 0],
  [0, 1],
  [1, 1],
  [1, -1],
]) {
  for (let x = 0; x < 7; x++)
    for (let y = 0; y < 6; y++) {
      if (x + 3 * dx >= 7 || y + 3 * dy >= 6 || y + 3 * dy < 0) continue
      windowsOfFour.push(Array.from({ length: 4 }, (_, i) => [x + i * dx, y + i * dy]))
    }
}
function positionScore() {
  let score = 0
  const weights = [0, 1, 7, 48]
  for (const cells of windowsOfFour) {
    let red = 0,
      yellow = 0
    for (const [x, y] of cells) {
      if (grid[x][y] === 0) red++
      else if (grid[x][y] === 1) yellow++
    }
    if (!red) score += weights[yellow]
    if (!yellow) score -= weights[red]
  }
  return score
}
// Alpha-beta search uses temporary drops without triggering sounds or changing move history.
function hardMove() {
  let choice
  function search(player, depth, alpha, beta) {
    if (!depth) return positionScore()
    let best = player ? -Infinity : Infinity
    for (const c of columnOrder) {
      const r = grid[c].length
      if (r === 6) continue
      const win = line(c, r, player)
      grid[c].push(player)
      const value = win
        ? (player ? 1 : -1) * (10000 + depth)
        : search(1 - player, depth - 1, alpha, beta)
      grid[c].pop()
      if (player) {
        if (depth === 6 && value > best) choice = c
        best = Math.max(best, value)
        alpha = Math.max(alpha, best)
      } else {
        best = Math.min(best, value)
        beta = Math.min(beta, best)
      }
      if (alpha >= beta) break
    }
    return Number.isFinite(best) ? best : 0
  }
  search(1, 6, -Infinity, Infinity)
  return choice
}
function computer() {
  const options = columnOrder.filter((c) => grid[c].length < 6)
  if (difficulty.value === 'Easy') {
    const win = options.find((c) => line(c, grid[c].length, 1))
    return play(win ?? options[Math.floor(Math.random() * options.length)])
  }
  if (difficulty.value === 'Hard') return play(hardMove())
  for (let p of [1, 0]) for (let c of options) if (line(c, grid[c].length, p)) return play(c)
  let safe = options.filter((c) => grid[c].length === 5 || !line(c, grid[c].length + 1, 0))
  play(safe[Math.floor(Math.random() * Math.min(3, safe.length))] ?? options[0])
}
// Undo returns control to the human even if the reply is still pending.
undo.onclick = () => {
  if (undo.disabled) return
  effect('undo')
  const count = cpu() && turn() === 0 ? 2 : 1
  for (let i = 0; i < count; i++) grid[moves.pop()].pop()
  draw()
}
function newRound() {
  moves = []
  grid = Array.from({ length: 7 }, () => [])
  first = starter.selectedIndex
  draw()
}
start.onclick = () => (net ? vote() : newRound())
starter.onchange = () => {
  if (!moves.length) {
    if (cpu() && starter.selectedIndex) effect('on')
    newRound()
  }
}
mode.onchange = () => {
  scores = [0, 0]
  newRound()
}
newRound()

// Private matches. The host owns the board. Guests only request a column or a rematch.
const byId = (id) => document.getElementById(id)
const room = byId('room'),
  note = byId('roomStatus')
const token = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) =>
    b.toString(16).padStart(2, '0'),
  ).join('')
const cleanName = (value, k) =>
  typeof value === 'string' && value.trim() ? value.trim().slice(0, 10) : ['Red', 'Yellow'][k]
let lobby = null
const emojiButtons = all('#emojiList button')
const allowEmoji = byId('allowEmoji'),
  reactions = byId('reactions'),
  bubble = byId('bubble')
let bubbleTimer
try {
  allowEmoji.checked = localStorage.getItem('four.reactions') !== 'off'
} catch {}
function refreshEmoji() {
  for (const button of emojiButtons) button.disabled = !allowEmoji.checked || !net?.ready
}
allowEmoji.onchange = () => {
  try {
    localStorage.setItem('four.reactions', allowEmoji.checked ? 'on' : 'off')
  } catch {}
  if (!allowEmoji.checked) bubble.hidden = true
  refreshEmoji()
}
byId('react').onclick = () => {
  if (!net) return
  refreshEmoji()
  reactions.showModal()
}
function showEmoji(index, local) {
  if (!net?.ready || !allowEmoji.checked || !Number.isInteger(index) || !emojiButtons[index]) return
  const stamp = local ? 'sentAt' : 'receivedAt'
  const now = Date.now()
  if (now - net[stamp] < 1800) return
  net[stamp] = now
  if (local) net.channel.send({ reaction: index })
  const container = document.querySelector('dialog[open]') || document.body
  container.append(bubble)
  bubble.textContent =
    (local ? 'You' : net.names[1 - net.side]) + '  ' + emojiButtons[index].textContent
  bubble.hidden = false
  clearTimeout(bubbleTimer)
  bubbleTimer = setTimeout(() => {
    bubble.hidden = true
  }, 2500)
}
emojiButtons.forEach(
  (button, index) =>
    (button.onclick = () => {
      reactions.close()
      showEmoji(index, true)
    }),
)
byId('resume').onclick = () => room.close()
function updateHealth() {
  const health = byId('health')
  health.hidden = byId('resume').hidden = !net
  if (net)
    health.textContent = !net.ready
      ? 'Reconnecting…'
      : net.rtt == null
        ? 'Connected · Direct play'
        : 'Connected · ' + net.rtt + ' ms round trip'
}
// Store only route categories, never addresses or raw WebRTC reports.
async function inspectRoutes(s, ch) {
  const pc = ch?.peerConnection
  if (!pc?.getStats || s.inspecting) return
  s.inspecting = true
  try {
    const report = await pc.getStats()
    if (lobby !== s || s.probe !== ch) return
    const kinds = { host: 'local', srflx: 'mapped', prflx: 'peer-discovered' }
    const routes = [new Set(), new Set()]
    report.forEach((item) => {
      const i = ['local-candidate', 'remote-candidate'].indexOf(item.type)
      if (i >= 0 && Object.hasOwn(kinds, item.candidateType))
        routes[i].add(kinds[item.candidateType])
    })
    s.routes = routes.map((set) => [...set].join('+') || 'unreported')
  } catch {
  } finally {
    s.inspecting = false
  }
}
function roomMenu(message = '') {
  updateHealth()
  byId('connectionHint')?.setAttribute('hidden', '')
  byId('problem').hidden = true
  byId('setup').hidden = !!net
  byId('waiting').hidden = true
  byId('exitRoom').textContent = net ? 'Leave game' : 'Cancel'
  byId('roomTitle').replaceChildren(
    net ? 'Private game ' : 'Play online ',
    betaBadge?.cloneNode(true) ?? 'β Beta',
  )
  note.textContent =
    message ||
    (net
      ? net.names.join(' vs ') + ' · Leaving ends the match.'
      : 'Host plays red. Joining a match resets local scores.')
  if (!room.open) room.showModal()
  room.scrollTop = 0
}
function cleanup() {
  loadingPeers?.()
  const previous = lobby
  lobby = null
  if (previous) {
    clearInterval(previous.clock)
    previous.peer.destroy()
  }
  if (net) {
    net = null
    reactions.close()
    bubble.hidden = true
    byId('react').hidden = true
    undo.hidden = false
    victory.close()
    document.body.classList.remove('connected')
    seal.disabled = pickers[1].disabled = start.disabled = false
    rematch[1].hidden = false
    mode.selectedIndex = starter.selectedIndex = 0
    mode.onchange()
  }
}
// Reports stay on this device. Never copy a URL, peer ID, IP or raw browser error.
const problems = {
  F01: 'This device is offline. Connect to the internet to play online.',
  F02: 'This browser blocked or does not support direct play. Open the link in Safari or Chrome.',
  F03: 'Online play could not load. Reopen the game while online.',
  F04: 'Invalid link. Paste the full private invite link.',
  F05: 'Could not reach the connection service. Try Safari or Chrome on another network.',
  F06: 'No reply from the host. Ask them to keep the game on screen and retry.',
  F07: 'The host replied, but the devices could not connect directly. Switch one device between Wi-Fi and mobile data, then join again.',
  F08: 'The devices connected but the game did not start. Check the invite with your host.',
  F09: 'Invite expired. Create a new game.',
  F10: 'Connection lost. We could not reconnect. Create a fresh invite to play again.',
  F11: 'A join request reached you, but the game didn’t start. Ask your friend for their error code. Some networks block direct play.',
  F12: 'The connection service could not find this host. Check that the host still has the room open.',
}
function showFailure(code, side = lobby?.side, keepRoom = false) {
  const session = lobby
  if (session) session.service = session.peer.open
  byId('connectionHint')?.setAttribute('hidden', '')
  if (!keepRoom) {
    cleanup()
    roomMenu()
  }
  const retry = side && !['F02', 'F04', 'F10'].includes(code) && inviteCode(byId('invite').value)
  byId('retryJoin').hidden = byId('hostInstead').hidden = !retry
  byId('retryJoin').onclick = () => connectGame(retry)
  byId('hostInstead').onclick = () => byId('create').click()
  const details = [code, byId('version').textContent, side ? 'Guest' : 'Host']
  if (session) {
    details.push(
      Math.max(0, Math.round((Date.now() - session.since) / 1000)) + 's',
      'Attempts ' + session.tries,
    )
    if (session.ice) details.push('ICE ' + session.ice)
  }
  note.textContent = problems[code]
  byId('problemCode').textContent = details.join(' · ')
  byId('copyProblem').textContent = 'Copy error details'
  byId('problemText').hidden = true
  const extra = []
  if (session?.routes)
    extra.push('Device routes ' + session.routes[0], 'Peer routes ' + session.routes[1])
  if (session?.rtt != null) extra.push('Last round trip ' + session.rtt + ' ms')
  if (session) extra.push('Service ' + (session.service ? 'connected' : 'unavailable'))
  byId('problemText').value = [...details, ...extra].join(' · ') + ' — ' + problems[code]
  byId('problem').hidden = false
  room.scrollTop = 0
}
byId('copyProblem').onclick = async () => {
  const text = byId('problemText')
  try {
    await navigator.clipboard.writeText(text.value)
    byId('copyProblem').textContent = 'Copied!'
  } catch {
    text.hidden = false
    text.focus()
    text.select()
  }
}
// Preserve the fragment when a messaging app opens the link in its own browser.
// This lets the user hand off the full invite to Safari or Chrome.
function clearInvite() {
  if (inviteCode(location.href)) history.replaceState(null, '', './')
}
byId('exitRoom').onclick = () => {
  clearInvite()
  if (lobby?.channel?.open) lobby.channel.send({ leave: true })
  cleanup()
  room.close()
}
room.oncancel = (e) => {
  e.preventDefault()
  if (net) room.close()
  else byId('exitRoom').click()
}
byId('swap').onclick = () => {
  seal.click()
  waitingText()
}
function waitingText() {
  note.textContent =
    document.title +
    ' · Waiting for a friend. Keep this screen visible after sharing. Invite valid for 15 minutes.'
}
byId('sendLink').onclick = async () => {
  const input = byId('link')
  try {
    if (navigator.share) return await navigator.share({ title: document.title, url: input.value })
  } catch (e) {
    if (e.name === 'AbortError') return
  }
  try {
    await navigator.clipboard.writeText(input.value)
    note.textContent = 'Invite copied. Keep this tab open.'
  } catch {
    input.hidden = false
    input.select()
  }
}
function inviteCode(value) {
  try {
    const u = new URL(value)
    if (u.origin === location.origin && /^#play=[a-f0-9]{32}\.[a-f0-9]{32}$/.test(u.hash))
      return u.hash.slice(6)
  } catch {}
}
byId('create').onclick = () => {
  clearInvite()
  connectGame()
}
byId('join').onclick = () => {
  const code = inviteCode(byId('invite').value)
  if (code) connectGame(code)
  else showFailure('F04', 1)
}
function begin(s) {
  clearInvite()
  net = s
  s.ready = true
  document.body.classList.add('connected')
  seal.disabled = pickers[1].disabled = true
  rematch[1].hidden = true
  room.close()
  if (victory.open) victory.close()
  mode.selectedIndex = 2
  scores = [0, 0]
  newRound()
}
function onlineUI() {
  const s = net
  const blocked = !s.ready || s.pending || turn() !== s.side
  if (blocked) columns.forEach((c) => (c.disabled = true))
  undo.disabled = true
  undo.hidden = true
  byId('react').hidden = false
  byId('react').disabled = !s.ready
  updateHealth()
  pickers[0].textContent = 'Match info'
  pickers[0].setAttribute('aria-label', 'Private game options')
  byId('starter-caption').textContent = 'You play'
  pickers[1].textContent = crusaderMode
    ? ['Crusaders', 'Ayyubids'][s.side]
    : ['Red', 'Yellow'][s.side]
  pickers[1].setAttribute('aria-label', 'You play ' + pickers[1].textContent)
  if (!s.ready) output.textContent = 'Reconnecting…'
  else if (!end) output.textContent = blocked ? 'Waiting for opponent…' : 'Your turn'
  else if (!crusaderMode && moves.length && output.textContent !== 'Draw!')
    output.textContent = s.names[1 - turn()] + ' wins!'
  start.disabled = !end || !s.ready || s.votes[s.side]
  start.textContent = !end
    ? 'Rematch'
    : s.votes[s.side]
      ? 'Waiting…'
      : s.votes[1 - s.side]
        ? 'Accept rematch'
        : 'Rematch'
  if (victory.open) rematch[0].textContent = start.textContent
}
function snapshot() {
  net.channel.send({
    board: moves,
    first,
    scores,
    names: net.names,
    dark: crusaderMode,
    round: net.round,
    votes: net.votes,
  })
}
function onlineMove(c) {
  if (net.side) {
    net.pending = true
    onlineUI()
    net.channel.send({ column: c, n: moves.length, round: net.round })
  } else {
    play(c)
    snapshot()
  }
}
function vote() {
  if (!end || !net.ready) return
  victory.close()
  net.votes[net.side] = true
  if (net.side) {
    net.channel.send({ again: true, round: net.round })
    onlineUI()
  } else checkVotes()
}
function checkVotes() {
  if (net.votes.every(Boolean)) {
    net.round++
    net.votes = [false, false]
    starter.selectedIndex = 1 - first
    newRound()
  } else onlineUI()
  snapshot()
}
function receiveBoard(s, m) {
  if (
    !Array.isArray(m.board) ||
    m.board.length > 42 ||
    ![0, 1].includes(m.first) ||
    ![m.names, m.votes, m.scores].every((a) => Array.isArray(a) && a.length === 2) ||
    !m.scores.every(Number.isSafeInteger) ||
    !Number.isSafeInteger(m.round)
  )
    return
  const next = Array.from({ length: 7 }, () => [])
  for (const [i, c] of m.board.entries()) {
    if (!Number.isInteger(c) || !next[c] || next[c].length === 6) return
    next[c].push((m.first + i) % 2)
  }
  const drop =
    net &&
    s.round === m.round &&
    m.board.length === moves.length + 1 &&
    moves.every((c, i) => c === m.board[i])
  if (!net) {
    if (crusaderMode !== !!m.dark) seal.click()
    begin(s)
  }
  s.names = m.names.map(cleanName)
  s.ready = true
  s.pending = false
  s.round = m.round
  s.votes = m.votes.map(Boolean)
  first = starter.selectedIndex = m.first
  if (drop) play(m.board.at(-1))
  else {
    if (!m.board.length && victory.open) victory.close()
    moves = m.board
    grid = next
    scores = m.scores
    draw({ themeOnly: false })
  }
}
// These services discover network addresses. Moves never pass through a relay.
const iceServers = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun.cloudflare.com:3478' },
]
let loadingPeers = null
function connectGame(code) {
  if (loadingPeers || lobby) return
  const side = code ? 1 : 0
  byId('problem').hidden = true
  if (!navigator.onLine) return showFailure('F01', side)
  if (!window.RTCPeerConnection) return showFailure('F02', side)
  byId('connectionHint')?.removeAttribute('hidden')
  if (!window.Peer) {
    note.textContent = 'Loading online play…'
    const script = document.createElement('script')
    script.src = './peers.js'
    const timeout = setTimeout(() => {
      cancel()
      showFailure('F03', side)
    }, 15000)
    function cancel() {
      clearTimeout(timeout)
      script.onload = script.onerror = null
      script.remove()
      loadingPeers = null
    }
    loadingPeers = cancel
    script.onload = script.onerror = () => {
      cancel()
      if (!room.open) return
      if (window.Peer) connectGame(code)
      else showFailure('F03', side)
    }
    document.head.append(script)
    return
  }
  room.scrollTop = 0
  const [id, key] = (code || token() + '.' + token()).split('.')
  let peer
  try {
    // STUN only. No paid relay or billing credentials.
    peer = new Peer('four-' + (side ? token() : id), {
      host: '0.peerjs.com',
      port: 443,
      secure: true,
      config: { iceServers, iceCandidatePoolSize: 1 },
    })
  } catch {
    return showFailure('F02', side)
  }
  const s = (lobby = {
    peer,
    side,
    since: Date.now(),
    tries: 0,
    names: ['Red', 'Yellow'],
    votes: [false, false],
    round: 0,
    ready: false,
  })
  s.names[side] = cleanName(byId('nickname').value, side)
  byId('setup').hidden = true
  note.textContent = 'Contacting the connection service…'
  let deadline = Date.now() + 25000,
    last = Date.now(),
    attempt = 0,
    answered = false,
    retryAt = Infinity,
    refreshed = false,
    hostCheckUntil = 0
  const seat = token()
  function wire(ch) {
    if (!ch) return
    if (!side && (s.ready || (s.guest && ch.peer !== s.guest))) {
      ch.close()
      return
    }
    s.tries++
    s.probe = ch
    s.routes = null
    s.ice = null
    ch.on('iceStateChanged', (state) => {
      if (lobby !== s || ch !== s.probe) return
      if (side && !s.ready && state === "failed") broken()
      if (['checking', 'connected', 'completed', 'disconnected', 'failed'].includes(state))
        s.ice = state
    })
    if (!side && !net) {
      byId('problem').hidden = true
      s.since = Date.now()
      byId('connectionHint')?.removeAttribute('hidden')
      hostCheckUntil = Date.now() + 45000
      note.textContent = 'Join request received. Checking the direct connection…'
    }
    ch.on('open', () => {
      if (lobby !== s || (side && ch !== s.attempt)) return
      if (!net) note.textContent = 'Connected. Checking the invite…'
      if (side) {
        retryAt = Infinity
        s.reached = true
      }
      if (side) ch.send({ key, seat, name: s.names[1] })
    })
    ch.on('data', (m) => {
      if (lobby !== s || !m || typeof m !== 'object') return
      if (!net && Date.now() >= deadline) return
      if (ch !== s.channel) {
        if (side) {
          if (ch !== s.attempt || !m.board) return
        } else {
          if (
            m.key !== key ||
            typeof m.seat !== 'string' ||
            s.ready ||
            (s.seat && s.seat !== m.seat)
          ) {
            ch.close()
            return
          }
          s.guest = ch.peer
          s.seat = m.seat
          s.names[1] = cleanName(m.name, 1)
        }
        s.channel = ch
        if (!side) {
          if (!net) begin(s)
          else {
            s.ready = true
            draw()
          }
          snapshot()
        }
      }
      last = Date.now()
      if (m.leave) {
        cleanup()
        return roomMenu('Your opponent left the game.')
      }
      if (m.ping) {
        if (Number.isSafeInteger(m.ping)) ch.send({ pong: m.ping })
        return
      }
      if (m.pong !== undefined) {
        if (s.pingAt && m.pong === s.pingAt) {
          s.rtt = Math.max(0, Date.now() - s.pingAt)
          s.pingAt = null
          updateHealth()
        }
        return
      }
      if (m.reaction !== undefined) {
        showEmoji(m.reaction, false)
        return
      }
      if (side) return receiveBoard(s, m)
      if (!s.ready || m.round !== s.round) return
      if (m.again && end) {
        s.votes[1] = true
        checkVotes()
      } else if (
        !end &&
        turn() === 1 &&
        m.n === moves.length &&
        Number.isInteger(m.column) &&
        grid[m.column]?.length < 6
      )
        onlineMove(m.column)
    })
    function broken() {
      if (lobby !== s) return
      if (ch === s.channel) lost()
      else if (side && ch === s.attempt && !s.ready) {
        if (ch.peerConnection?.remoteDescription) answered = true
        retryAt = Date.now() + 1500
      }
    }
    ch.on('close', broken)
    ch.on('error', broken)
  }
  function lost() {
    if (!s.ready) return
    s.ready = false
    s.since = Date.now()
    s.tries = 0
    deadline = Date.now() + 60000
    s.channel = null
    retryAt = Date.now() + 2000
    draw()
  }
  function dial() {
    attempt = Date.now()
    const old = s.attempt
    s.attempt = null
    old?.close()
    retryAt = Infinity
    try {
      s.attempt = peer.connect('four-' + id, { reliable: true, serialization: 'json' })
      if (!s.attempt) return showFailure('F05')
    } catch {
      return showFailure('F05')
    }
    if (!net) note.textContent = s.tries
      ? 'Retrying the direct connection… Attempt ' + (s.tries + 1)
      : 'Contacting the host… Keep both games on screen.'
    wire(s.attempt)
  }
  peer.on('connection', (ch) => (side ? ch.close() : wire(ch)))
  peer.on('open', () => {
    if (lobby !== s || s.ready) return
    if (s.opened || net) {
      if (!side && !net) waitingText()
      if (side && !s.attempt?.open && !s.attempt?.peerConnection?.remoteDescription) dial()
      return
    }
    s.opened = true
    if (side) {
      deadline = Date.now() + 45000
      return dial()
    }
    deadline = Date.now() + 900000
    const url = new URL('./', location.href).href + '#play=' + id + '.' + key
    byId('link').value = url
    byId('link').hidden = true
    const qr = qrcode(0, 'M')
    qr.addData(url)
    qr.make()
    byId('qr').innerHTML = qr.createSvgTag(4, 16)
    byId('waiting').hidden = false
    waitingText()
  })
  peer.on('error', (err) => {
    if (lobby !== s || s.ready) return
    if (err.type === 'browser-incompatible') return showFailure('F02')
    if (err.type === 'peer-unavailable' && side && !s.attempt?.peerConnection?.remoteDescription) {
      if (!net)
        note.textContent = 'Host unavailable. Retrying… Ask them to bring the game back on screen.'
      s.unavailable = true
      retryAt = Date.now() + 3000
    }
  })
  peer.on('disconnected', () => {
    if (lobby === s && !net)
      note.textContent = 'Lost contact with the connection service. Reconnecting…'
  })

  function checkConnection() {
    if (lobby !== s) return
    const now = Date.now()
    const ch = s.attempt
    const responded = !!(ch?.open || ch?.peerConnection?.remoteDescription)
    if (responded) answered = true
    if (!s.ready && now >= deadline) {
      if (!navigator.onLine) return showFailure('F01')
      if (net) return showFailure('F10')
      if (!s.opened || !peer.open) return showFailure('F05')
      if (!side) return showFailure('F09')
      if (s.reached || ch?.open) return showFailure('F08')
      if (answered) return showFailure('F07')
      return showFailure(s.unavailable ? 'F12' : 'F06')
    }
    if (peer.destroyed && !s.ready) return showFailure('F05')
    if (peer.disconnected && !peer.destroyed) {
      try {
        peer.reconnect()
      } catch {}
    }
    if (s.ready) {
      if (!s.channel?.open || now - last > 16000) lost()
      else {
        s.pingAt = now
        s.channel.send({ ping: now })
      }
      return
    }
    if (!peer.open) return
    if (s.probe) inspectRoutes(s, s.probe)
    if (!side) {
      if (!net && hostCheckUntil > now && !s.probe?.open)
        note.textContent = 'Checking the direct connection… ' +
          Math.ceil((hostCheckUntil - now) / 1000) + 's left. Keep this screen visible.'
      if (!net && hostCheckUntil && now >= hostCheckUntil) {
        hostCheckUntil = 0
        showFailure('F11', 0, true)
      }
      return
    }
    // Give slow routes 36 seconds before one fresh round of candidate gathering.
    if (!net && !refreshed && responded && !ch.open && s.ice === 'checking' &&
        now - attempt >= 36000 && retryAt === Infinity) {
      refreshed = true
      deadline = now + 30000
      return dial()
    }
    if (now >= retryAt || (!responded && now - attempt >= 20000 && deadline - now >= 10000)) {
      dial()
      return
    }
    if (!net && !ch?.open) {
      const seconds = Math.ceil((deadline - now) / 1000)
      const stage = responded
        ? 'Host replied. Checking the direct connection'
        : retryAt < Infinity
          ? 'Waiting for the host to come back online'
          : 'Waiting for the host to reply'
      note.textContent = 'Attempt ' + s.tries + ' · ' + stage + '… ' + seconds + 's left. Keep both games on screen.'
    }
  }
  s.clock = setInterval(checkConnection, 2000)
}
if (inviteCode(location.href)) {
  byId('invite').value = location.href
  roomMenu(
    'Private invite · You play yellow. For best results, open this link in Safari or Chrome.',
  )
  byId('joinBox').open = true
  byId('joinBox').after(byId('create'))
}
