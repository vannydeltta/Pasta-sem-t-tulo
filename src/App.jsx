import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '../componetes/interfacedousuario/AuthContext';
import { ToastProvider } from '../componetes/interfacedousuario/ToastContext';
import { ClientGuard, CleanerGuard, AdminGuard, GuestGuard } from '../componetes/interfacedousuario/AuthGuard';
import Layout from '../Layout.jsx';
import Home from '../arquivos/Home.jsx';
import Precos from '../arquivos/Precos.jsx';
import Cadastro from '../arquivos/Cadastro.jsx';
import ClientDashboard from '../arquivos/ClientDashboard.jsx';
import BookCleaning from '../arquivos/BookCleaning.jsx';
import ClientRequests from '../arquivos/ClientRequests.jsx';
import ClientProfilePage from '../arquivos/ClientProfilePage.jsx';
import CleanerDashboard from '../arquivos/CleanerDashboard.jsx';
import CleanerSchedule from '../arquivos/CleanerSchedule.jsx';
import CleanerAvailability from '../arquivos/CleanerAvailability.jsx';
import CleanerWithdrawals from '../arquivos/CleanerWithdrawals.jsx';
import CleanerProfile from '../arquivos/CleanerProfile.jsx';
import CleanerRewards from '../arquivos/CleanerRewards.jsx';
import AdminDashboard from '../arquivos/AdminDashboard.jsx';
import AdminCleaners from '../arquivos/AdminCleaners.jsx';
import AdminRequests from '../arquivos/AdminRequests.jsx';
import AdminWithdrawals from '../arquivos/AdminWithdrawals.jsx';
import AdminSupport from '../arquivos/AdminSupport.jsx';
import AdminSettings from '../arquivos/AdminSettings.jsx';
import PaymentMethods from '../arquivos/PaymentMethods.jsx';

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <Router>
          <Routes>
            {/* Rotas públicas */}
            <Route path="/" element={<GuestGuard><Layout currentPageName="Home"><Home /></Layout></GuestGuard>} />
            <Route path="/home" element={<GuestGuard><Layout currentPageName="Home"><Home /></Layout></GuestGuard>} />
            <Route path="/precos" element={<Layout currentPageName="Precos"><Precos /></Layout>} />
            <Route path="/cadastro" element={<GuestGuard><Layout currentPageName="Cadastro"><Cadastro /></Layout></GuestGuard>} />

            {/* Rotas do cliente */}
            <Route path="/clientdashboard" element={<ClientGuard><Layout currentPageName="ClientDashboard"><ClientDashboard /></Layout></ClientGuard>} />
            <Route path="/bookcleaning" element={<ClientGuard><Layout currentPageName="BookCleaning"><BookCleaning /></Layout></ClientGuard>} />
            <Route path="/clientrequests" element={<ClientGuard><Layout currentPageName="ClientRequests"><ClientRequests /></Layout></ClientGuard>} />
            <Route path="/clientprofilepage" element={<ClientGuard><Layout currentPageName="ClientProfilePage"><ClientProfilePage /></Layout></ClientGuard>} />

            {/* Rotas do cleaner */}
            <Route path="/cleanerdashboard" element={<CleanerGuard><Layout currentPageName="CleanerDashboard"><CleanerDashboard /></Layout></CleanerGuard>} />
            <Route path="/cleanerschedule" element={<CleanerGuard><Layout currentPageName="CleanerSchedule"><CleanerSchedule /></Layout></CleanerGuard>} />
            <Route path="/cleaneravailability" element={<CleanerGuard><Layout currentPageName="CleanerAvailability"><CleanerAvailability /></Layout></CleanerGuard>} />
            <Route path="/cleanerwithdrawals" element={<CleanerGuard><Layout currentPageName="CleanerWithdrawals"><CleanerWithdrawals /></Layout></CleanerGuard>} />
            <Route path="/cleanerprofile" element={<CleanerGuard><Layout currentPageName="CleanerProfile"><CleanerProfile /></Layout></CleanerGuard>} />
            <Route path="/cleanerrewards" element={<CleanerGuard><Layout currentPageName="CleanerRewards"><CleanerRewards /></Layout></CleanerGuard>} />

            {/* Rotas do admin */}
            <Route path="/admindashboard" element={<AdminGuard><Layout currentPageName="AdminDashboard"><AdminDashboard /></Layout></AdminGuard>} />
            <Route path="/admincleaners" element={<AdminGuard><Layout currentPageName="AdminCleaners"><AdminCleaners /></Layout></AdminGuard>} />
            <Route path="/adminrequests" element={<AdminGuard><Layout currentPageName="AdminRequests"><AdminRequests /></Layout></AdminGuard>} />
            <Route path="/adminwithdrawals" element={<AdminGuard><Layout currentPageName="AdminWithdrawals"><AdminWithdrawals /></Layout></AdminGuard>} />
            <Route path="/adminsupport" element={<AdminGuard><Layout currentPageName="AdminSupport"><AdminSupport /></Layout></AdminGuard>} />
            <Route path="/adminsettings" element={<AdminGuard><Layout currentPageName="AdminSettings"><AdminSettings /></Layout></AdminGuard>} />

            {/* Rota de métodos de pagamento (pode ser acessada por todos os tipos de usuário) */}
            <Route path="/paymentmethods" element={<Layout currentPageName="PaymentMethods"><PaymentMethods /></Layout>} />
          </Routes>
        </Router>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;