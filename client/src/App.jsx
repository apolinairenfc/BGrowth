import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import MainNavbar from './components/MainNavbar';
import CheckoutPage from './pages/CheckoutPage';
import LoginPage from './pages/LoginPage';
import AdminLoginPage from './components/admin/AdminLoginPage';
import AdminProductList from './components/admin/AdminProductList';
import AdminProductEdit from './components/admin/AdminProductEdit';
import AdminCategoryList from './components/admin/AdminCategoryList';
import AdminCategoryEdit from './components/admin/AdminCategoryEdit';
import { HomeWebpage } from './screens/HomeWebpage/HomeWebpage';
import SearchResults from './pages/SearchResults';
import ProductDetail from './pages/ProductDetail';
import AllProducts from './pages/AllProducts';
import PanierHybride from "./pages/PanierHybride";
import ShippingStep from "./pages/ShippingStep";
import Orders from './pages/Orders';
import OrderDetail from './pages/OrderDetail';
import Profile from './pages/Profile';
import AProposPage from './pages/AProposPage';
import ToastHost from './components/ToastHost';
import ConfirmHost from './components/ConfirmHost';

export default function App() {
  return (
    <Router>
      <MainNavbar />
      <ToastHost />
      <ConfirmHost />
      <div className="min-h-screen w-full flex justify-center">
        <div className="w-full max-w-[1920px]">{/* Suppression de la navbar temporaire */}
          <Routes>
            <Route path="/" element={<HomeWebpage />} />
            <Route path="/apropos" element={<AProposPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<LoginPage />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin/products" element={<AdminProductList />} />
            <Route path="/admin/products/edit/:id" element={<AdminProductEdit />} />
            <Route path="/admin/categories" element={<AdminCategoryList />} />
            <Route path="/admin/categories/edit/:id" element={<AdminCategoryEdit />} />
            <Route path="/admin/categories/new" element={<AdminCategoryEdit />} />
            <Route path="/search" element={<SearchResults />} />
            <Route path="/search/:query" element={<SearchResults />} />
            <Route path="/products" element={<AllProducts />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/Panier" element={<PanierHybride />} />
            <Route path="/shipping" element={<ShippingStep />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/orders/:id" element={<OrderDetail />} />
            <Route path="/profile" element={<Profile />} />

          </Routes>
        </div>
      </div>
    </Router>
  );
}
