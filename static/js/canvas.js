 // ─────────────────────────────────────────
// KUMBARA-KALA — Canvas Card Generator
// ─────────────────────────────────────────

function downloadCard() {
  const card = window.currentCard
  if (!card) {
    alert('⚠️ Please generate a story card first!')
    return
  }

  const canvas  = document.getElementById('cardCanvas')
  const ctx     = canvas.getContext('2d')

  // Card dimensions (WhatsApp friendly)
  canvas.width  = 800
  canvas.height = 1000

  // ── Background Gradient ──────────────────
  const bg = ctx.createLinearGradient(0, 0, 800, 1000)
  bg.addColorStop(0,   '#5C2E00')
  bg.addColorStop(0.5, '#8B4513')
  bg.addColorStop(1,   '#D2691E')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, 800, 1000)

  // ── Decorative Border ────────────────────
  ctx.strokeStyle = '#C9A84C'
  ctx.lineWidth   = 6
  ctx.strokeRect(20, 20, 760, 960)

  ctx.strokeStyle = 'rgba(201,168,76,0.3)'
  ctx.lineWidth   = 2
  ctx.strokeRect(32, 32, 736, 936)

  // ── Top Logo Bar ─────────────────────────
  ctx.fillStyle = 'rgba(0,0,0,0.2)'
  ctx.fillRect(20, 20, 760, 80)

  ctx.font      = 'bold 28px serif'
  ctx.fillStyle = '#F0D080'
  ctx.textAlign = 'left'
  ctx.fillText('🏺 Kumbara-Kala', 48, 72)

  ctx.font      = '18px sans-serif'
  ctx.fillStyle = 'rgba(240,208,128,0.7)'
  ctx.textAlign = 'right'
  ctx.fillText('ಕರ್ನಾಟಕ Heritage', 752, 72)

  // ── Big Emoji ────────────────────────────
  ctx.font      = '80px serif'
  ctx.textAlign = 'center'
  ctx.fillText('🏺', 400, 200)

  // ── Item Name ────────────────────────────
  ctx.font      = '500 20px sans-serif'
  ctx.fillStyle = 'rgba(255,255,255,0.6)'
  ctx.textAlign = 'center'
  ctx.fillText(card.item_name.toUpperCase(), 400, 250)

  // ── Divider ──────────────────────────────
  const divider = ctx.createLinearGradient(100, 0, 700, 0)
  divider.addColorStop(0,   'transparent')
  divider.addColorStop(0.5, '#C9A84C')
  divider.addColorStop(1,   'transparent')
  ctx.strokeStyle = divider
  ctx.lineWidth   = 1.5
  ctx.beginPath()
  ctx.moveTo(100, 270)
  ctx.lineTo(700, 270)
  ctx.stroke()

  // ── Headline ─────────────────────────────
  ctx.font      = 'bold 32px serif'
  ctx.fillStyle = '#F0D080'
  ctx.textAlign = 'center'
  wrapText(ctx, card.story.headline, 400, 330, 680, 42)

  // ── Benefits ─────────────────────────────
  ctx.fillStyle = 'rgba(255,255,255,0.15)'
  roundRect(ctx, 48, 400, 704, 200, 12)
  ctx.fill()

  ctx.font      = '20px sans-serif'
  ctx.fillStyle = 'rgba(255,255,255,0.9)'
  ctx.textAlign = 'left'
  ctx.fillText('✅  ' + card.story.benefit1, 72, 450)

  ctx.fillStyle = 'rgba(255,255,255,0.15)'
  ctx.fillRect(48, 470, 704, 1)

  ctx.fillStyle = 'rgba(255,255,255,0.9)'
  ctx.fillText('✅  ' + card.story.benefit2, 72, 560)

  // ── Heritage ─────────────────────────────
  ctx.font      = 'italic 19px serif'
  ctx.fillStyle = 'rgba(255,255,255,0.65)'
  ctx.textAlign = 'center'
  wrapText(ctx, '🌿 ' + card.story.heritage, 400, 650, 680, 28)

  // ── CTA Button ───────────────────────────
  ctx.fillStyle = '#C9A84C'
  roundRect(ctx, 250, 700, 300, 52, 26)
  ctx.fill()

  ctx.font      = 'bold 20px sans-serif'
  ctx.fillStyle = '#5C2E00'
  ctx.textAlign = 'center'
  ctx.fillText(card.story.cta, 400, 733)

  // ── Artisan Info ─────────────────────────
  ctx.fillStyle = 'rgba(0,0,0,0.25)'
  ctx.fillRect(20, 880, 760, 100)

  ctx.font      = 'bold 22px serif'
  ctx.fillStyle = '#F0D080'
  ctx.textAlign = 'left'
  ctx.fillText('👨‍🎨 ' + card.artisan_name, 48, 920)

  ctx.font      = '18px sans-serif'
  ctx.fillStyle = 'rgba(255,255,255,0.7)'
  ctx.fillText('📍 ' + card.village, 48, 955)

  if (card.phone) {
    ctx.textAlign = 'right'
    ctx.fillStyle = '#F0D080'
    ctx.fillText('📞 ' + card.phone, 752, 935)
  }

  // ── Download ─────────────────────────────
  const link    = document.createElement('a')
  link.download = `KumbaraKala_${card.item_name.replace(/\s+/g,'_')}.png`
  link.href     = canvas.toDataURL('image/png')
  link.click()
}

// ─────────────────────────────────────────
// HELPER — Wrap long text
// ─────────────────────────────────────────
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ')
  let line    = ''

  for (let i = 0; i < words.length; i++) {
    const testLine  = line + words[i] + ' '
    const metrics   = ctx.measureText(testLine)
    if (metrics.width > maxWidth && i > 0) {
      ctx.fillText(line, x, y)
      line = words[i] + ' '
      y   += lineHeight
    } else {
      line = testLine
    }
  }
  ctx.fillText(line, x, y)
}

// ─────────────────────────────────────────
// HELPER — Rounded Rectangle
// ─────────────────────────────────────────
function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.lineTo(x + width - radius, y)
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius)
  ctx.lineTo(x + width, y + height - radius)
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
  ctx.lineTo(x + radius, y + height)
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius)
  ctx.lineTo(x, y + radius)
  ctx.quadraticCurveTo(x, y, x + radius, y)
  ctx.closePath()
}
