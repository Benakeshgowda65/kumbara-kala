// ─────────────────────────────────────────
// KUMBARA-KALA — Main JavaScript
// ─────────────────────────────────────────

// Clay item emojis for display
const ITEM_EMOJIS = {
  utensil:  '🏺',
  cookware: '🫕',
  lamp:     '🪔',
  decor:    '🌸'
}

// ─────────────────────────────────────────
// CATALOG — Load & Render Gallery
// ─────────────────────────────────────────
async function loadCatalog() {
  const grid = document.getElementById('galleryGrid')
  if (!grid) return

  try {
    const res  = await fetch('/api/catalog')
    const data = await res.json()

    window.allItems = data.items
    renderGallery(data.items)

  } catch (err) {
    grid.innerHTML = `
      <div style="text-align:center; color:#8B4513; padding:40px; grid-column:1/-1">
        ⚠️ Could not load catalog. Make sure Flask is running.
      </div>`
  }
}

// ─────────────────────────────────────────
// RENDER GALLERY CARDS
// ─────────────────────────────────────────
function renderGallery(items) {
  const grid = document.getElementById('galleryGrid')
  if (!grid) return

  if (items.length === 0) {
    grid.innerHTML = `
      <div style="text-align:center; color:#8B4513; padding:40px; grid-column:1/-1">
        No items found.
      </div>`
    return
  }

  grid.innerHTML = items.map(item => `
    <div class="gallery-card" data-type="${item.type}">
      <div class="gallery-card-image">
        ${ITEM_EMOJIS[item.type] || '🏺'}
      </div>
      <div class="gallery-card-body">
        <div class="gallery-card-name">${item.name}</div>
        <div class="gallery-card-desc">${item.description}</div>
        <div class="gallery-card-benefits">
          ${item.benefits.map(b => `
            <span class="benefit-tag">✅ ${b}</span>
          `).join('')}
        </div>
        <div class="gallery-card-footer">
          <span class="gallery-card-price">${item.price}</span>
          <a href="/generator?item=${encodeURIComponent(item.name)}&type=${item.type}"
             class="gallery-card-btn">
            Generate Story ✨
          </a>
        </div>
      </div>
    </div>
  `).join('')
}

// ─────────────────────────────────────────
// FILTER CATALOG BY TYPE
// ─────────────────────────────────────────
function filterItems(type) {
  // Update active button
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.classList.remove('active')
  })
  event.target.classList.add('active')

  // Filter items
  const filtered = type === 'all'
    ? window.allItems
    : window.allItems.filter(i => i.type === type)

  renderGallery(filtered)
}

// ─────────────────────────────────────────
// GENERATOR — Pre-fill from URL params
// ─────────────────────────────────────────
function prefillFromURL() {
  const params   = new URLSearchParams(window.location.search)
  const itemName = params.get('item')
  const itemType = params.get('type')

  if (itemName) {
    const select = document.getElementById('itemSelect')
    if (select) {
      Array.from(select.options).forEach(opt => {
        if (opt.value === itemName) {
          opt.selected = true
        }
      })
    }
  }
}

// ─────────────────────────────────────────
// UPDATE ITEM TYPE (hidden field)
// ─────────────────────────────────────────
function updateItemType() {
  const select = document.getElementById('itemSelect')
  if (!select) return
  const selected = select.options[select.selectedIndex]
  window.selectedItemType = selected?.dataset?.type || 'utensil'
}

// ─────────────────────────────────────────
// GENERATE STORY — Call Flask API
// ─────────────────────────────────────────
async function generateStory() {
  const itemName    = document.getElementById('itemSelect')?.value
  const artisanName = document.getElementById('artisanName')?.value
  const village     = document.getElementById('village')?.value
  const phone       = document.getElementById('phone')?.value

  // Validation
  if (!itemName) {
    alert('⚠️ Please select a clay item first!')
    return
  }
  if (!artisanName.trim()) {
    alert('⚠️ Please enter the artisan name!')
    return
  }
  if (!village.trim()) {
    alert('⚠️ Please enter the village/district!')
    return
  }

  // Show loading state
  const btn     = document.getElementById('generateBtnText')
  const btnElem = btn.closest('button')
  btn.innerHTML = '<span class="spinner"></span> Generating...'
  btnElem.disabled = true

  try {
    const res = await fetch('/api/generate-story', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        item_name:    itemName,
        item_type:    window.selectedItemType || 'utensil',
        artisan_name: artisanName,
        village:      village
      })
    })

    const data = await res.json()

    if (data.success) {
      displayCard(data.story, itemName, artisanName, village, phone)
      // Save for canvas download
      window.currentCard = {
        story:       data.story,
        item_name:   itemName,
        artisan_name: artisanName,
        village:     village,
        phone:       phone
      }
    } else {
      alert('❌ Error: ' + (data.error || 'Something went wrong'))
    }

  } catch (err) {
    alert('❌ Could not connect to server. Is Flask running?')
    console.error(err)
  } finally {
    btn.innerHTML   = '✨ Generate Story Card'
    btnElem.disabled = false
  }
}

// ─────────────────────────────────────────
// DISPLAY CARD IN PREVIEW
// ─────────────────────────────────────────
function displayCard(story, itemName, artisanName, village, phone) {
  // Hide placeholder, show card content
  document.getElementById('cardPlaceholder').style.display = 'none'
  const content = document.getElementById('cardContent')
  content.style.display = 'block'

  // Fill card fields
  document.getElementById('cardItemName').textContent  = itemName.toUpperCase()
  document.getElementById('cardHeadline').textContent  = story.headline
  document.getElementById('cardBenefit1').textContent  = story.benefit1
  document.getElementById('cardBenefit2').textContent  = story.benefit2
  document.getElementById('cardHeritage').textContent  = story.heritage
  document.getElementById('cardCta').textContent       = story.cta
  document.getElementById('cardArtisanName').textContent = '👨‍🎨 ' + artisanName
  document.getElementById('cardPhone').textContent     = phone ? '📞 ' + phone : ''

  // Show action buttons
  document.getElementById('cardActions').style.display = 'flex'

  // Smooth scroll to card
  document.getElementById('benefitCard').scrollIntoView({
    behavior: 'smooth',
    block:    'center'
  })
}

// ─────────────────────────────────────────
// WHATSAPP SHARE
// ─────────────────────────────────────────
function shareWhatsApp() {
  const card = window.currentCard
  if (!card) return

  const msg = `
🏺 *Kumbara-Kala — Clay Heritage*

🎯 *${card.story.headline}*

✅ ${card.story.benefit1}
✅ ${card.story.benefit2}

🌿 ${card.story.heritage}

👉 ${card.story.cta}

👨‍🎨 Made by: *${card.artisan_name}*
📍 From: ${card.village}
${card.phone ? '📞 Contact: ' + card.phone : ''}

_Kumbara-Kala — Preserving Karnataka's Clay Heritage_ 🏺
  `.trim()

  const url = 'https://wa.me/?text=' + encodeURIComponent(msg)
  window.open(url, '_blank')
}

// ─────────────────────────────────────────
// ARTISAN — Load Profile
// ─────────────────────────────────────────
async function loadArtisan() {
  const nameEl     = document.getElementById('displayName')
  if (!nameEl) return

  try {
    const res     = await fetch('/api/get-artisan')
    const artisan = await res.json()

    if (artisan.name) {
      document.getElementById('displayName').textContent      = artisan.name
      document.getElementById('displayVillage').textContent   = artisan.village || 'Karnataka'
      document.getElementById('displaySpecialty').textContent = 'Specialty: ' + (artisan.specialty || 'Clay Pottery')
      document.getElementById('displayExp').textContent       = 'Experience: ' + (artisan.experience || '--') + ' years'
      document.getElementById('displayPhone').textContent     = '📞 ' + (artisan.phone || '--')

      // Pre-fill form
      document.getElementById('artisanNameInput').value      = artisan.name      || ''
      document.getElementById('artisanPhoneInput').value     = artisan.phone     || ''
      document.getElementById('artisanVillageInput').value   = artisan.village   || ''
      document.getElementById('artisanExpInput').value       = artisan.experience|| ''
      document.getElementById('artisanSpecialtyInput').value = artisan.specialty || ''
    }

  } catch (err) {
    console.error('Could not load artisan profile', err)
  }
}

// ─────────────────────────────────────────
// ARTISAN — Save Profile
// ─────────────────────────────────────────
async function saveArtisan() {
  const name      = document.getElementById('artisanNameInput')?.value.trim()
  const phone     = document.getElementById('artisanPhoneInput')?.value.trim()
  const village   = document.getElementById('artisanVillageInput')?.value.trim()
  const experience= document.getElementById('artisanExpInput')?.value.trim()
  const specialty = document.getElementById('artisanSpecialtyInput')?.value.trim()

  if (!name) {
    alert('⚠️ Please enter your name!')
    return
  }

  try {
    const res = await fetch('/api/save-artisan', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, phone, village, experience, specialty })
    })

    const data = await res.json()

    if (data.success) {
      // Update profile card live
      document.getElementById('displayName').textContent      = name
      document.getElementById('displayVillage').textContent   = village || 'Karnataka'
      document.getElementById('displaySpecialty').textContent = 'Specialty: ' + (specialty || 'Clay Pottery')
      document.getElementById('displayExp').textContent       = 'Experience: ' + (experience || '--') + ' years'
      document.getElementById('displayPhone').textContent     = '📞 ' + (phone || '--')

      // Show success message
      const msg = document.getElementById('saveMsg')
      msg.style.display = 'block'
      setTimeout(() => msg.style.display = 'none', 3000)
    }

  } catch (err) {
    alert('❌ Could not save profile')
    console.error(err)
  }
}

// ─────────────────────────────────────────
// LOADING SCREEN LOGIC
// ─────────────────────────────────────────
function hideLoadingScreen() {
  const loadingScreen = document.getElementById('loadingScreen')
  const loadBar = document.getElementById('loadBar')
  
  if (loadingScreen && loadBar) {
    let progress = 0
    const interval = setInterval(() => {
      progress += Math.random() * 40
      if (progress >= 100) {
        progress = 100
        clearInterval(interval)
        loadBar.style.width = progress + '%'
        setTimeout(() => {
          loadingScreen.style.opacity = '0'
          setTimeout(() => {
            loadingScreen.style.display = 'none'
          }, 600)
        }, 300)
      } else {
        loadBar.style.width = progress + '%'
      }
    }, 50)
  } else if (loadingScreen) {
    loadingScreen.style.opacity = '0'
    setTimeout(() => { loadingScreen.style.display = 'none' }, 600)
  }
}

// ─────────────────────────────────────────
// INIT — Run on page load
// ─────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  hideLoadingScreen()
  loadCatalog()
  prefillFromURL()
  loadArtisan()
})