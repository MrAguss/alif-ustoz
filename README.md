# Alif Ustoz — Arab Tilini Noldan O'rganish

Noutbukka ortiqcha yuk tushirmaydigan, **RAM da tezkor ishlaydigan**, 28 ta arab harfini noldan o'rgatuvchi shaxsiy web ilova.

## Imkoniyatlar
- **28 ta harf bazasi**: 4 xil shakl (alohida, boshida, o'rtasida, oxirida), ulanish turlari (6 ta qaysar harf), yo'g'on/ingichka (`tafxim` / `tarqiq`), `shamsiyya` / `qamariyya`, maxraj va misollar.
- **Jonli yozish namoyishi**: Daftarga qarab yozish uchun tez/sekin animatsiya, siqilgan `WebP` chizmalar, `MP4` videolar va `MP3` talaffuz audiolari.
- **14 kunlik reja va 3–4 kunlik testlar**: Kunlik vazifalar, *"Daftarda yozdim / Epladim ✓"* belgilash va statistika.
- **RAM + Groq Gibrid AI Ustoz**: Bepul Groq API kaliti ulanganda savol-javoblarni keshga saqlab o'rganadi; limit tugaganda yoki internetsiz holatda mahalliy RAM ustoz javob beradi.

## O'z kompyuteringizda ishga tushirish

```bash
git clone https://github.com/MrAguss/alif-ustoz.git
cd alif-ustoz
npm install
npm run build
node server/proxy.mjs
```

So'ngra brauzeringizda `http://127.0.0.1:5173` manzilini oching.
