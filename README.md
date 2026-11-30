# Agus Setiawan — Portfolio

Portfolio dan CV Agus Setiawan, Chief Technology Officer PT Digital Mahadata Prima: aplikasi, web, AI, keamanan, jaringan, DevOps, dan riset.

## Live

https://agussang.github.io/

## Struktur

```
index.html            # kerangka SPA (router hash: #/, #/karya, #/riset, #/cv)
css/wwdc.css          # token dan primitif desain
css/site.css          # tata letak dan efek situs
js/app.js             # router, tampilan, efek
js/art.js             # ilustrasi generatif untuk pekerjaan tanpa antarmuka
data/projects.json    # daftar proyek
data/profile.json     # profil dan isi CV
assets/projects/      # satu tangkapan layar atau video per proyek
assets/cv/            # CV (HTML sumber dan PDF)
heker/                # komik "Kisah Si Heker Sial"
meowcraft/            # halaman lama
```

## Menjalankan lokal

HTML/CSS/JS murni, tanpa build. Data dimuat lewat `fetch`, jadi perlu server statis:

```bash
python3 -m http.server 4611
# buka http://localhost:4611/
```

## Menambah proyek

Tambahkan satu objek ke `data/projects.json` (slug, title, client, category, stack, year, summary, highlights, url, media) dan satu berkas media ke `assets/projects/`. Kategori: `aplikasi`, `web`, `ai`, `security`, `network`, `devops`, `research`. Tanpa `media`, kartu memakai ilustrasi generatif.

## CV

Sumber: `assets/cv/Agus-Setiawan-CV.html` (templat Photo Corporate dari [yanliudesign/resume-builder-skill](https://github.com/yanliudesign/resume-builder-skill), MIT). Cetak ke PDF A4 dari browser untuk memperbarui `Agus-Setiawan-CV.pdf`.
