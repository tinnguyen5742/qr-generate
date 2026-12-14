<script setup>
import { computed, ref, watch } from 'vue'
import QRCode from 'qrcode'

const tabs = [
  { id: 'web', icon: '▣', label: 'TRANG WEB' },
  { id: 'contact', icon: '▤', label: 'THẺ DANH THIẾP ĐIỆN TỬ' },
  { id: 'text', icon: '▤', label: 'VĂN BẢN' },
  { id: 'wifi', icon: '▧', label: 'WIFI' },
  { id: 'pdf', icon: '▧', label: 'PDF' },
  { id: 'app', icon: 'Ⓐ', label: 'CỬA HÀNG ỨNG DỤNG' },
]
const activeTab = ref('text')
const values = ref({ web: '', text: '', wifiName: '', wifiPassword: '', wifiSecurity: 'WPA', contactName: '', contactPhone: '', contactEmail: '', pdf: '', app: '' })
const tracking = ref(true)
const frame = ref('square')
const color = ref('#14274b')
const background = ref('#ffffff')
const qrData = ref('')
const qrImage = ref('')
const notice = ref('')
let noticeTimer

const encodedValue = computed(() => {
  const v = values.value
  switch (activeTab.value) {
    case 'web': return v.web.trim() ? (/^https?:\/\//i.test(v.web.trim()) ? v.web.trim() : `https://${v.web.trim()}`) : ''
    case 'wifi': return v.wifiName.trim() ? `WIFI:T:${v.wifiSecurity};S:${v.wifiName};P:${v.wifiPassword};;` : ''
    case 'contact': return v.contactName.trim() ? `BEGIN:VCARD\nVERSION:3.0\nFN:${v.contactName}\nTEL:${v.contactPhone}\nEMAIL:${v.contactEmail}\nEND:VCARD` : ''
    case 'pdf': return v.pdf.trim()
    case 'app': return v.app.trim()
    default: return v.text.trim()
  }
})

watch([encodedValue, color, background], async ([value]) => {
  qrData.value = value
  if (!value) { qrImage.value = ''; return }
  try {
    qrImage.value = await QRCode.toDataURL(value, { width: 320, margin: 2, errorCorrectionLevel: 'H', color: { dark: color.value, light: background.value } })
  } catch { qrImage.value = '' }
}, { immediate: true })

function showNotice(message) {
  notice.value = message
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => { notice.value = '' }, 2500)
}
function downloadQr() {
  if (!qrImage.value) return showNotice('Nhập nội dung để tạo mã QR nhé.')
  const link = document.createElement('a')
  link.href = qrImage.value
  link.download = 'ma-qr.png'
  link.click()
}
async function copyQr() {
  if (!qrImage.value) return showNotice('Nhập nội dung để tạo mã QR nhé.')
  try {
    const blob = await (await fetch(qrImage.value)).blob()
    await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })])
    showNotice('Đã sao chép mã QR!')
  } catch { showNotice('Trình duyệt chưa hỗ trợ sao chép ảnh QR.') }
}
</script>

<template>
  <main class="page-shell">
    <h1>Tạo và tùy chỉnh mã QR chỉ trong vài giây!</h1>
    <section class="generator">
      <nav class="tabs" aria-label="Loại mã QR">
        <button v-for="tab in tabs" :key="tab.id" :class="['tab', { active: activeTab === tab.id }]" @click="activeTab = tab.id">
          <span class="tab-icon">{{ tab.icon }}</span>{{ tab.label }}
        </button>
      </nav>
      <div class="workspace">
        <div class="editor">
          <section class="card content-card">
            <div class="card-heading"><h2>NỘI DUNG</h2><span class="chevron">⌃</span></div>
            <div v-if="activeTab === 'text'" class="field">
              <label for="text">NHẬP VĂN BẢN CỦA BẠN</label>
              <textarea id="text" v-model="values.text" rows="2" placeholder=""></textarea>
              <small>Mã QR của bạn sẽ được tạo tự động</small>
            </div>
            <div v-else-if="activeTab === 'web'" class="field">
              <label for="web">ĐƯỜNG DẪN TRANG WEB</label><input id="web" v-model="values.web" type="url" placeholder="https://example.com" />
              <small>Nhập địa chỉ trang web bạn muốn chia sẻ</small>
            </div>
            <div v-else-if="activeTab === 'wifi'" class="field two-fields">
              <label for="wifi-name">TÊN MẠNG WIFI</label><input id="wifi-name" v-model="values.wifiName" placeholder="Tên WiFi (SSID)" />
              <label for="wifi-password">MẬT KHẨU</label><input id="wifi-password" v-model="values.wifiPassword" type="password" placeholder="Mật khẩu WiFi" />
              <label for="wifi-security">BẢO MẬT</label><select id="wifi-security" v-model="values.wifiSecurity"><option>WPA</option><option>WEP</option><option>nopass</option></select>
            </div>
            <div v-else-if="activeTab === 'contact'" class="field two-fields">
              <label for="contact-name">HỌ VÀ TÊN</label><input id="contact-name" v-model="values.contactName" placeholder="Nguyễn Văn A" />
              <label for="contact-phone">SỐ ĐIỆN THOẠI</label><input id="contact-phone" v-model="values.contactPhone" placeholder="0123 456 789" />
              <label for="contact-email">EMAIL</label><input id="contact-email" v-model="values.contactEmail" type="email" placeholder="email@example.com" />
            </div>
            <div v-else class="field">
              <label :for="activeTab">{{ activeTab === 'pdf' ? 'ĐƯỜNG DẪN TỆP PDF' : 'ĐƯỜNG DẪN ỨNG DỤNG' }}</label>
              <input :id="activeTab" v-model="values[activeTab]" :placeholder="activeTab === 'pdf' ? 'https://example.com/tai-lieu.pdf' : 'https://example.com/ung-dung'" />
              <small>Mã QR sẽ mở đường dẫn bạn cung cấp</small>
            </div>
            <label class="tracking"><input v-model="tracking" type="checkbox" /><span class="switch"></span><span>Theo dõi quét</span></label>
          </section>

          <section class="card design-card">
            <div class="card-heading"><h2>THIẾT KẾ</h2><span class="chevron">⌃</span></div>
            <div class="design-options">
              <label>Khung<select v-model="frame"><option value="square">Vuông</option><option value="rounded">Bo tròn</option></select></label>
              <label>Biểu Trưng<input class="file-input" type="file" accept="image/*" @change="showNotice('Tính năng thêm biểu trưng sẽ sớm có mặt.')" /></label>
              <label>Màu Sắc &amp; Hình Dạng<span class="color-row"><input v-model="color" type="color" aria-label="Màu mã QR" /><input v-model="background" type="color" aria-label="Màu nền" /></span></label>
            </div>
          </section>
        </div>
        <aside class="preview">
          <div :class="['qr-frame', frame]">
            <img v-if="qrImage" :src="qrImage" alt="Mã QR được tạo" />
            <div v-else class="empty-qr" aria-label="Bản xem trước mã QR"><i></i><i></i><i></i><span></span></div>
          </div>
          <div class="actions">
            <button class="download" @click="downloadQr"><span>⇩</span> TẢI XUỐNG PNG</button>
            <button class="copy" aria-label="Sao chép mã QR" @click="copyQr">⤓</button>
          </div>
          <p class="preview-hint">{{ qrData ? 'Quét thử để xem nội dung mã QR' : 'Mã QR sẽ xuất hiện tại đây' }}</p>
        </aside>
      </div>
    </section>
    <Transition name="toast"><div v-if="notice" class="toast" role="status">{{ notice }}</div></Transition>
    <footer>Tạo mã QR nhanh chóng, miễn phí và riêng tư.</footer>
  </main>
</template>
