/* ==========================================================================
   galeri.js — Otomatik fotoğraf galerisi + lightbox
   --------------------------------------------------------------------------
   NASIL ÇALIŞIR?
   1) Fotoğraflar "galeri" klasöründe 1.jpg, 2.jpg, 3.jpg ... diye durur.
   2) Kod 1.jpg'den başlayarak sırayla dener: bulduğu her fotoğrafı sayfaya
      ekler, bulamadığı ilk numarada durur.
   3) Yeni fotoğraf eklemek için galeri klasörüne bir sonraki numarayla
      (örneğin 11.jpg) koyman yeterli. HTML'e dokunmana gerek yok.

   DİKKAT EDİLECEK 2 KURAL
   - Numaralarda boşluk olmasın. 5.jpg yoksa 6.jpg ve sonrası görünmez.
   - Uzantı küçük harfle ".jpg" olsun. "11.JPG" veya "11.jpeg" görünmez.
     (İnternet sunucuları büyük-küçük harfi ayırır.)
   ========================================================================== */


/* --------------------------------------------------------------------------
   AYARLAR: gerekirse yalnızca burayı değiştir
   -------------------------------------------------------------------------- */
const AYARLAR = {
  klasor: "galeri/",   // fotoğrafların bulunduğu klasör
  uzanti: ".jpg",      // fotoğrafların uzantısı
  enFazla: 500         // güvenlik sınırı: en fazla kaç fotoğraf aranacak
};

/* --------------------------------------------------------------------------
   FOTOĞRAF BAŞLIKLARI (isteğe bağlı)
   Numara: "Başlık" biçiminde yaz. Başlık yazmadığın fotoğraflar
   "Fotoğraf 11" gibi görünür. Yeni satır eklerken öncekinin sonuna virgül koy.
   -------------------------------------------------------------------------- */
const BASLIKLAR = {
  1: "Şavşat Karagöl'de yansıma",
  2: "Hüser Yaylası'nda bulutların üstünde gün batımı",
  3: "Zilkale ve Kaçkar zirveleri",
  4: "Borçka Karagöl",
  5: "Hüser Yaylası'nda bulut denizi",
  6: "Elevit Yaylası",
  7: "Gürleyik Şelalesi",
  8: "Kaçkar Dağları'nda kızıl çatılı yayla evi",
  9: "Kaçkar Dağları'nda karlı zirveler",
  10: "Kaçkar Dağları'nda yayla yolu"
};


/* --------------------------------------------------------------------------
   SAYFADAKİ ÖĞELER (galeri.html içindeki id'ler)
   -------------------------------------------------------------------------- */
const izgara = document.getElementById("galeriIzgara");
const bilgi = document.getElementById("galeriBilgi");
const lightbox = document.getElementById("lightbox");
const lbResim = document.getElementById("lbResim");
const lbYazi = document.getElementById("lbYazi");
const lbSayac = document.getElementById("lbSayac");
const lbKapat = document.getElementById("lbKapat");
const lbOnceki = document.getElementById("lbOnceki");
const lbSonraki = document.getElementById("lbSonraki");

const fotograflar = [];   // bulunan fotoğraflar: { yol, baslik }
let acikSira = 0;         // lightbox'ta açık olan fotoğrafın sırası
let sonTiklanan = null;   // lightbox kapanınca odağı geri vermek için


/* ==========================================================================
   1. BÖLÜM: FOTOĞRAFLARI OTOMATİK BULMA
   ========================================================================== */

function baslikGetir(numara) {
  return BASLIKLAR[numara] || "Fotoğraf " + numara;
}

// Verilen numaradaki fotoğrafı dener. Varsa ekler ve bir sonrakine geçer.
function fotografiDene(numara) {
  if (numara > AYARLAR.enFazla) {
    yuklemeBitti();
    return;
  }

  const yol = AYARLAR.klasor + numara + AYARLAR.uzanti;   // örn. "galeri/3.jpg"
  const deneme = new Image();

  deneme.onload = function () {        // fotoğraf bulundu
    kutuEkle(yol, baslikGetir(numara));
    fotografiDene(numara + 1);         // sıradakini dene
  };

  deneme.onerror = function () {       // fotoğraf yok: arama burada biter
    yuklemeBitti();
  };

  deneme.src = yol;
}

// Galeriye bir fotoğraf kutusu ekler
function kutuEkle(yol, baslik) {
  const sira = fotograflar.length;
  fotograflar.push({ yol: yol, baslik: baslik });

  const kutu = document.createElement("button");
  kutu.type = "button";
  kutu.className = "galeri-kutu";
  kutu.setAttribute("aria-label", baslik + " (büyütmek için tıkla)");

  const resim = document.createElement("img");
  resim.src = yol;
  resim.alt = baslik;
  resim.loading = "lazy";

  const yazi = document.createElement("span");
  yazi.className = "galeri-yazi";
  yazi.textContent = baslik;

  kutu.appendChild(resim);
  kutu.appendChild(yazi);

  kutu.addEventListener("click", function () {
    sonTiklanan = kutu;
    lightboxAc(sira);
  });

  izgara.appendChild(kutu);
}

// Arama bitince bilgi yazısını günceller
function yuklemeBitti() {
  if (fotograflar.length === 0) {
    bilgi.textContent = "Henüz fotoğraf yok. galeri klasörüne 1.jpg adıyla bir fotoğraf ekle.";
  } else {
    bilgi.textContent = fotograflar.length + " fotoğraf";
  }
}


/* ==========================================================================
   2. BÖLÜM: LIGHTBOX (büyük görünüm)
   ========================================================================== */

function goster(sira) {
  // Sona gelince başa, baştan geri gidince sona dön
  if (sira < 0) sira = fotograflar.length - 1;
  if (sira >= fotograflar.length) sira = 0;
  acikSira = sira;

  const foto = fotograflar[sira];
  lbResim.src = foto.yol;
  lbResim.alt = foto.baslik;
  lbYazi.textContent = foto.baslik;
  lbSayac.textContent = (sira + 1) + " / " + fotograflar.length;
}

function lightboxAc(sira) {
  goster(sira);
  lightbox.classList.add("acik");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.classList.add("kaydirma-yok");   // arkadaki sayfa kaymasın
  lbKapat.focus();
}

function lightboxKapat() {
  lightbox.classList.remove("acik");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.classList.remove("kaydirma-yok");
  if (sonTiklanan) sonTiklanan.focus();          // odak tıklanan fotoğrafa döner
}

function sonraki() { goster(acikSira + 1); }
function onceki() { goster(acikSira - 1); }

// Butonlar
lbKapat.addEventListener("click", lightboxKapat);
lbSonraki.addEventListener("click", sonraki);
lbOnceki.addEventListener("click", onceki);

// Fotoğrafın dışındaki karanlık alana tıklanınca kapansın
lightbox.addEventListener("click", function (olay) {
  if (olay.target === lightbox) lightboxKapat();
});

// Klavye: Esc kapatır, ← → gezdirir
document.addEventListener("keydown", function (olay) {
  if (!lightbox.classList.contains("acik")) return;
  if (olay.key === "Escape") lightboxKapat();
  if (olay.key === "ArrowRight") sonraki();
  if (olay.key === "ArrowLeft") onceki();
});

// Telefonda parmakla sağa-sola kaydırma
let dokunmaBasi = null;
lightbox.addEventListener("touchstart", function (olay) {
  dokunmaBasi = olay.changedTouches[0].clientX;
}, { passive: true });

lightbox.addEventListener("touchend", function (olay) {
  if (dokunmaBasi === null) return;
  const fark = olay.changedTouches[0].clientX - dokunmaBasi;
  if (fark < -50) sonraki();   // sola kaydırma
  if (fark > 50) onceki();     // sağa kaydırma
  dokunmaBasi = null;
});


/* ==========================================================================
   BAŞLAT: 1.jpg'den aramaya başla
   ========================================================================== */
fotografiDene(1);
