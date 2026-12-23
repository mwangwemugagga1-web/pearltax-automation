import { useEffect } from 'react'
import { Navigate, Routes, Route, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import Home from './pages/Home.jsx'
import Services from './pages/Services.jsx'
import Calculators from './pages/Calculators.jsx'
import Compliance from './pages/Compliance.jsx'
import Onboard from './pages/Onboard.jsx'
import Payroll from './pages/Payroll.jsx'
import Portals from './pages/Portals.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Engagement from './pages/Engagement.jsx'
import Login from './pages/Login.jsx'
import TaxLaws from './pages/TaxLaws.jsx'
import TaxGuide from './pages/TaxGuide.jsx'
import Training from './pages/Training.jsx'
import Guide from './pages/Guide.jsx'
import Download from './pages/Download.jsx'
import News from './pages/News.jsx'
import Filings from './pages/Filings.jsx'
import ClientPortal from './pages/ClientPortal.jsx'
import Admin from './pages/Admin.jsx'
import ChatBot from './components/ChatBot.jsx'
import { roleHome, useAuth } from './lib/auth.js'
import { startLawAutoSync } from './lib/lawSync.js'
import { startNewsAutoSync } from './lib/newsSync.js'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

// Any signed-in account (staff or client). Used for the filing desk, where a
// client files for their own business and staff can file for any client.
function RequireAuth({ children }) {
  const user = useAuth()
  const location = useLocation()
  if (!user) {
    const next = encodeURIComponent(location.pathname + location.search)
    return <Navigate to={`/login?next=${next}`} replace />
  }
  return children
}

// Role-protected areas: staff tools + admin backend need an admin account; the
// client portal needs a client account. Signed-in users who land on the wrong
// side are sent to their own home.
function RequireRole({ role, children }) {
  const user = useAuth()
  const location = useLocation()
  if (!user) {
    const next = encodeURIComponent(location.pathname + location.search)
    return <Navigate to={`/login?next=${next}`} replace />
  }
  if (user.role !== role) return <Navigate to={roleHome(user)} replace />
  return children
}

export default function App() {
  // Start the background feeds (each runs once for the whole app):
  //  * automatic law-library sync
  //  * Big Four tax news auto-update
  useEffect(() => {
    startLawAutoSync()
    startNewsAutoSync()
  }, [])

  return (
    <div className="flex min-h-screen flex-col">
      <ScrollToTop />
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<Services />} />
          <Route path="/training" element={<Training />} />
          <Route path="/guide" element={<Guide />} />
          <Route path="/download" element={<Download />} />
          <Route path="/news" element={<News />} />
          <Route path="/tax-guide" element={<TaxGuide />} />
          <Route path="/calculators" element={<Calculators />} />
          <Route path="/portals" element={<Portals />} />
          <Route path="/compliance" element={<Compliance />} />
          <Route path="/onboard" element={<Onboard />} />
          <Route path="/tax-laws" element={<TaxLaws />} />
          <Route path="/login" element={<Login />} />

          {/* Filing desk: any signed-in account (clients file for their own business) */}
          <Route
            path="/filings"
            element={
              <RequireAuth>
                <Filings />
              </RequireAuth>
            }
          />

          {/* Client portal: client accounts only */}
          <Route
            path="/portal"
            element={
              <RequireRole role="client">
                <ClientPortal />
              </RequireRole>
            }
          />

          {/* Staff / admin tools */}
          <Route
            path="/admin"
            element={
              <RequireRole role="admin">
                <Admin />
              </RequireRole>
            }
          />
          <Route
            path="/payroll"
            element={
              <RequireRole role="admin">
                <Payroll />
              </RequireRole>
            }
          />
          <Route
            path="/dashboard"
            element={
              <RequireRole role="admin">
                <Dashboard />
              </RequireRole>
            }
          />
          <Route
            path="/dashboard/engagement/:id"
            element={
              <RequireRole role="admin">
                <Engagement />
              </RequireRole>
            }
          />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      <Footer />
      <ChatBot />
    </div>
  )
}
