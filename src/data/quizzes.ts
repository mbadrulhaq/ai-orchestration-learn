import type { ModuleQuiz } from '@/types'

export const quizzes: Record<string, ModuleQuiz> = {
  'chatbot-faq': {
    moduleId: 'chatbot-faq',
    questions: [
      {
        id: 'cfaq-1',
        question: 'Apa tujuan utama dari AI klasifikasi intent dalam workflow chatbot?',
        options: [
          { id: 'A', text: 'Membuat chatbot terlihat lebih canggih di depan pelanggan' },
          { id: 'B', text: 'Menentukan jalur respons yang tepat sesuai jenis pesan pelanggan' },
          { id: 'C', text: 'Menghitung jumlah pesan yang masuk setiap hari' },
          { id: 'D', text: 'Menggantikan semua fungsi customer service manusia' },
        ],
        correctId: 'B',
        explanation: 'Klasifikasi intent mengidentifikasi apakah pesan adalah FAQ, komplain, atau booking — sehingga sistem bisa merespons dengan jalur yang tepat, bukan satu template untuk semua.',
      },
      {
        id: 'cfaq-2',
        question: 'Kapan chatbot sebaiknya melakukan eskalasi ke agen manusia?',
        options: [
          { id: 'A', text: 'Setiap 5 pesan sekali agar pelanggan merasa ada manusianya' },
          { id: 'B', text: 'Saat pelanggan mengirim pesan pertama kali' },
          { id: 'C', text: 'Saat intent tidak terdeteksi atau kasus terlalu kompleks untuk dijawab AI' },
          { id: 'D', text: 'Hanya di hari kerja, bukan akhir pekan' },
        ],
        correctId: 'C',
        explanation: 'Eskalasi terjadi saat AI tidak yakin dengan jawabannya (general intent) atau kasus sensitif seperti komplain berat — ini adalah "safety net" dalam orkestrasi yang baik.',
      },
      {
        id: 'cfaq-3',
        question: 'Apa fungsi node "Memori" dalam workflow chatbot?',
        options: [
          { id: 'A', text: 'Menyimpan username dan password pelanggan' },
          { id: 'B', text: 'Menyimpan konteks percakapan agar AI ingat riwayat interaksi sebelumnya' },
          { id: 'C', text: 'Merekam audio percakapan untuk audit' },
          { id: 'D', text: 'Mempercepat kecepatan respons chatbot' },
        ],
        correctId: 'B',
        explanation: 'Memori menyimpan konteks (tiket, riwayat komplain, dll.) sehingga di interaksi berikutnya AI tidak perlu tanya ulang dari awal — membuat pengalaman pelanggan jauh lebih baik.',
      },
      {
        id: 'cfaq-4',
        question: 'Node "Kondisi" (IF/ELSE) dalam orkestrasi chatbot digunakan untuk?',
        options: [
          { id: 'A', text: 'Mengirim email notifikasi ke semua tim' },
          { id: 'B', text: 'Menyimpan data pelanggan ke database' },
          { id: 'C', text: 'Membuat keputusan berbeda berdasarkan intent atau nilai tertentu' },
          { id: 'D', text: 'Membuat tampilan chat yang lebih menarik' },
        ],
        correctId: 'C',
        explanation: 'Node kondisi adalah percabangan logika: "IF intent = komplain, THEN eskalasi; ELSE jawab dari FAQ." Tanpa ini, semua pesan mendapat respons yang sama.',
      },
      {
        id: 'cfaq-5',
        question: 'Berapa persen pertanyaan bisnis yang biasanya bersifat berulang dan bisa diotomasi dengan FAQ chatbot?',
        options: [
          { id: 'A', text: 'Sekitar 20-30%' },
          { id: 'B', text: 'Sekitar 40-50%' },
          { id: 'C', text: 'Sekitar 60-70%' },
          { id: 'D', text: 'Sekitar 80% atau lebih' },
        ],
        correctId: 'D',
        explanation: 'Penelitian menunjukkan ~80% pertanyaan pelanggan adalah pertanyaan berulang (harga, pengiriman, stok, garansi). Ini yang membuat FAQ chatbot sangat efektif untuk bisnis.',
      },
    ],
  },

  'email-auto': {
    moduleId: 'email-auto',
    questions: [
      {
        id: 'email-1',
        question: 'Mengapa email bisnis perlu sistem klasifikasi otomatis?',
        options: [
          { id: 'A', text: 'Agar email bisa dikirim lebih cepat ke semua kontak' },
          { id: 'B', text: 'Agar setiap email direspons dengan template dan tim yang tepat sesuai jenisnya' },
          { id: 'C', text: 'Agar bisa menghapus email spam secara otomatis' },
          { id: 'D', text: 'Agar tampilan inbox terlihat lebih rapi' },
        ],
        correctId: 'B',
        explanation: 'Inquiry butuh katalog dan info produk; komplain butuh empati dan tiket; kemitraan butuh forward ke sales. Tanpa klasifikasi, semua email dibalas sama — tidak tepat sasaran.',
      },
      {
        id: 'email-2',
        question: 'Apa yang dimaksud dengan SLA dalam konteks email bisnis?',
        options: [
          { id: 'A', text: 'Software License Agreement — kontrak penggunaan software email' },
          { id: 'B', text: 'Social Lead Automation — sistem lead dari email' },
          { id: 'C', text: 'Service Level Agreement — batas waktu maksimal merespons email pelanggan' },
          { id: 'D', text: 'Spam List Algorithm — cara filter email masuk' },
        ],
        correctId: 'C',
        explanation: 'SLA adalah komitmen waktu respons. Misalnya: komplain harus dibalas dalam 2 jam, inquiry dalam 24 jam. Orkestrasi email membantu memenuhi SLA secara konsisten.',
      },
      {
        id: 'email-3',
        question: 'Kapan workflow email sebaiknya melibatkan "Human Review" sebelum kirim?',
        options: [
          { id: 'A', text: 'Untuk semua email tanpa terkecuali agar aman' },
          { id: 'B', text: 'Hanya untuk email yang dikirim di luar jam kerja' },
          { id: 'C', text: 'Untuk kasus sensitif seperti komplain berat atau email kemitraan bernilai tinggi' },
          { id: 'D', text: 'Hanya saat email berisi attachment' },
        ],
        correctId: 'C',
        explanation: 'Orkestrasi cerdas: inquiry rutin bisa kirim otomatis, tapi komplain dan kemitraan perlu review manusia sebentar. Ini menghemat waktu 90% sekaligus menjaga kualitas di kasus penting.',
      },
      {
        id: 'email-4',
        question: 'Bagaimana workflow email menentukan ke tim mana email harus di-route?',
        options: [
          { id: 'A', text: 'Berdasarkan ukuran attachment yang dilampirkan' },
          { id: 'B', text: 'Berdasarkan klasifikasi intent dan prioritas yang ditentukan AI' },
          { id: 'C', text: 'Secara acak untuk distribusi beban kerja yang merata' },
          { id: 'D', text: 'Berdasarkan jam email diterima' },
        ],
        correctId: 'B',
        explanation: 'AI mengklasifikasikan intent (inquiry → sales, komplain → CS, kemitraan → BD), lalu workflow secara otomatis route ke tim yang tepat — tidak ada email nyasar.',
      },
      {
        id: 'email-5',
        question: 'Keuntungan utama menggunakan "AI Draft + Human Review" dibandingkan tulis manual?',
        options: [
          { id: 'A', text: 'Tidak ada keuntungannya, manual lebih personal' },
          { id: 'B', text: 'AI draft selesai dalam detik, manusia hanya perlu review 30 detik, bukan tulis 10 menit' },
          { id: 'C', text: 'Mengurangi jumlah email yang perlu dibalas' },
          { id: 'D', text: 'Membuat email terlihat lebih formal' },
        ],
        correctId: 'B',
        explanation: 'Orkestrasi: AI buat draft (2 detik) → admin review & kirim (30 detik). Dibanding manual 10 menit per email. Untuk 50 email/hari, ini hemat 7+ jam kerja per hari.',
      },
    ],
  },

  'lead-capture': {
    moduleId: 'lead-capture',
    questions: [
      {
        id: 'lead-1',
        question: 'Apa tujuan utama dari lead scoring otomatis?',
        options: [
          { id: 'A', text: 'Menghapus lead yang tidak aktif dari database' },
          { id: 'B', text: 'Memprioritaskan lead berdasarkan kemungkinan mereka untuk membeli' },
          { id: 'C', text: 'Mengirim penawaran ke semua lead secara bersamaan' },
          { id: 'D', text: 'Menghitung total pendapatan yang dihasilkan setiap lead' },
        ],
        correctId: 'B',
        explanation: 'Lead scoring memberikan skor 0-100 pada setiap lead agar sales fokus ke yang paling likely convert — bukan buang waktu hubungi semua 100 lead dengan probabilitas beli berbeda-beda.',
      },
      {
        id: 'lead-2',
        question: 'Lead dengan skor ≥70 sebaiknya di-route ke mana?',
        options: [
          { id: 'A', text: 'Email nurture sequence selama 3 bulan dulu' },
          { id: 'B', text: 'Dimasukkan ke daftar tunggu dan di-follow up 30 hari lagi' },
          { id: 'C', text: 'Tim sales untuk follow-up langsung dan segera' },
          { id: 'D', text: 'Dikirim konten edukasi terlebih dahulu' },
        ],
        correctId: 'C',
        explanation: 'Skor ≥70 = "lead panas" yang memiliki budget, timeline cepat, dan tim besar. Detik itu juga sales harus dihubungi — menunda 24 jam bisa kehilangan lead ke kompetitor.',
      },
      {
        id: 'lead-3',
        question: 'Tiga faktor paling berpengaruh dalam menentukan kualitas lead adalah?',
        options: [
          { id: 'A', text: 'Usia, jenis kelamin, dan lokasi domisili' },
          { id: 'B', text: 'Budget yang disiapkan, timeline kebutuhan, dan ukuran tim/perusahaan' },
          { id: 'C', text: 'Browser yang digunakan, waktu kunjungan website, dan jumlah klik' },
          { id: 'D', text: 'Nama perusahaan, jabatan, dan nomor telepon' },
        ],
        correctId: 'B',
        explanation: 'Budget (kemampuan bayar), timeline (seberapa cepat butuh solusi), dan ukuran tim (potensi nilai deal) adalah 3 indikator terkuat kesiapan membeli. Ini yang ditanyakan AI dalam lead qualification.',
      },
      {
        id: 'lead-4',
        question: 'Apa itu "nurture sequence" dalam konteks lead capture?',
        options: [
          { id: 'A', text: 'Proses validasi nomor telepon dan email lead secara otomatis' },
          { id: 'B', text: 'Serangkaian email/konten terjadwal untuk membangun kepercayaan lead yang belum siap beli' },
          { id: 'C', text: 'Teknik cold-calling ke semua lead dalam database' },
          { id: 'D', text: 'Cara menghapus lead duplikat dari CRM' },
        ],
        correctId: 'B',
        explanation: 'Lead skor 40-69 (warm lead) belum siap beli, tapi punya potensi. Nurture sequence kirim konten nilai (tips, case study, webinar) secara otomatis selama beberapa minggu untuk membangun trust.',
      },
      {
        id: 'lead-5',
        question: 'Mengapa pertanyaan kualifikasi AI lebih efisien daripada sales telepon langsung ke semua lead?',
        options: [
          { id: 'A', text: 'AI lebih ramah dan tidak membuat lead merasa terganggu' },
          { id: 'B', text: 'AI bisa kualifikasi ratusan lead serentak 24/7, sales hanya hubungi yang sudah terbukti hot' },
          { id: 'C', text: 'Telepon lebih mahal daripada menggunakan AI' },
          { id: 'D', text: 'Sales tidak bisa menjawab pertanyaan teknis dari lead' },
        ],
        correctId: 'B',
        explanation: 'Orkestrasi AI kualifikasi 100 lead → hanya 15 lead panas yang diteruskan ke sales. Sales hemat 85% waktu, dan conversion naik karena fokus ke yang benar-benar minat.',
      },
    ],
  },

  scheduling: {
    moduleId: 'scheduling',
    questions: [
      {
        id: 'sched-1',
        question: 'Masalah utama booking manual via WhatsApp yang diselesaikan oleh orkestrasi penjadwalan adalah?',
        options: [
          { id: 'A', text: 'WhatsApp terlalu lambat untuk kirim pesan konfirmasi' },
          { id: 'B', text: 'Back-and-forth negosiasi jadwal yang membuang waktu dan risiko double booking' },
          { id: 'C', text: 'Pelanggan tidak suka menggunakan WhatsApp untuk booking' },
          { id: 'D', text: 'Harga konsultasi sering disalahpahami' },
        ],
        correctId: 'B',
        explanation: '"Bisa Senin?" "Senin penuh." "Rabu?" "Rabu pagi atau siang?" — proses ini bisa memakan 10-20 pesan. Orkestrasi otomatis cek kalender dan tawarkan slot kosong langsung.',
      },
      {
        id: 'sched-2',
        question: 'Bagaimana sistem mencegah double booking dalam penjadwalan otomatis?',
        options: [
          { id: 'A', text: 'Meminta pelanggan konfirmasi 2 kali sebelum slot dikunci' },
          { id: 'B', text: 'Mematikan fitur booking online saat kalender penuh' },
          { id: 'C', text: 'Real-time calendar sync yang otomatis mengunci slot saat ada yang memesan' },
          { id: 'D', text: 'Membatasi jumlah booking maksimal 5 per hari' },
        ],
        correctId: 'C',
        explanation: 'Saat pelanggan konfirmasi slot, sistem langsung memperbarui kalender (Google Calendar/dll.) secara real-time. Slot yang sudah diambil tidak akan muncul sebagai pilihan untuk pelanggan berikutnya.',
      },
      {
        id: 'sched-3',
        question: 'Kapan waktu terbaik mengirim reminder otomatis untuk mengurangi no-show?',
        options: [
          { id: 'A', text: 'Segera setelah booking dikonfirmasi saja, tidak perlu lagi' },
          { id: 'B', text: 'H-1 (sehari sebelum) dan H-2 jam (2 jam sebelum jadwal)' },
          { id: 'C', text: 'Setiap jam selama seminggu penuh sebelum jadwal' },
          { id: 'D', text: 'Hanya saat pelanggan memintanya' },
        ],
        correctId: 'B',
        explanation: 'Penelitian menunjukkan kombinasi reminder H-1 (email) dan H-2 jam (WhatsApp) secara signifikan mengurangi no-show — dari rata-rata 30% menjadi sekitar 8%. Dua titik reminder adalah sweet spot.',
      },
      {
        id: 'sched-4',
        question: 'Apa yang terjadi dalam workflow saat pelanggan ingin reschedule janji?',
        options: [
          { id: 'A', text: 'Batalkan booking lama, pelanggan harus mulai proses booking baru dari awal' },
          { id: 'B', text: 'Kenakan biaya penalti terlebih dahulu, baru proses reschedule' },
          { id: 'C', text: 'Lepas slot lama kembali ke kalender, lalu proses pemilihan slot baru' },
          { id: 'D', text: 'Tolak reschedule dan minta pelanggan menunggu jadwal yang sudah ditentukan' },
        ],
        correctId: 'C',
        explanation: 'Urutan yang benar: unlock slot lama (kembalikan ke available) → tampilkan slot baru yang kosong → konfirmasi pilihan baru → kirim konfirmasi + reminder baru. Ini mencegah slot lama "terbuang".',
      },
      {
        id: 'sched-5',
        question: 'Node "Memori" dalam workflow penjadwalan biasanya menyimpan apa?',
        options: [
          { id: 'A', text: 'Password kalender bisnis untuk keamanan' },
          { id: 'B', text: 'Rekap hasil meeting dan jadwal follow-up otomatis setelah janji selesai' },
          { id: 'C', text: 'Daftar semua pelanggan yang pernah booking' },
          { id: 'D', text: 'Preferensi warna tema kalender' },
        ],
        correctId: 'B',
        explanation: 'Setelah janji selesai, memori menyimpan: topik yang dibahas, tindak lanjut, dan jadwal follow-up 7 hari kemudian. Ini membuat bisnis terlihat profesional tanpa harus ingat sendiri.',
      },
    ],
  },

  'social-content': {
    moduleId: 'social-content',
    questions: [
      {
        id: 'social-1',
        question: 'Mengapa mendeteksi tipe konten (produk/promo/edukasi) penting sebelum membuat caption?',
        options: [
          { id: 'A', text: 'Agar caption selalu memiliki panjang yang sama' },
          { id: 'B', text: 'Karena setiap tipe membutuhkan tone, CTA, dan strategi hashtag yang berbeda' },
          { id: 'C', text: 'Untuk menghitung harga iklan yang tepat' },
          { id: 'D', text: 'Agar font dan warna yang digunakan konsisten' },
        ],
        correctId: 'B',
        explanation: 'Konten produk → highlight fitur & harga, CTA "lihat/beli". Promo → urgency & countdown, CTA "beli sekarang". Edukasi → tips bernilai, CTA "save & share". Tone dan hashtag juga berbeda untuk masing-masing.',
      },
      {
        id: 'social-2',
        question: 'Apa fungsi node "Brand Voice" (Memori) dalam workflow konten sosmed?',
        options: [
          { id: 'A', text: 'Menyimpan foto dan video produk untuk diposting' },
          { id: 'B', text: 'Memastikan setiap caption yang digenerate konsisten dengan karakter dan nada brand' },
          { id: 'C', text: 'Menghitung berapa banyak followers yang akan didapat' },
          { id: 'D', text: 'Mengecek apakah konten melanggar kebijakan platform' },
        ],
        correctId: 'B',
        explanation: 'Brand voice disimpan sekali (santai/formal, pakai emoji/tidak, kata-kata favorit) dan digunakan di semua caption otomatis. Hasilnya: konten terasa konsisten meski dibuat AI.',
      },
      {
        id: 'social-3',
        question: 'Strategi hashtag yang efektif untuk konten Instagram menggunakan campuran?',
        options: [
          { id: 'A', text: 'Hanya hashtag paling populer (>10M posts) agar viral' },
          { id: 'B', text: 'Hanya hashtag brand sendiri untuk brand awareness' },
          { id: 'C', text: 'Hashtag besar (reach luas), medium (engagement tinggi), dan niche (targeted)' },
          { id: 'D', text: 'Tidak perlu hashtag jika konten sudah bagus' },
        ],
        correctId: 'C',
        explanation: 'Mix optimal: 5-8 hashtag besar (#skincare) untuk reach, 8-12 medium (#skincarelokal) untuk engagement, 5-8 niche (#serumvitaminclokal) untuk target audience spesifik. Persis yang dilakukan AI dalam workflow.',
      },
      {
        id: 'social-4',
        question: 'Mengapa ada langkah "Cek Urgency/Promo" dalam workflow konten sosmed?',
        options: [
          { id: 'A', text: 'Untuk memastikan semua konten punya elemen urgency agar viral' },
          { id: 'B', text: 'Untuk menambahkan elemen countdown dan CTA kuat khusus pada konten promo, tidak semua konten' },
          { id: 'C', text: 'Untuk memeriksa apakah konten boleh diposting sesuai jam kerja' },
          { id: 'D', text: 'Untuk menghitung biaya iklan yang diperlukan' },
        ],
        correctId: 'B',
        explanation: 'Hanya konten promo yang butuh "Stok terbatas!", "Berakhir hari ini!", countdown timer. Konten produk dan edukasi tanpa urgency terlihat lebih natural dan tidak "spam".',
      },
      {
        id: 'social-5',
        question: 'Rata-rata waktu yang dihemat bisnis per minggu dengan mengotomasi pembuatan konten sosmed adalah?',
        options: [
          { id: 'A', text: 'Sekitar 30 menit per minggu' },
          { id: 'B', text: 'Sekitar 1 jam per minggu' },
          { id: 'C', text: 'Sekitar 3-5 jam per minggu' },
          { id: 'D', text: 'Waktu yang dihemat tidak signifikan' },
        ],
        correctId: 'C',
        explanation: 'UMKM rata-rata habiskan 3-5 jam/minggu untuk pembuatan konten sosmed (brief → nulis caption → cari hashtag → jadwal posting). Dengan orkestrasi AI, semua itu selesai dalam hitungan menit.',
      },
    ],
  },

  'whatsapp-bot': {
    moduleId: 'whatsapp-bot',
    questions: [
      {
        id: 'wa-1',
        question: 'Mengapa WhatsApp menjadi channel #1 untuk customer service di Indonesia?',
        options: [
          { id: 'A', text: 'Karena WhatsApp gratis dan mudah digunakan oleh semua kalangan' },
          { id: 'B', text: 'Karena 98% pengguna smartphone Indonesia aktif di WhatsApp — pelanggan tidak perlu install app baru' },
          { id: 'C', text: 'Karena WhatsApp memiliki fitur payment yang terintegrasi' },
          { id: 'D', text: 'Karena iklan WhatsApp lebih murah dari platform lain' },
        ],
        correctId: 'B',
        explanation: 'Penetrasi WhatsApp di Indonesia hampir universal. Bot WhatsApp bisa menjawab 24/7 tanpa pelanggan perlu download app baru, membuat adoption rate sangat tinggi dibanding chatbot web atau app khusus.',
      },
      {
        id: 'wa-2',
        question: 'Apa keunggulan menggunakan "Quick Reply Buttons" dalam WhatsApp bot?',
        options: [
          { id: 'A', text: 'Membuat chat terlihat lebih berwarna dan menarik' },
          { id: 'B', text: 'Mengurangi kesalahan input dan membuat routing intent jauh lebih akurat' },
          { id: 'C', text: 'Mengurangi biaya pengiriman pesan API' },
          { id: 'D', text: 'Memaksa pelanggan untuk memilih menu yang sudah ditentukan' },
        ],
        correctId: 'B',
        explanation: 'Ketika pelanggan mengetik bebas, AI harus interpret teks — bisa salah. Quick Reply buttons membuat pilihan eksplisit: pelanggan tap "Cek Pesanan", sistem langsung tahu intent-nya tanpa perlu klasifikasi.',
      },
      {
        id: 'wa-3',
        question: 'Kapan sebaiknya WhatsApp bot melakukan eskalasi ke agen CS manusia?',
        options: [
          { id: 'A', text: 'Setiap 10 pesan untuk menjaga kualitas layanan' },
          { id: 'B', text: 'Hanya saat pelanggan secara eksplisit meminta berbicara dengan manusia' },
          { id: 'C', text: 'Saat komplain berat, bot gagal jawab 3x berturut-turut, atau pelanggan minta CS manusia' },
          { id: 'D', text: 'Saat ada pesan yang mengandung kata-kata kasar' },
        ],
        correctId: 'C',
        explanation: 'Trigger eskalasi yang baik: (1) pelanggan minta "mau bicara manusia", (2) bot gagal jawab 3x berturut-turut, (3) kata kunci komplain serius. Eskalasi harus mulus — CS langsung lihat riwayat chat.',
      },
      {
        id: 'wa-4',
        question: 'Apa perbedaan WhatsApp Template Message dengan pesan bot biasa?',
        options: [
          { id: 'A', text: 'Template Message lebih panjang dan bisa berisi gambar, pesan biasa tidak bisa' },
          { id: 'B', text: 'Template Message dikirim proaktif (outbound) untuk notifikasi, pesan biasa hanya respons inbound' },
          { id: 'C', text: 'Template Message lebih murah biayanya dari pesan bot biasa' },
          { id: 'D', text: 'Template Message hanya bisa digunakan oleh perusahaan besar' },
        ],
        correctId: 'B',
        explanation: 'Template Message (harus disetujui Meta) digunakan untuk outbound: konfirmasi order, status pengiriman, OTP, payment reminder — dikirim TANPA pelanggan memulai chat. Pesan bot biasa hanya merespons pesan masuk.',
      },
      {
        id: 'wa-5',
        question: 'Apa yang disimpan oleh node "Memori" dalam workflow WhatsApp bot?',
        options: [
          { id: 'A', text: 'Gambar profil dan nama tampilan pelanggan' },
          { id: 'B', text: 'Status percakapan — di mana pelanggan berada dalam alur menu — agar bot tidak restart dari awal' },
          { id: 'C', text: 'Nomor telepon semua pelanggan untuk keperluan marketing' },
          { id: 'D', text: 'Log semua percakapan untuk keperluan training AI' },
        ],
        correctId: 'B',
        explanation: 'Memori menyimpan "conversation state" — misalnya pelanggan sudah pilih menu "Cek Pesanan" dan sudah kirim nomor order. Tanpa memori, bot akan tanya "Halo, ada yang bisa dibantu?" lagi setiap pesan.',
      },
    ],
  },
}

export function getQuiz(moduleId: string): ModuleQuiz | undefined {
  return quizzes[moduleId]
}
