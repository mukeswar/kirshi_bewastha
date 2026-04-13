// AppRouter.jsx
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "../pages/Login";
import Register from "../pages/Register";
import MainLayout from "../layouts/MainLayout";
import LandingPage from "../pages/LandingPage";
import AdminUserRoute from "./Admin/AdminUserRoute";
import AdminDash from "../pages/Admin/AdminDash";
import FarmerUserRoute from "./Farmer/FarmerUserRoute";
import FarmerDash from "../pages/Farmer/FarmerDash";
import CustomerUserRoute from "./Customer/CustomerUserRoute";
import AdminLayout from "../layouts/Admin/AdminLayout";
import FarmerLayout from "../layouts/Farmer/FarmerLayout";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import FarmerProduct from "../pages/Farmer/FarmerProduct";
import AdminProduct from "../pages/Admin/AdminProduct";
import AdminMarket from "../pages/Admin/AdminMarket";
import AdminOrder from "../pages/Admin/AdminOrder";
import AdminUser from "../pages/Admin/AdminUser";
import AdminFeedback from "../pages/Admin/AdminFeedback";
import AdminNotification from "../pages/Admin/AdminNotification";
import AdminCategory from "../pages/Admin/AdminCategory";
import AdminSettings from "../pages/Admin/AdminSettings";
import FarmerMarket from "../pages/Farmer/FarmerMarket";
import AllProductsPage from "../pages/AllProductsPage";
import ProductPage from "../pages/ProductPage";
import Cart from "../pages/Customer/Cart";
import Favorites from "../pages/Customer/Favorites";
import Orders from "../pages/Customer/Orders";
import FarmerOrder from "../pages/Farmer/FarmerOrder";
import FarmerEarning from "../pages/Farmer/FarmerEarning";
import FarmerSettings from "../pages/Farmer/FarmerSettings";
import FarmerHelp from "../pages/Farmer/FarmerHelp";
import CustomerProfiles from "../pages/Customer/CustomerProfiles";

const queryClient = new QueryClient();

import BackButtonHandler from "../components/Mobile/BackButtonHandler";

const AppRouter = () => (
    <BrowserRouter>
        <BackButtonHandler />
        <QueryClientProvider client={queryClient}>
            <Routes>
                {/* Auth routes */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/" element={<MainLayout />}>
                    {/* All these paths show the same long LandingPage */}
                    <Route index element={<LandingPage />} />
                    <Route path="/latest" element={<LandingPage />} />
                    <Route path="/about" element={<LandingPage />} />
                    <Route path="/contact" element={<LandingPage />} />
                </Route>
                <Route path="/all-products" element={<AllProductsPage />} />
                <Route path="/products/:id" element={<ProductPage />} />


                <Route path="/admin/*" element={<AdminUserRoute />} >
                    {/* Admin specific routes can be nested here */}
                    <Route path="dashboard" element={<AdminLayout />} >
                        <Route index element={<AdminDash />} />
                        <Route path="approvals" element={<AdminProduct />} />
                        <Route path="prices" element={<AdminMarket />} />
                        <Route path="orders" element={<AdminOrder />} />
                        <Route path="users" element={<AdminUser />} />
                        <Route path="feedback" element={<AdminFeedback />} />
                        <Route path="notifications" element={<AdminNotification />} />
                        <Route path="categories" element={<AdminCategory />} />
                        <Route path="settings" element={<AdminSettings />} />
                    </Route>
                </Route>

                <Route path="/farmer/*" element={<FarmerUserRoute />} >
                    {/* Farmer specific routes can be nested here */}
                    <Route path="dashboard" element={<FarmerLayout />} >
                        <Route index element={<FarmerDash />} />
                        <Route path="products" element={<FarmerProduct />} />
                        <Route path="prices" element={<FarmerMarket />} />
                        <Route path="orders" element={<FarmerOrder />} />
                        <Route path="earnings" element={<FarmerEarning />} />
                        <Route path="settings" element={<FarmerSettings />} />
                        <Route path="support" element={<FarmerHelp />} />
                    </Route>
                </Route>

                <Route path="/customer/*" element={<CustomerUserRoute />} >
                    {/* Customer specific routes can be nested here */}
                    <Route index element={<LandingPage />} />
                    <Route path="cart" element={<Cart />} />
                    <Route path="orders" element={<Orders />} />
                    <Route path="favorites" element={<Favorites />} />
                    <Route path="profile" element={<CustomerProfiles />} />
                </Route>

            </Routes>
        </QueryClientProvider>
    </BrowserRouter>
);

export default AppRouter;
