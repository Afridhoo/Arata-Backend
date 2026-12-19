export async function SendEmail({ name, toEmail, OTP, typeMesssage }) {
  const messages = {
    otp: {
      title: 'Kode OTP',
      intro: `Halo ${name}, verifikasi akun Arata kamu menggunakan kode berikut.`,
      instruction: 'Masukkan kode ini untuk menyelesaikan verifikasi akun:',
      notice:
        'Kode berlaku selama 5 menit. Jangan bagikan kode ini kepada siapa pun.',
      footer: 'Jika kamu tidak meminta kode ini, abaikan email ini.',
    },
    tripJoinCode: {
      title: 'Kode Bergabung ke Trip',
      intro: `Halo ${name}, kamu menerima kode untuk bergabung ke trip.`,
      instruction: 'Gunakan kode berikut untuk bergabung ke trip:',
      notice:
        'Jangan bagikan kode ini kepada orang yang tidak berhak mengakses trip.',
      footer: 'Jika kamu tidak mengenali trip ini, abaikan email ini.',
    },
    privateTourCode: {
      title: 'Kode Akses Tour Private',
      intro: `Halo ${name}, berikut kode akses untuk tour private.`,
      instruction: 'Bagikan kode ini hanya kepada peserta yang diizinkan:',
      notice:
        'Simpan kode ini dengan aman dan jangan bagikan kepada orang lain.',
      footer: 'Jika kamu tidak meminta kode ini, abaikan email ini.',
    },
  };
  const message = messages[typeMesssage] || messages.otp;

  try {
    const callApi = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': process.env.BREVO_API_KEY,
        'Content-Type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify({
        sender: {
          name: 'Arata',
          email: 'rizaaafridho@gmail.com',
        },
        to: [
          {
            email: toEmail,
          },
        ],
        subject: 'Kode verifikasi akun Arata',
        htmlContent: `<div style='background:#f3f4f6;padding:24px 12px;font-family:Arial,Helvetica,sans-serif;'><table role='presentation' width='100%' style='max-width:480px;margin:0 auto;background:#ffffff;border-radius:12px;'><tr><td style='padding:32px;text-align:center;'><h1 style='margin:0 0 8px;font-size:24px;color:#0f766e;'>Arata</h1><h2 style='margin:0 0 16px;font-size:20px;color:#111827;'>${message.title}</h2><p style='margin:0 0 24px;color:#6b7280;font-size:14px;'>${message.intro}</p><p style='margin:0 0 12px;color:#111827;font-size:15px;'>${message.instruction}</p><div style='display:inline-block;background:#f0fdfa;border:1px dashed #0f766e;border-radius:8px;padding:14px 28px;font-size:32px;font-weight:bold;letter-spacing:8px;color:#0f766e;'>${OTP}</div><p style='margin:24px 0 0;color:#6b7280;font-size:13px;'>${message.notice}</p><p style='margin:16px 0 0;color:#9ca3af;font-size:12px;'>${message.footer}</p></td></tr></table></div>`,
      }),
    });

    const stats = await callApi.json();

    return stats;
  } catch (error) {
    console.log(error);
  }
}

export async function SendEmailTrip({
  name,
  toEmail,
  typeMesssage,
  bookingDate,
  payment,
  quantity,
  dateNow,
  cancelDate,
  tripDate,
  finishDate,
  tourName,
  nameTour,
  locationName,
}) {
  const messageTypeAliases = {
    confirmed: 'bookingConfirmed',
    cancelled: 'bookingCancelled',
    tripFinish: 'tripFinished',
    tripFinished: 'tripFinished',
    tripDate: 'tripDateScheduled',
    tripScheduled: 'tripDateScheduled',
  };
  const messageType = messageTypeAliases[typeMesssage];
  const selectedTourName = tourName || nameTour;
  const messages = {
    bookingConfirmed: {
      subject: 'Booking trip Arata berhasil dikonfirmasi',
      title: 'Booking Dikonfirmasi',
      intro: `Halo ${name}, booking perjalanan kamu sudah dikonfirmasi.`,
      instruction: 'Berikut detail booking perjalanan kamu:',
      details: [
        ['Nama Tour', selectedTourName],
        ['Tanggal Booking', bookingDate],
        ['Status Pembayaran', payment],
        ['Jumlah Peserta', quantity ? `${quantity} orang` : ''],
      ],
      notice:
        'Pastikan seluruh peserta telah melengkapi data sebelum tanggal perjalanan.',
      footer: 'Jika ada perubahan jadwal atau kendala, hubungi tim Arata.',
    },

    bookingCancelled: {
      subject: 'Booking trip Arata dibatalkan',
      title: 'Booking Dibatalkan',
      intro: `Halo ${name}, booking perjalanan kamu telah dibatalkan.`,
      instruction: 'Berikut detail booking yang dibatalkan:',
      details: [
        ['Nama Tour', selectedTourName],
        ['Tanggal Booking', bookingDate],
        ['Jumlah Peserta', quantity ? `${quantity} orang` : ''],
        ['Tanggal Pembatalan', cancelDate || dateNow],
      ],
      notice:
        'Informasi slot tour dan pembayaran telah diperbarui sesuai sistem.',
      footer: 'Jika pembatalan ini tidak kamu lakukan, hubungi tim Arata.',
    },
    
    tripFinished: {
      subject: 'Perjalanan trip Arata telah selesai',
      title: 'Perjalanan Selesai',
      intro: `Halo ${name}, perjalanan kamu bersama Arata telah selesai.`,
      instruction: 'Terima kasih telah mempercayakan perjalananmu kepada kami:',
      details: [
        ['Nama Tour', selectedTourName],
        ['Lokasi', locationName],
        ['Tanggal Selesai', finishDate || dateNow],
      ],
      notice:
        'Kami berharap pengalaman trip ini memberikan kenangan terbaik untukmu.',
      footer: 'Kami tunggu perjalananmu berikutnya bersama Arata.',
    },
    tripDateScheduled: {
      subject: 'Tanggal perjalanan trip Arata telah ditentukan',
      title: 'Tanggal Perjalanan Ditentukan',
      intro: `Halo ${name}, tanggal perjalanan trip kamu sudah ditentukan.`,
      instruction: 'Periksa kembali jadwal perjalanan berikut:',
      details: [
        ['Nama Tour', selectedTourName],
        ['Tanggal Keberangkatan', tripDate],
        ['Tanggal Booking', bookingDate],
        ['Jumlah Peserta', quantity ? `${quantity} orang` : ''],
      ],
      notice:
        'Pastikan kamu sudah siap dan hadir sesuai jadwal yang ditentukan.',
      footer: 'Informasi lengkap dapat dilihat pada detail booking kamu.',
    },
  };
  const message = messages[messageType] || messages.bookingConfirmed;
  const detailRows =
    message.details
      ?.filter(
        ([, value]) => value !== undefined && value !== null && value !== '',
      )
      .map(
        ([label, value]) =>
          `<tr><td style='padding:8px 0;color:#6b7280;font-size:13px;'>${label}</td><td style='padding:8px 0;color:#111827;font-size:13px;text-align:right;font-weight:bold;'>${value}</td></tr>`,
      )
      .join('') || '';
  const detailContent = detailRows
    ? `<table role='presentation' width='100%' style='margin:0 0 20px;border-top:1px solid #e5e7eb;border-bottom:1px solid #e5e7eb;'>${detailRows}</table>`
    : '';

  try {
    const callApi = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': process.env.BREVO_API_KEY,
        'Content-Type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify({
        sender: {
          name: 'Arata',
          email: 'rizaaafridho@gmail.com',
        },
        to: [
          {
            email: toEmail,
          },
        ],
        subject: message.subject,
        htmlContent: `<div style='background:#f3f4f6;padding:24px 12px;font-family:Arial,Helvetica,sans-serif;'><table role='presentation' width='100%' style='max-width:480px;margin:0 auto;background:#ffffff;border-radius:12px;'><tr><td style='padding:32px;text-align:center;'><h1 style='margin:0 0 8px;font-size:24px;color:#0f766e;'>Arata</h1><h2 style='margin:0 0 16px;font-size:20px;color:#111827;'>${message.title}</h2><p style='margin:0 0 24px;color:#6b7280;font-size:14px;'>${message.intro}</p><p style='margin:0 0 12px;color:#111827;font-size:15px;'>${message.instruction}</p>${detailContent}<p style='margin:24px 0 0;color:#6b7280;font-size:13px;'>${message.notice}</p><p style='margin:16px 0 0;color:#9ca3af;font-size:12px;'>${message.footer}</p></td></tr></table></div>`,
      }),
    });

    const stats = await callApi.json();

    return stats;
  } catch (error) {
    console.log(error);
  }
}
