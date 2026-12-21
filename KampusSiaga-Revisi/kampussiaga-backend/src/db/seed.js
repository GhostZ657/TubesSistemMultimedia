'use strict'
require('dotenv').config()
const db = require('./database')

const defaultAlerts = [
  { id: 'a1', kind: 'waspada', title: 'Latihan simulasi gempa bumi', time: 'Baru saja', read: 0,
    body: 'Latihan simulasi tanggap gempa bumi di Gedung Rektorat pukul 14:00 WIB. Ikuti arahan petugas dan menuju titik kumpul Lapangan Olahraga.' },
  { id: 'a2', kind: 'info', title: 'Jalur evakuasi Gedung B ditutup sementara', time: '2 jam lalu', read: 0,
    body: 'Perawatan lantai sedang berlangsung. Gunakan tangga timur sebagai jalur evakuasi alternatif sampai pukul 17:00 WIB.' },
  { id: 'a3', kind: 'waspada', title: 'Hujan lebat diperkirakan sore ini', time: 'Kemarin', read: 1,
    body: 'Hindari area lapangan terbuka dan pohon besar saat hujan disertai petir. Posko Siaga Utara menyediakan tempat berteduh.' },
  { id: 'a4', kind: 'info', title: 'Posko Siaga Selatan buka 24 jam', time: '3 hari lalu', read: 1,
    body: 'Selama masa ujian, Posko Siaga Selatan beroperasi 24 jam dan menyediakan layanan pemeriksaan kesehatan dasar.' },
]

const defaultContacts = [
  { id: 'c1', name: 'Ibu', relation: 'Orang tua', phone: '0812-3456-7890' },
]

const defaultReports = [
  {
    id: 'KS-2025-001', created_at: '2025-05-10T02:41:00.000Z',
    location_id: 'gedung-a-l2', geo_lat: null, geo_lng: null, geo_accuracy: null,
    geo_address: '', location_note: '', location_mode: 'manual',
    victim: 'other', condition: 'medis',
    notes: 'Korban pingsan di koridor dekat tangga barat, butuh oksigen tabung',
    photo_name: '', audio_name: '', audio_duration: 0, video_name: '', video_duration: 0,
    media_meta: '{}', status: 'selesai', stage: 3,
  },
  {
    id: 'KS-2025-002', created_at: '2025-08-21T06:12:00.000Z',
    location_id: 'kantin', geo_lat: null, geo_lng: null, geo_accuracy: null,
    geo_address: '', location_note: '', location_mode: 'manual',
    victim: 'self', condition: 'kecelakaan',
    notes: 'Terpeleset di dekat area cuci tangan, pergelangan kaki terkilir.',
    photo_name: '', audio_name: '', audio_duration: 0, video_name: '', video_duration: 0,
    media_meta: '{}', status: 'selesai', stage: 3,
  },
]

function seedDatabase(targetDb = db) {
  targetDb.exec('BEGIN')
  try {
    targetDb.exec('DELETE FROM alerts; DELETE FROM contacts; DELETE FROM reports;')

    const insAlert = targetDb.prepare('INSERT OR REPLACE INTO alerts (id,kind,title,body,time,read) VALUES (?,?,?,?,?,?)')
    for (const a of defaultAlerts) insAlert.run(a.id, a.kind, a.title, a.body, a.time, a.read)

    const insCont = targetDb.prepare('INSERT OR REPLACE INTO contacts (id,name,relation,phone) VALUES (?,?,?,?)')
    for (const c of defaultContacts) insCont.run(c.id, c.name, c.relation, c.phone)

    const insRep = targetDb.prepare(`
      INSERT OR REPLACE INTO reports
      (id,created_at,location_id,geo_lat,geo_lng,geo_accuracy,geo_address,location_note,location_mode,victim,condition,notes,photo_name,audio_name,audio_duration,video_name,video_duration,media_meta,status,stage)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    `)
    for (const r of defaultReports) {
      insRep.run(
        r.id, r.created_at, r.location_id, r.geo_lat, r.geo_lng, r.geo_accuracy,
        r.geo_address, r.location_note, r.location_mode,
        r.victim, r.condition, r.notes, r.photo_name,
        r.audio_name, r.audio_duration, r.video_name, r.video_duration, r.media_meta,
        r.status, r.stage
      )
    }

    targetDb.prepare("UPDATE settings SET name='Mahasiswa Siaga', nim='', notif=1, precise_location=1, simulate_failure=0, safe_at=NULL WHERE id='user'").run()
    targetDb.exec('COMMIT')
  } catch (err) {
    targetDb.exec('ROLLBACK')
    throw err
  }
}

if (require.main === module) {
  seedDatabase()
  console.log('Database berhasil di-seed dengan data awal.')
  db.close()
}

module.exports = { seedDatabase }
