# UTAK-ATIK
### Platform Pembelajaran Interaktif Struktur Atom

<img src="src/assets/utak-atik-tumbnail.png" alt="UTAK-ATIK Thumbnail"/>

UTAK-ATIK adalah platform pembelajaran berbasis web yang membantu siswa SMA kelas X memahami konsep dasar struktur atom melalui eksplorasi visual dan aktivitas interaktif.

## Gambaran Umum

Struktur atom merupakan konsep dasar kimia yang melibatkan partikel dan proses yang tidak dapat diamati secara langsung. UTAK-ATIK menghadirkan empat fitur untuk membantu siswa mengeksplorasi dan menerapkan konsep tersebut:

- **Table Learning** — Mengeksplorasi unsur dan informasi atomiknya melalui tabel periodik interaktif.
- **Atom Lab** — Memanipulasi proton, neutron, dan elektron untuk memahami komposisi atom.
- **Combine Challenge** — Menguji penerapan konsep struktur atom melalui tantangan interaktif.
- **Atom Battle** — Memperkuat pemahaman melalui latihan soal berbasis permainan.

## Latar Belakang

Struktur atom menjadi salah satu materi awal yang penting dalam pembelajaran kimia. Namun, konsepnya bersifat abstrak karena siswa perlu memahami partikel penyusun atom yang tidak dapat diamati secara langsung, sekaligus menghubungkan representasi visual, simbol unsur, dan informasi numerik.

Penelitian menunjukkan bahwa siswa dapat memiliki model mental yang tidak konsisten ketika memahami struktur atom ([Zarkadis et al., 2017](https://doi.org/10.1039/C7RP00135E)). Dalam pembelajaran kimia, kemampuan menghubungkan representasi makroskopik, submikroskopik, dan simbolik juga menjadi aspek penting dalam membangun pemahaman konsep ([Taber, 2013](https://doi.org/10.1039/C3RP00012E)).

Berangkat dari kebutuhan tersebut, UTAK-ATIK dikembangkan sebagai media pembelajaran interaktif yang memungkinkan siswa tidak hanya membaca informasi, tetapi juga mengeksplorasi dan berlatih memahami struktur atom.

## Tujuan Pengembangan

UTAK-ATIK bertujuan untuk:

1. Menyediakan media pembelajaran interaktif untuk mengenalkan konsep dasar struktur atom.
2. Membantu siswa memahami hubungan antara proton, neutron, elektron, nomor atom, dan nomor massa.
3. Memfasilitasi eksplorasi konsep unsur, isotop, dan ion melalui aktivitas interaktif.
4. Memberikan ruang latihan untuk menerapkan dan meninjau kembali konsep struktur atom.

## Fitur Utama

### Table Learning
<img src="src/assets/Table-Periodic.png" alt="Table Learning"/>
Menyajikan tabel periodik interaktif dengan fitur pencarian, kategori unsur, informasi atomik, dan representasi atom. Siswa dapat mengeksplorasi unsur dan membuka unsur yang dipilih di Atom Lab.

### Atom Lab
<img src="src/assets/Atom-Lab.png" alt="Atom Lab"/>
Memungkinkan siswa mengubah jumlah proton, neutron, dan elektron untuk mengamati perubahan komposisi serta representasi atom. Misi terbimbing memperkenalkan konsep identitas unsur, isotop, dan ion.

### Combine Challenge
<img src="src/assets/Combine-Challenge.png" alt="Combine Challenge"/>
Menghadirkan tantangan interaktif mengenai komposisi atom serta kombinasi unsur atau senyawa. Siswa menyelesaikan tantangan dan memperoleh umpan balik atas jawabannya.

### Atom Battle
<img src="src/assets/Atom-Battle.png" alt="Atom Battle"/>
Menyediakan latihan soal struktur atom dalam ronde singkat. Siswa memperoleh umpan balik, poin, dan indikator progres untuk membantu meninjau kembali materi.

## Teknologi yang Digunakan

| Logo | Teknologi | Kegunaan |
| :---: |---|---|
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg" width="48" height="48" alt="React" /> | React 19 | Membangun antarmuka dan komponen interaktif |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg" width="48" height="48" alt="React DOM" /> | React DOM 19 | Merender aplikasi React di browser |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/javascript/javascript-original.svg" width="48" height="48" alt="JavaScript" /> | JavaScript (ES Modules) dan JSX | Mengelola logika aplikasi dan komponen |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/vitejs/vitejs-original.svg" width="48" height="48" alt="Vite" /> | Vite 8 | Menyediakan lingkungan pengembangan dan proses build |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/css3/css3-original.svg" width="48" height="48" alt="CSS" /> | CSS | Mengatur tampilan dan tata letak |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/json/json-original.svg" width="48" height="48" alt="JSON" /> | JSON | Menyimpan data unsur, kategori, misi, tantangan, dan soal secara lokal |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/google/google-original.svg" width="48" height="48" alt="Google Fonts" /> | Plus Jakarta Sans | Tipografi antarmuka melalui Google Fonts |

Aplikasi berjalan di sisi klien (*client-side*) dengan data lokal berbasis JSON dan pengelolaan state pada aplikasi. Implementasi yang didokumentasikan belum menggunakan backend atau API eksternal.

## Referensi

1. N. Zarkadis, G. Papageorgiou, and D. Stamovlasis, “Studying the consistency between and within the student mental models for atomic structure,” *Chemistry Education Research and Practice*, vol. 18, pp. 893–902, 2017. [https://doi.org/10.1039/C7RP00135E](https://doi.org/10.1039/C7RP00135E).
2. K. S. Taber, “Revisiting the chemistry triplet: Drawing upon the nature of chemical knowledge and the psychology of learning to inform chemistry education,” *Chemistry Education Research and Practice*, vol. 14, no. 2, pp. 156–168, 2013. [https://doi.org/10.1039/C3RP00012E](https://doi.org/10.1039/C3RP00012E).