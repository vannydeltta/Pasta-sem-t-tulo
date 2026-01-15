import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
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
    <Router>
      <Routes>
        <Route path="/" element={<Layout currentPageName="Home"><Home /></Layout>} />
        <Route path="/home" element={<Layout currentPageName="Home"><Home /></Layout>} />
        <Route path="/precos" element={<Layout currentPageName="Precos"><Precos /></Layout>} />
        <Route path="/cadastro" element={<Layout currentPageName="Cadastro"><Cadastro /></Layout>} />
        <Route path="/clientdashboard" element={<Layout currentPageName="ClientDashboard"><ClientDashboard /></Layout>} />
        <Route path="/bookcleaning" element={<Layout currentPageName="BookCleaning"><BookCleaning /></Layout>} />
        <Route path="/clientrequests" element={<Layout currentPageName="ClientRequests"><ClientRequests /></Layout>} />
        <Route path="/clientprofilepage" element={<Layout currentPageName="ClientProfilePage"><ClientProfilePage /></Layout>} />
        <Route path="/cleanerdashboard" element={<Layout currentPageName="CleanerDashboard"><CleanerDashboard /></Layout>} />
        <Route path="/cleanerschedule" element={<Layout currentPageName="CleanerSchedule"><CleanerSchedule /></Layout>} />
        <Route path="/cleaneravailability" element={<Layout currentPageName="CleanerAvailability"><CleanerAvailability /></Layout>} />
        <Route path="/cleanerwithdrawals" element={<Layout currentPageName="CleanerWithdrawals"><CleanerWithdrawals /></Layout>} />
        <Route path="/cleanerprofile" element={<Layout currentPageName="CleanerProfile"><CleanerProfile /></Layout>} />
        <Route path="/cleanerrewards" element={<Layout currentPageName="CleanerRewards"><CleanerRewards /></Layout>} />
        <Route path="/admindashboard" element={<Layout currentPageName="AdminDashboard"><AdminDashboard /></Layout>} />
        <Route path="/admincleaners" element={<Layout currentPageName="AdminCleaners"><AdminCleaners /></Layout>} />
        <Route path="/adminrequests" element={<Layout currentPageName="AdminRequests"><AdminRequests /></Layout>} />
        <Route path="/adminwithdrawals" element={<Layout currentPageName="AdminWithdrawals"><AdminWithdrawals /></Layout>} />
        <Route path="/adminsupport" element={<Layout currentPageName="AdminSupport"><AdminSupport /></Layout>} />
        <Route path="/adminsettings" element={<Layout currentPageName="AdminSettings"><AdminSettings /></Layout>} />
        <Route path="/paymentmethods" element={<Layout currentPageName="PaymentMethods"><PaymentMethods /></Layout>} />
      </Routes>
    </Router>
  );
}

export default App;