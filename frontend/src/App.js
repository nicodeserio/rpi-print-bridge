import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import { LangProvider } from "@/lang-context";
import GuestHome from "@/pages/GuestHome";
import OrderPage from "@/pages/OrderPage";
import SuccessPage from "@/pages/SuccessPage";
import AdminLogin from "@/pages/admin/Login";
import AdminOrders from "@/pages/admin/Orders";
import AdminOrderDetail from "@/pages/admin/OrderDetail";
import AdminMenus from "@/pages/admin/Menus";
import AdminKidsMenu from "@/pages/admin/KidsMenu";
import AdminPreview from "@/pages/admin/Preview";
import AdminPrinter from "@/pages/admin/Printer";
import AdminQR from "@/pages/admin/QR";
import AdminSettings from "@/pages/admin/Settings";
import AdminSummary from "@/pages/admin/Summary";

function App() {
  return (
    <div className="App">
      <LangProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<GuestHome />} />
            <Route path="/order" element={<OrderPage />} />
            <Route path="/success" element={<SuccessPage />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminOrders />} />
            <Route path="/admin/order/:id" element={<AdminOrderDetail />} />
            <Route path="/admin/menus" element={<AdminMenus />} />
            <Route path="/admin/kids-menu" element={<AdminKidsMenu />} />
            <Route path="/admin/preview" element={<AdminPreview />} />
            <Route path="/admin/printer" element={<AdminPrinter />} />
            <Route path="/admin/qr" element={<AdminQR />} />
            <Route path="/admin/settings" element={<AdminSettings />} />
            <Route path="/admin/summary" element={<AdminSummary />} />
          </Routes>
        </BrowserRouter>
      </LangProvider>
    </div>
  );
}

export default App;
