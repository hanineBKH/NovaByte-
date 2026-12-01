import { Route, Routes } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Home from './pages/Home';
import Catalog from './pages/Catalog';
import ProductDetail from './pages/ProductDetail';
import CartPage from './pages/Cart';
import Checkout from './pages/Checkout';
import Confirmation from './pages/Confirmation';
import Orders from './pages/Orders';
import Builder from './pages/Builder';
import Auth from './pages/Auth';
import Wishlist from './pages/Wishlist';
import Admin from './pages/Admin';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="catalogue" element={<Catalog />} />
        <Route path="produit/:slug" element={<ProductDetail />} />
        <Route path="configurateur" element={<Builder />} />
        <Route path="panier" element={<CartPage />} />
        <Route path="paiement" element={<Checkout />} />
        <Route path="confirmation/:orderId" element={<Confirmation />} />
        <Route path="commandes" element={<Orders />} />
        <Route path="favoris" element={<Wishlist />} />
        <Route path="admin" element={<Admin />} />
        <Route path="connexion" element={<Auth />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
