# Panduan Pasang Custom Addons di `dimaskurniawan-dev/Baileys`

## 1. Ekstrak & Timpa File
Ekstrak isi ZIP ini ke folder `C:\Users\KING DIMAS\Downloads\Baileys` dan timpa file yang diminta:
- `src/Custom/addons.ts` (file baru)
- `src/index.ts`
- `src/Socket/messages-send.ts`

## 2. Build Ulang Baileys
Buka CMD di folder `Baileys`, lalu jalankan:
```cmd
npm run build
```

## 3. Pakai di `wa-eval-bot`
Buka CMD di folder `wa-eval-bot`, lalu jalankan:
```cmd
npm install ..\Baileys
```

## 4. Contoh Pemakaian (bisa langsung di `eval` `=>`)
```js
=> await sock.sendButtons(from, {
  title: 'Menu Bot',
  text: 'Pilih aksi di bawah:',
  footer: 'dimaskurniawan-dev/Baileys',
  buttons: [
    { type: 'reply', displayText: 'Cek Ping', id: '.ping' },
    { type: 'url', displayText: 'Buka GitHub', url: 'https://github.com/dimaskurniawan-dev/Baileys' },
    { type: 'copy', displayText: 'Salin Kode', copyCode: 'BAILEYS-700' }
  ]
})
```
