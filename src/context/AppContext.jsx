import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { authService } from '../services/authService'
import { enrollmentService } from '../services/enrollmentService'
import { getInitialDemoState, saveDemoState } from '../services/demoStore'
import { interactionService } from '../services/interactionService'
import { isApiMode, isDemoMode } from '../services/apiClient'
import { publicationService } from '../services/publicationService'
import { userService } from '../services/userService'

const AppContext = createContext(null)
const makeId = (prefix = 'id') => `${prefix}-${globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`}`
const emptyState = () => ({ currentUserId: null, users: [], publications: [] })

function collectUsers(currentUser, publications, existing = []) {
  const byId = new Map()
  ;[...existing, currentUser, ...publications.flatMap((item) => [item.author, ...(item.comments || []).map((comment) => comment.author)])]
    .filter(Boolean)
    .forEach((user) => byId.set(user.id, { ...byId.get(user.id), ...user }))
  return [...byId.values()]
}

export function AppProvider({ children }) {
  const [state, setState] = useState(() => isDemoMode ? getInitialDemoState() : emptyState())
  const [toast, setToast] = useState(null)
  const [authReady, setAuthReady] = useState(!isApiMode)
  const currentUser = state.users.find((user) => user.id === state.currentUserId) || null

  useEffect(() => {
    if (!isDemoMode) return
    saveDemoState(state)
  }, [state])

  useEffect(() => {
    if (!isApiMode) return undefined
    let active = true
    const restoreSession = async () => {
      try {
        const user = await authService.currentUser()
        const publications = await publicationService.list()
        if (active) setState({ currentUserId: user.id, users: collectUsers(user, publications), publications })
      } catch (error) {
        if (active) {
          setState(emptyState())
          if (error.status && error.status !== 401) setToast({ id: Date.now(), message: error.message, kind: 'error' })
        }
      } finally {
        if (active) setAuthReady(true)
      }
    }
    restoreSession()
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(null), 4500)
    return () => window.clearTimeout(timer)
  }, [toast])

  const notify = useCallback((message, kind = 'success') => setToast({ id: Date.now(), message, kind }), [])
  const dismissToast = useCallback(() => setToast(null), [])

  const applyApiUser = useCallback(async (user) => {
    const publications = await publicationService.list()
    setState((previous) => ({ currentUserId: user.id, users: collectUsers(user, publications, previous.users), publications }))
    setAuthReady(true)
    return user
  }, [])

  const loadPublication = useCallback(async (publicationId) => {
    if (!isApiMode) return state.publications.find((item) => item.id === publicationId) || null
    const cached = state.publications.find((item) => item.id === publicationId)
    if (cached?.commentsLoaded) return cached
    const publication = await publicationService.get(publicationId)
    const complete = { ...publication, comments: publication.comments || [], commentsLoaded: true }
    setState((previous) => ({
      ...previous,
      publications: previous.publications.some((item) => item.id === complete.id)
        ? previous.publications.map((item) => item.id === complete.id ? complete : item)
        : [complete, ...previous.publications],
      users: collectUsers(currentUser, [complete], previous.users),
    }))
    return complete
  }, [currentUser, state.publications])

  const signInDemo = useCallback(() => {
    setState((previous) => ({ ...previous, currentUserId: previous.users[0]?.id || null }))
  }, [])

  const signIn = useCallback(async (credentials) => {
    if (!isApiMode) { signInDemo(); return state.users[0] || null }
    const user = await authService.signIn(credentials)
    return applyApiUser(user)
  }, [applyApiUser, signInDemo, state.users])

  const registerDemo = useCallback((profile) => {
    const name = profile.name.trim()
    const user = {
      id: makeId('user'), name, city: profile.city.trim(),
      bio: profile.bio?.trim() || 'Estou aqui para aprender, compartilhar experiências e conhecer pessoas.',
      skills: [], avatar: '', initials: name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase(),
      joinedAt: new Date().toISOString().slice(0, 10),
    }
    setState((previous) => ({ ...previous, users: [...previous.users, user], currentUserId: user.id }))
    return user
  }, [])

  const register = useCallback(async (profile) => {
    if (!isApiMode) return registerDemo(profile)
    const user = await authService.register(profile)
    return applyApiUser(user)
  }, [applyApiUser, registerDemo])

  const signOut = useCallback(async () => {
    if (isApiMode) {
      await authService.signOut()
      setState(emptyState())
      return
    }
    setState((previous) => ({ ...previous, currentUserId: null }))
  }, [])

  const updateProfile = useCallback(async (updates) => {
    if (!currentUser) return null
    if (isApiMode) {
      const updated = await userService.updateProfile(updates)
      setState((previous) => ({ ...previous, users: collectUsers(updated, previous.publications, previous.users) }))
      return updated
    }
    setState((previous) => ({
      ...previous,
      users: previous.users.map((user) => user.id === currentUser.id ? { ...user, ...updates } : user),
    }))
    return { ...currentUser, ...updates }
  }, [currentUser])

  const savePublication = useCallback(async (publication, publish = true) => {
    if (!currentUser) return null
    if (isApiMode) {
      const payload = { ...publication, status: publish ? 'published' : 'draft' }
      const saved = publication.id
        ? await publicationService.update(publication.id, payload)
        : await publicationService.create(payload)
      setState((previous) => ({
        ...previous,
        publications: [saved, ...previous.publications.filter((item) => item.id !== saved.id)],
        users: collectUsers(currentUser, [saved, ...previous.publications], previous.users),
      }))
      return saved
    }
    const id = publication.id || makeId('pub')
    const entry = {
      ...publication, id, authorId: currentUser.id, status: publish ? 'published' : 'draft',
      createdAt: publication.createdAt || new Date().toISOString().slice(0, 10),
      likedBy: publication.likedBy || [], enrolledBy: publication.enrolledBy || [],
      interestedBy: publication.interestedBy || [], comments: publication.comments || [], lessons: publication.lessons || [],
    }
    setState((previous) => ({
      ...previous,
      publications: previous.publications.some((item) => item.id === id)
        ? previous.publications.map((item) => item.id === id ? { ...item, ...entry } : item)
        : [entry, ...previous.publications],
    }))
    return entry
  }, [currentUser])

  const deletePublication = useCallback(async (id) => {
    if (isApiMode) await publicationService.remove(id)
    setState((previous) => ({ ...previous, publications: previous.publications.filter((item) => item.id !== id) }))
  }, [])

  const updatePublicationState = useCallback((updated) => {
    if (!updated) return
    setState((previous) => ({
      ...previous,
      publications: previous.publications.map((item) => item.id === updated.id
        ? { ...updated, comments: item.comments || [], commentsLoaded: item.commentsLoaded }
        : item),
      users: collectUsers(currentUser, [updated], previous.users),
    }))
  }, [currentUser])

  const toggleLike = useCallback(async (publicationId) => {
    if (isApiMode) {
      const updated = await interactionService.toggleLike(publicationId)
      updatePublicationState(updated)
      return updated
    }
    if (!currentUser) return
    setState((previous) => ({
      ...previous,
      publications: previous.publications.map((item) => {
        if (item.id !== publicationId) return item
        const liked = item.likedBy.includes(currentUser.id)
        return { ...item, likedBy: liked ? item.likedBy.filter((id) => id !== currentUser.id) : [...item.likedBy, currentUser.id] }
      }),
    }))
  }, [currentUser, updatePublicationState])

  const addComment = useCallback(async (publicationId, text) => {
    if (!currentUser || !text.trim()) return null
    if (isApiMode) {
      const comment = await interactionService.comment(publicationId, text.trim())
      setState((previous) => ({
        ...previous,
        publications: previous.publications.map((item) => item.id === publicationId ? {
          ...item,
          comments: [...(item.comments || []), comment],
          commentCount: (item.commentCount ?? item.comments?.length ?? 0) + 1,
        } : item),
        users: collectUsers(currentUser, [{ comments: [comment] }], previous.users),
      }))
      return comment
    }
    const comment = { id: makeId('comment'), authorId: currentUser.id, text: text.trim(), createdAt: new Date().toISOString().slice(0, 10) }
    setState((previous) => ({
      ...previous,
      publications: previous.publications.map((item) => item.id === publicationId ? { ...item, comments: [...item.comments, comment] } : item),
    }))
    return comment
  }, [currentUser])

  const toggleParticipation = useCallback(async (publicationId, kind) => {
    if (!currentUser) return null
    if (isApiMode) {
      const publication = state.publications.find((item) => item.id === publicationId)
      const isCourse = kind === 'enroll'
      const active = isCourse ? Boolean(publication?.enrolled) : Boolean(publication?.interested)
      const updated = isCourse
        ? active ? await enrollmentService.cancel(publicationId) : await enrollmentService.enroll(publicationId)
        : active ? await enrollmentService.removeInterest(publicationId) : await enrollmentService.expressInterest(publicationId)
      updatePublicationState(updated)
      return updated
    }
    const field = kind === 'enroll' ? 'enrolledBy' : 'interestedBy'
    setState((previous) => ({
      ...previous,
      publications: previous.publications.map((item) => {
        if (item.id !== publicationId) return item
        const people = item[field] || []
        const joined = people.includes(currentUser.id)
        return { ...item, [field]: joined ? people.filter((id) => id !== currentUser.id) : [...people, currentUser.id] }
      }),
    }))
  }, [currentUser, state.publications, updatePublicationState])

  const value = useMemo(() => ({
    users: state.users,
    publications: state.publications,
    currentUser,
    isAuthenticated: Boolean(currentUser),
    authReady,
    isDemoMode,
    toast,
    notify,
    dismissToast,
    signInDemo,
    signIn,
    registerDemo,
    register,
    signOut,
    updateProfile,
    savePublication,
    loadPublication,
    deletePublication,
    toggleLike,
    addComment,
    toggleParticipation,
  }), [state, currentUser, authReady, toast, notify, dismissToast, signInDemo, signIn, registerDemo, register, signOut, updateProfile, savePublication, loadPublication, deletePublication, toggleLike, addComment, toggleParticipation])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp precisa ser usado dentro de AppProvider.')
  return context
}
