import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { seedAlerts, seedContacts, seedReports } from '../data/mock'
import { apiFetch } from '../utils/api'
import { sameLocation } from '../utils/location'

const Ctx = createContext(null)
export const STORAGE_KEY = 'kampussiaga:v1'
const KEY = STORAGE_KEY

export const emptyDraft = {
  locationId: 'gedung-a-l2',
  geo: null,
  locationNote: '',
  locationMode: 'auto',
  victim: 'other',
  condition: null,
  notes: '',
  photoName: '',
  audioName: '',
  audioDuration: 0,
  videoName: '',
  videoDuration: 0,
  mediaMeta: {},
}
const defaultSettings = { name: 'Mahasiswa Siaga', nim: '', notif: true, preciseLocation: true, simulateFailure: false }

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)
const listOf = (v, fallback) => (Array.isArray(v) && v.every((x) => isObj(x) && typeof x.id === 'string') ? v : fallback)

// Data tersimpan divalidasi agar data lama/rusak tidak membuat aplikasi crash.
function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY))
    return isObj(raw) ? raw : {}
  } catch {
    return {}
  }
}

function nextId(list) {
  const y = new Date().getFullYear()
  const n = Math.max(0, ...list.filter((r) => r.id.startsWith(`KS-${y}-`)).map((r) => parseInt(r.id.split('-')[2], 10) || 0)) + 1
  return `KS-${y}-${String(n).padStart(3, '0')}`
}

export function AppProvider({ children }) {
  const saved = useMemo(load, [])
  const [reports, setReports] = useState(listOf(saved.reports, seedReports))
  const [alerts, setAlerts] = useState(listOf(saved.alerts, seedAlerts))
  const [contacts, setContacts] = useState(listOf(saved.contacts, seedContacts))
  const [settings, setSettings] = useState({ ...defaultSettings, ...(isObj(saved.settings) ? saved.settings : {}) })
  const [draft, setDraft] = useState({ ...emptyDraft, ...(isObj(saved.draft) ? saved.draft : {}) })
  const [safeAt, setSafeAt] = useState(typeof saved.safeAt === 'string' ? saved.safeAt : null)
  const [toast, setToast] = useState(null)
  const [backendOnline, setBackendOnline] = useState(false)

  const reportsRef = useRef(reports)
  reportsRef.current = reports
  const settingsRef = useRef(settings)
  settingsRef.current = settings
  const photoFileRef = useRef(null)
  const audioFileRef = useRef(null)
  const videoFileRef = useRef(null)

  const setPhotoFile = useCallback((file) => {
    photoFileRef.current = file || null
  }, [])

  const setAudioFile = useCallback((file) => {
    audioFileRef.current = file || null
  }, [])

  const setVideoFile = useCallback((file) => {
    videoFileRef.current = file || null
  }, [])

  // Sinkronkan data awal dari backend saat aplikasi dimuat (hanya jika sudah login)
  useEffect(() => {
    let cancelled = false
    async function syncFromBackend() {
      const token = localStorage.getItem('ks_token')
      if (!token) return

      try {
        const [repRes, alertRes, contactRes, setRes] = await Promise.all([
          apiFetch('/api/reports'),
          apiFetch('/api/alerts'),
          apiFetch('/api/contacts'),
          apiFetch('/api/settings'),
        ])
        if (cancelled) return
        if (Array.isArray(repRes)) {
          reportsRef.current = repRes
          setReports(repRes)
        }
        if (Array.isArray(alertRes)) setAlerts(alertRes)
        if (Array.isArray(contactRes)) setContacts(contactRes)
        if (isObj(setRes)) {
          const { safeAt: serverSafeAt, ...restSettings } = setRes
          setSettings((s) => ({ ...s, ...restSettings }))
          setSafeAt(serverSafeAt || null)
        }
        setBackendOnline(true)
      } catch {
        // Backend tidak aktif atau sesi tidak valid — tetap gunakan localStorage sebagai fallback
        if (!cancelled) setBackendOnline(false)
      }
    }
    syncFromBackend()
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ reports, alerts, contacts, settings, draft, safeAt }))
    } catch { /* penyimpanan tidak tersedia, abaikan */ }
  }, [reports, alerts, contacts, settings, draft, safeAt])

  const notify = useCallback((msg) => setToast({ id: Date.now(), msg }), [])
  const clearToast = useCallback(() => setToast(null), [])

  const updateDraft = useCallback((patch) => setDraft((d) => ({ ...d, ...(typeof patch === 'function' ? patch(d) : patch) })), [])

  const updateSettings = useCallback((patch) => {
    setSettings((s) => {
      const next = { ...s, ...patch }
      apiFetch('/api/settings', { method: 'PATCH', body: JSON.stringify(patch) }).catch(() => {})
      return next
    })
  }, [])

  const findDuplicate = useCallback(
    (d) => reportsRef.current.find((r) => r.status !== 'selesai' && r.condition === d.condition && sameLocation(r, d)),
    [],
  )

  const addReport = useCallback(async (d) => {
    const hasMedia = !!(photoFileRef.current || audioFileRef.current || videoFileRef.current)
    try {
      let created
      if (hasMedia) {
        const fd = new FormData()
        fd.append('locationId', d.locationId || 'gedung-a-l2')
        if (d.geo) fd.append('geo', JSON.stringify(d.geo))
        fd.append('locationNote', d.locationNote || '')
        fd.append('locationMode', d.locationMode || 'manual')
        fd.append('victim', d.victim || 'other')
        fd.append('condition', d.condition)
        fd.append('notes', d.notes || '')
        fd.append('audioDuration', String(d.audioDuration || 0))
        fd.append('videoDuration', String(d.videoDuration || 0))
        fd.append('clientMediaMeta', JSON.stringify(d.mediaMeta || {}))
        if (photoFileRef.current) fd.append('photo', photoFileRef.current)
        if (audioFileRef.current) fd.append('audio', audioFileRef.current)
        if (videoFileRef.current) fd.append('video', videoFileRef.current)
        created = await apiFetch('/api/reports', { method: 'POST', body: fd })
      } else {
        created = await apiFetch('/api/reports', { method: 'POST', body: JSON.stringify(d) })
      }
      reportsRef.current = [created, ...reportsRef.current]
      setReports(reportsRef.current)
      setDraft(emptyDraft)
      photoFileRef.current = null
      audioFileRef.current = null
      videoFileRef.current = null
      return created
    } catch (err) {
      // Jika belum login / token tidak valid, lempar error agar tidak fallback diam-diam
      if (err.status === 401) {
        throw err
      }
      // Jika duplikat dari server (409), kembalikan existing
      if (err.status === 409 && err.data?.existing) {
        return err.data.existing
      }
      // Fallback ke localStorage jika backend offline
      const list = reportsRef.current
      const report = {
        ...d,
        id: nextId(list),
        createdAt: new Date().toISOString(),
        status: 'diproses',
        stage: 2,
        localPhotoUrl: photoFileRef.current ? URL.createObjectURL(photoFileRef.current) : '',
        localAudioUrl: audioFileRef.current ? URL.createObjectURL(audioFileRef.current) : '',
        localVideoUrl: videoFileRef.current ? URL.createObjectURL(videoFileRef.current) : '',
      }
      reportsRef.current = [report, ...list]
      setReports(reportsRef.current)
      setDraft(emptyDraft)
      photoFileRef.current = null
      audioFileRef.current = null
      videoFileRef.current = null
      return report
    }
  }, [])

  const removeReport = useCallback((id) => {
    reportsRef.current = reportsRef.current.filter((r) => r.id !== id)
    setReports(reportsRef.current)
    apiFetch(`/api/reports/${encodeURIComponent(id)}`, { method: 'DELETE' }).catch(() => {})
  }, [])

  // Mensimulasikan satu kali gagal kirim, lalu otomatis nonaktif agar percobaan ulang bisa berhasil.
  const consumeFailure = useCallback(() => {
    if (!settingsRef.current.simulateFailure) return false
    setSettings((s) => ({ ...s, simulateFailure: false }))
    apiFetch('/api/settings', { method: 'PATCH', body: JSON.stringify({ simulateFailure: false }) }).catch(() => {})
    return true
  }, [])

  const markAlert = useCallback((id, read = true) => {
    setAlerts((a) => a.map((x) => (x.id === id ? { ...x, read } : x)))
    apiFetch(`/api/alerts/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ read }) }).catch(() => {})
  }, [])

  const markAllAlerts = useCallback(() => {
    setAlerts((a) => a.map((x) => ({ ...x, read: true })))
    apiFetch('/api/alerts', { method: 'PATCH' }).catch(() => {})
  }, [])

  const addContact = useCallback(async (c) => {
    try {
      const created = await apiFetch('/api/contacts', { method: 'POST', body: JSON.stringify(c) })
      setContacts((l) => [...l, created])
    } catch {
      setContacts((l) => [...l, { ...c, id: `c${Date.now()}` }])
    }
  }, [])

  const removeContact = useCallback((id) => {
    setContacts((l) => l.filter((c) => c.id !== id))
    apiFetch(`/api/contacts/${encodeURIComponent(id)}`, { method: 'DELETE' }).catch(() => {})
  }, [])

  const confirmSafe = useCallback(async () => {
    const now = new Date().toISOString()
    setSafeAt(now)
    try {
      const res = await apiFetch('/api/safe', { method: 'POST' })
      if (res?.safeAt) setSafeAt(res.safeAt)
    } catch { /* fallback lokal sudah tersimpan */ }
  }, [])

  const resetAll = useCallback(async () => {
    setReports(seedReports); setAlerts(seedAlerts); setContacts(seedContacts)
    setSettings(defaultSettings); setDraft(emptyDraft); setSafeAt(null)
    photoFileRef.current = null
    audioFileRef.current = null
    videoFileRef.current = null
    try {
      await apiFetch('/api/reset', { method: 'POST' })
    } catch { /* abaikan jika offline */ }
  }, [])

  const unreadCount = alerts.filter((a) => !a.read).length

  const value = {
    reports, alerts, contacts, settings, draft, safeAt, toast, unreadCount, backendOnline,
    notify, clearToast, updateDraft, updateSettings, setPhotoFile, setAudioFile, setVideoFile,
    findDuplicate, addReport, removeReport, consumeFailure,
    markAlert, markAllAlerts, addContact, removeContact, confirmSafe, resetAll,
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useApp = () => useContext(Ctx)
