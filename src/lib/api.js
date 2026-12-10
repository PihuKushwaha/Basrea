// Data layer. Every page talks to this file only.
// Works with Firebase when keys are present, otherwise with a browser-only demo store.
import {
  collection, doc, getDoc, getDocs, addDoc, setDoc, updateDoc, query, where,
} from 'firebase/firestore'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import {
  createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut as fbSignOut,
  onAuthStateChanged, sendPasswordResetEmail,
} from 'firebase/auth'
import { DEMO_MODE, db, storage, auth } from './firebase'
import { SEED_PROPERTIES, SEED_PROJECTS, SEED_USERS } from './seed'

/* ------------------------------ demo store ------------------------------ */
const KEY = 'basera_demo_v1'
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY))
    if (s && s.properties) return s
  } catch { /* ignore */ }
  const fresh = {
    properties: SEED_PROPERTIES, projects: SEED_PROJECTS, users: SEED_USERS,
    enquiries: [], callRequests: [], session: null,
  }
  save(fresh)
  return fresh
}
function save(s) {
  try { localStorage.setItem(KEY, JSON.stringify(s)) }
  catch { throw new Error('Browser storage is full. In demo mode, upload fewer / smaller photos.') }
}
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
const wait = (v) => new Promise((r) => setTimeout(() => r(structuredClone(v)), 120))
export function resetDemo() { localStorage.removeItem(KEY); location.reload() }

const authListeners = new Set()
function demoUser(s) {
  const u = s.users.find((x) => x.uid === s.session)
  if (!u) return null
  const { password: _p, ...rest } = u // eslint-disable-line no-unused-vars
  return rest
}
function emitAuth() { const u = demoUser(load()); authListeners.forEach((cb) => cb(u)) }

/* --------------------------------- auth --------------------------------- */
// Callback receives the profile ({uid,email,name,phone,role}) or null.
export function onAuth(cb) {
  if (DEMO_MODE) {
    authListeners.add(cb)
    cb(demoUser(load()))
    return () => authListeners.delete(cb)
  }
  return onAuthStateChanged(auth, async (fu) => {
    if (!fu) return cb(null)
    const snap = await getDoc(doc(db, 'users', fu.uid))
    cb({ uid: fu.uid, email: fu.email, ...(snap.exists() ? snap.data() : { role: 'owner' }) })
  })
}

export async function signUp({ email, password, name, phone, role }) {
  if (!['owner', 'dealer', 'builder'].includes(role)) throw new Error('Invalid account type')
  if (DEMO_MODE) {
    const s = load()
    if (s.users.some((u) => u.email === email)) throw new Error('This email is already registered')
    const u = { uid: uid(), email, password, name, phone, role, createdAt: Date.now() }
    s.users.push(u); s.session = u.uid; save(s); emitAuth(); return
  }
  const cred = await createUserWithEmailAndPassword(auth, email, password)
  await setDoc(doc(db, 'users', cred.user.uid), { email, name, phone, role, createdAt: Date.now() })
}

export async function signIn(email, password) {
  if (DEMO_MODE) {
    const s = load()
    const u = s.users.find((x) => x.email === email && x.password === password)
    if (!u) throw new Error('Wrong email or password')
    s.session = u.uid; save(s); emitAuth(); return
  }
  await signInWithEmailAndPassword(auth, email, password)
}

export async function signOut() {
  if (DEMO_MODE) { const s = load(); s.session = null; save(s); emitAuth(); return }
  await fbSignOut(auth)
}

export async function resetPassword(email) {
  if (DEMO_MODE) throw new Error('Password reset works after Firebase is connected')
  await sendPasswordResetEmail(auth, email)
}

/* ------------------------------ helpers ------------------------------ */
async function fsList(col, ...conds) {
  const snap = await getDocs(conds.length ? query(collection(db, col), ...conds) : collection(db, col))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}
async function fsGet(col, id) {
  const snap = await getDoc(doc(db, col, id))
  return snap.exists() ? { id: snap.id, ...snap.data() } : null
}
function clean(obj) {
  const o = { ...obj }
  delete o.id
  for (const k of Object.keys(o)) if (o[k] === undefined) delete o[k]
  return o
}

/* ------------------------------ properties ------------------------------ */
export async function listApprovedProperties() {
  if (DEMO_MODE) return wait(load().properties.filter((p) => p.status === 'approved'))
  return fsList('properties', where('status', '==', 'approved'))
}
export async function getProperty(id) {
  if (DEMO_MODE) return wait(load().properties.find((p) => p.id === id) ?? null)
  return fsGet('properties', id)
}
export async function listMyProperties(ownerId) {
  if (DEMO_MODE) return wait(load().properties.filter((p) => p.ownerId === ownerId))
  return fsList('properties', where('ownerId', '==', ownerId))
}
export async function listAllProperties() {
  if (DEMO_MODE) return wait(load().properties)
  return fsList('properties')
}

// New listings always start as "pending" - admin approval makes them live.
export async function createProperty(data, user) {
  const rec = {
    ...clean(data), status: 'pending', ownerId: user.uid, ownerName: user.name,
    sourceType: user.role === 'admin' ? (data.sourceType || 'owner') : user.role,
    verified: false, featured: false, createdAt: Date.now(), updatedAt: Date.now(),
  }
  if (DEMO_MODE) {
    const s = load(); const id = uid(); s.properties.push({ ...rec, id }); save(s); return id
  }
  const r = await addDoc(collection(db, 'properties'), rec)
  return r.id
}
export async function updateProperty(id, patch) {
  const p = { ...clean(patch), updatedAt: Date.now() }
  if (DEMO_MODE) {
    const s = load(); const i = s.properties.findIndex((x) => x.id === id)
    if (i >= 0) s.properties[i] = { ...s.properties[i], ...p }
    save(s); return
  }
  await updateDoc(doc(db, 'properties', id), p)
}

/* ------------------------------ projects ------------------------------ */
export async function listApprovedProjects() {
  if (DEMO_MODE) return wait(load().projects.filter((p) => p.status === 'approved'))
  return fsList('projects', where('status', '==', 'approved'))
}
export async function listAllProjects() {
  if (DEMO_MODE) return wait(load().projects)
  return fsList('projects')
}
export async function listMyProjects(builderId) {
  if (DEMO_MODE) return wait(load().projects.filter((p) => p.builderId === builderId))
  return fsList('projects', where('builderId', '==', builderId))
}
export async function getProject(id) {
  if (DEMO_MODE) return wait(load().projects.find((p) => p.id === id) ?? null)
  return fsGet('projects', id)
}
export async function createProject(data, user) {
  const rec = { ...clean(data), status: 'pending', builderId: user.uid, reraVerified: false, featured: false, createdAt: Date.now(), updatedAt: Date.now() }
  if (DEMO_MODE) { const s = load(); const id = uid(); s.projects.push({ ...rec, id }); save(s); return id }
  return (await addDoc(collection(db, 'projects'), rec)).id
}
export async function updateProject(id, patch) {
  const p = { ...clean(patch), updatedAt: Date.now() }
  if (DEMO_MODE) {
    const s = load(); const i = s.projects.findIndex((x) => x.id === id)
    if (i >= 0) s.projects[i] = { ...s.projects[i], ...p }
    save(s); return
  }
  await updateDoc(doc(db, 'projects', id), p)
}

/* --------------------------- enquiries & calls --------------------------- */
// Enquiries go to the admin (platform team), not directly to owners - protects both sides.
export async function createEnquiry({ targetType, targetId, targetTitle, name, phone, message }) {
  if (!/^[6-9]\d{9}$/.test(phone)) throw new Error('Enter a valid 10-digit mobile number')
  if (!name.trim()) throw new Error('Please enter your name')
  const rec = { targetType, targetId, targetTitle, name: name.trim().slice(0, 80), phone, message: (message || '').slice(0, 1000), status: 'new', createdAt: Date.now() }
  if (DEMO_MODE) { const s = load(); s.enquiries.push({ ...rec, id: uid() }); save(s); return }
  await addDoc(collection(db, 'enquiries'), rec)
}
export async function listEnquiries() {
  if (DEMO_MODE) return wait(load().enquiries)
  return fsList('enquiries')
}
export async function updateEnquiry(id, patch) {
  if (DEMO_MODE) {
    const s = load(); const e = s.enquiries.find((x) => x.id === id); Object.assign(e, patch); save(s); return
  }
  await updateDoc(doc(db, 'enquiries', id), patch)
}

// "Call Owner" request. The masked call itself is placed by the telephony provider
// (Exotel / Knowlarity / MyOperator) from a backend function - see functions/README.md.
export async function createCallRequest({ propertyId, propertyTitle, customerPhone }) {
  if (!/^[6-9]\d{9}$/.test(customerPhone)) throw new Error('Enter a valid 10-digit mobile number')
  const rec = { propertyId, propertyTitle, customerPhone, status: 'requested', createdAt: Date.now() }
  if (DEMO_MODE) { const s = load(); s.callRequests.push({ ...rec, id: uid() }); save(s); return }
  await addDoc(collection(db, 'callRequests'), rec)
}
export async function listCallRequests() {
  if (DEMO_MODE) return wait(load().callRequests)
  return fsList('callRequests')
}
export async function updateCallRequest(id, patch) {
  if (DEMO_MODE) {
    const s = load(); const e = s.callRequests.find((x) => x.id === id); Object.assign(e, patch); save(s); return
  }
  await updateDoc(doc(db, 'callRequests', id), patch)
}

/* ------------------------------ users ------------------------------ */
export async function listUsers() {
  if (DEMO_MODE) return wait(load().users.map(({ password: _p, ...u }) => u)) // eslint-disable-line no-unused-vars
  return (await fsList('users')).map((u) => ({ uid: u.id, ...u }))
}
export async function getUser(id) {
  if (DEMO_MODE) {
    const u = load().users.find((x) => x.uid === id)
    if (!u) return null
    const { password: _p, ...rest } = u // eslint-disable-line no-unused-vars
    return rest
  }
  const u = await fsGet('users', id)
  return u && { uid: u.id, ...u }
}
export async function setUserDisabled(id, disabled) {
  if (DEMO_MODE) { const s = load(); s.users.find((x) => x.uid === id).disabled = disabled; save(s); return }
  await updateDoc(doc(db, 'users', id), { disabled })
}

/* ------------------------------ uploads ------------------------------ */
// Photos are resized in the browser before upload (saves storage cost & loads faster).
async function compress(file, maxSide = 1400, quality = 0.78) {
  if (!file.type.startsWith('image/')) return file
  const bmp = await createImageBitmap(file)
  const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height))
  const c = document.createElement('canvas')
  c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale)
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height)
  return new Promise((r) => c.toBlob(r, 'image/jpeg', quality))
}

export async function uploadFile(file, folder, user) {
  const isImg = file.type.startsWith('image/')
  if (!isImg && file.type !== 'application/pdf') throw new Error('Only images or PDF files are allowed')
  if (file.size > 10 * 1024 * 1024) throw new Error('File is larger than 10 MB')
  if (DEMO_MODE) {
    const blob = isImg ? await compress(file, 900, 0.65) : file
    if (!isImg && blob.size > 600 * 1024) throw new Error('In demo mode PDFs must be under 600 KB')
    return new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(blob) })
  }
  const blob = isImg ? await compress(file) : file
  const name = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}.${isImg ? 'jpg' : 'pdf'}`
  const r = ref(storage, `uploads/${user.uid}/${folder}/${name}`)
  await uploadBytes(r, blob, { contentType: isImg ? 'image/jpeg' : 'application/pdf' })
  return getDownloadURL(r)
}
