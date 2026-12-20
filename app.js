// app.js: ilanlar.json dosyasını okur ve ilanları kart olarak sayfaya basar.
// Sayfayı Live Server ile açın. file:// ile açılan sayfada fetch çalışmaz.

const ADRES = "ilanlar.json";
const $ = (secici) => document.querySelector(secici);

const ALAN_ADI = { "on-yuz": "Ön yüz", "arka-uc": "Arka uç", veri: "Veri", sistem: "Sistem" };

let ilanlar = [];
let listem = JSON.parse(localStorage.getItem("basvuracaklarim") || "[]");

function sayac() {
  $("#liste-sayisi").textContent = "Başvuracaklarım: " + listem.length;
}
sayac();

// Dört durum tek yerden yönetilir: yukleniyor, bos, hata, veri.
function durum(tur, mesaj) {
  $("#durum").dataset.durum = tur;
  $("#durum").textContent = mesaj;
}

// Bir ilan nesnesinden bir kart (<li>) üretir.
function kart(ilan) {
  const li = document.createElement("li");
  li.className = "kart";
  li.dataset.id = ilan.id;

  const baslik = document.createElement("h3");
  baslik.textContent = ilan.pozisyon;

  const firma = document.createElement("p");
  firma.textContent = `${ilan.firma} · ${ilan.sehir}`;

  const bilgi = document.createElement("p");
  bilgi.textContent = `${ALAN_ADI[ilan.alan] ?? ilan.alan} · ` +
    `${ilan.tur === "staj" ? "Staj" : "İş"} · son başvuru ${ilan.sonBasvuru}`;

  const aciklama = document.createElement("p");
  aciklama.textContent = ilan.aciklama;

  li.append(baslik, firma, bilgi, aciklama);
  const dugme = document.createElement("button");
  dugme.className = "basvur";
  dugmeYaz(dugme, ilan.id);
  li.append(dugme);
  return li;
}

// Verilen listeyi #ilanlar içine çizer ve durumu günceller.
function ciz(liste) {
  $("#ilanlar").replaceChildren(...liste.map(kart));
  if (liste.length === 0) durum("bos", "Gösterilecek ilan yok.");
  else durum("veri", `${liste.length} ilan`);
}

function dugmeYaz(dugme, id) {
  const kayitli = listem.includes(id);
  dugme.textContent = kayitli ? "Listemden çıkar" : "Listeme ekle";
  dugme.setAttribute("aria-pressed", kayitli);
}

$("#ilanlar").addEventListener("click", function (olay) {
  const dugme = olay.target.closest(".basvur");
  if (!dugme) return;
  const id = Number(dugme.closest("li").dataset.id);
  if (listem.includes(id)) listem = listem.filter(no => no !== id);
  else listem.push(id);
  localStorage.setItem("basvuracaklarim", JSON.stringify(listem));
  dugmeYaz(dugme, id);
  sayac();
});

function suz() {
  const alan = $("#alan").value;
  const arama = $("#arama").value.trim().toLocaleLowerCase("tr");
  const sonuc = ilanlar.filter(ilan => {
    const pozisyon = ilan.pozisyon.toLocaleLowerCase("tr");
    const firma = ilan.firma.toLocaleLowerCase("tr");
    return (!alan || alan === ilan.alan) &&
      (pozisyon.includes(arama) || firma.includes(arama));
  });
  ciz(sonuc);
}

async function baslat() {
  durum("yukleniyor", "İlanlar yükleniyor…");
  try {
    const yanit = await fetch(ADRES);

    if (!yanit.ok) throw new Error("HTTP " + yanit.status);
    ilanlar = await yanit.json();

    suz();
    $("#arama").addEventListener("input", suz);
    $("#alan").addEventListener("change", suz);
  } catch (hata) {
    durum("hata", "İlanlar yüklenemedi: " + hata.message);
  }
}

baslat();
