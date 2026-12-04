import { useState } from 'react';

const faqItems = [
  {
    question: 'Apa itu Mawaqit TV?',
    answer:
      'Mawaqit TV adalah sistem display digital untuk masjid yang menampilkan jadwal sholat, countdown adzan, informasi masjid, dan berbagai informasi lainnya melalui layar TV.',
  },
  {
    question: 'Apakah lisensi Mawaqit TV berlaku selamanya?',
    answer:
      'Ya. Semua paket menggunakan sistem pembayaran satu kali dengan lisensi permanen. Tidak ada biaya lisensi bulanan atau tahunan.',
  },
  {
    question: 'Apakah saya harus membeli TV baru?',
    answer:
      'Tidak harus. Jika masjid sudah memiliki TV, Anda dapat memilih paket Software Only atau Android Box / Stick sesuai kebutuhan perangkat.',
  },
  {
    question: 'Apa perbedaan setiap paket?',
    answer:
      'Software Only cocok untuk perangkat yang sudah tersedia. Paket Android Box / Stick menyediakan perangkat Android. Paket TV 32 Inch dan 40 Inch menyediakan TV beserta sistem Mawaqit TV.',
  },
  {
    question: 'Apakah jadwal sholat dapat disesuaikan?',
    answer:
      'Ya. Jadwal sholat dihitung berdasarkan pengaturan lokasi dan metode perhitungan. Pengelola juga dapat melakukan koreksi waktu melalui dashboard admin.',
  },
  {
    question: 'Apakah informasi masjid dapat diubah?',
    answer:
      'Ya. Informasi seperti nama masjid, tampilan, dan teks berjalan dapat dikelola melalui dashboard admin sesuai fitur yang tersedia.',
  },
  {
    question: 'Bagaimana cara memesan Mawaqit TV?',
    answer:
      'Silakan hubungi tim Mawaqit TV untuk berkonsultasi, memilih paket, dan mendapatkan informasi proses pemesanan.',
  },
];

function FAQ() {
  const [activeIndex, setActiveIndex] = useState<number | null>(0);

  return (
    <section className="faq-section" id="faq">
      <div className="faq-container">
        <div className="faq-heading">
          <span className="section-label">FAQ</span>
          <h2>Pertanyaan yang Sering Diajukan</h2>
          <p>
            Temukan jawaban atas pertanyaan seputar Mawaqit TV, fitur, paket,
            dan penggunaannya.
          </p>
        </div>

        <div className="faq-list">
          {faqItems.map((item, index) => {
            const isOpen = activeIndex === index;

            return (
              <div
                className={`faq-item ${isOpen ? 'active' : ''}`}
                key={item.question}
              >
                <button
                  type="button"
                  className="faq-question"
                  onClick={() => setActiveIndex(isOpen ? null : index)}
                  aria-expanded={isOpen}
                >
                  <span>{item.question}</span>
                  <span className="faq-icon">{isOpen ? '−' : '+'}</span>
                </button>

                {isOpen && (
                  <div className="faq-answer">
                    <p>{item.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default FAQ;
