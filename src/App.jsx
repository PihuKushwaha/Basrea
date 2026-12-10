import { useEffect, lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, useLocation, Link } from 'react-router-dom'
import { AuthProvider, RequireAuth } from './lib/auth'
import Layout from './components/Layout'
import Home from './pages/Home'
import SearchPage from './pages/Search'
import PropertyDetail from './pages/PropertyDetail'
import { ProjectsList, ProjectDetail } from './pages/Projects'
import Services from './pages/Services'
import Policies from './pages/Policies'
import { Login, Signup } from './pages/account/Auth'
const Dashboard = lazy(() => import('./pages/account/Dashboard'))
const PostProperty = lazy(() => import('./pages/account/PostProperty'))
const PostProject = lazy(() => import('./pages/account/PostProject'))
const Admin = lazy(() => import('./pages/admin/Admin'))

function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

function NotFound() {
  return (
    <div className="container-x py-24 text-center">
      <p className="font-display text-6xl text-forest-900">404</p>
      <p className="mt-2 text-ink/60">This page doesn't exist.</p>
      <Link to="/" className="btn-primary mt-6">Go home</Link>
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Suspense fallback={<div className="py-24 text-center text-ink/50">Loading…</div>}>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/property/:id" element={<PropertyDetail />} />
            <Route path="/projects" element={<ProjectsList />} />
            <Route path="/projects/:id" element={<ProjectDetail />} />
            <Route path="/services" element={<Services />} />
            <Route path="/policies" element={<Policies />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
            <Route path="/post-property" element={<RequireAuth roles={['owner', 'dealer', 'builder', 'admin']}><PostProperty /></RequireAuth>} />
            <Route path="/post-project" element={<RequireAuth roles={['builder', 'admin']}><PostProject /></RequireAuth>} />
            <Route path="/admin" element={<RequireAuth roles={['admin']}><Admin /></RequireAuth>} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  )
}
