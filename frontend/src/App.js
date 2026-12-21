import { useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation, Outlet, Link } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import ClerkAuthProvider from "@/components/auth/ClerkAuthProvider";
import SiteProvider from "@/context/SiteContext";
import CartProvider from "@/context/CartContext";
import SmoothScroll from "@/components/ui/SmoothScroll";
import ErrorBoundary from "@/components/ui/ErrorBoundary";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";
import CartDrawer from "@/components/ui/CartDrawer";
import Home from "@/pages/Home";
import Talents from "@/pages/Talents";
import TalentDetail from "@/pages/TalentDetail";
import { NewsList, NewsDetail } from "@/pages/News";
import Shop from "@/pages/Shop";
import Music from "@/pages/Music";
import Audition from "@/pages/Audition";
import Community from "@/pages/Community";
import { SignInPage, SignUpPage } from "@/pages/Auth";
import AdminApp from "@/pages/admin/AdminApp";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function PublicLayout() {
  return (
    <>
      <Navbar />
      <Outlet />
      <Footer />
      <CartDrawer />
    </>
  );
}

function NotFound() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-4 text-center px-6" data-testid="not-found">
      <div className="font-jp text-8xl font-black text-white/5">404</div>
      <p className="font-display font-bold text-2xl text-zinc-100">Dimensi tidak ditemukan</p>
      <p className="text-sm text-zinc-500">Halaman yang kamu cari mungkin telah berpindah dimensi.</p>
      <Link to="/" className="mt-2 px-6 py-2.5 rounded-full bg-[var(--brand)] text-black font-bold text-sm uppercase tracking-wider" data-testid="not-found-home">
        Kembali ke Beranda
      </Link>
    </main>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <ScrollToTop />
        <ClerkAuthProvider>
          <SiteProvider>
            <CartProvider>
              <SmoothScroll />
              <Routes>
                <Route element={<PublicLayout />}>
                  <Route path="/" element={<Home />} />
                  <Route path="/talents" element={<Talents />} />
                  <Route path="/talents/:id" element={<TalentDetail />} />
                  <Route path="/news" element={<NewsList />} />
                  <Route path="/news/:id" element={<NewsDetail />} />
                  <Route path="/shop" element={<Shop />} />
                  <Route path="/music" element={<Music />} />
                  <Route path="/audition" element={<Audition />} />
                  <Route path="/community" element={<Community />} />
                </Route>
                <Route path="/sign-in" element={<SignInPage />} />
                <Route path="/sign-up" element={<SignUpPage />} />
                <Route path="/admin/*" element={<AdminApp />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
              <Toaster position="bottom-right" richColors theme="dark" />
            </CartProvider>
          </SiteProvider>
        </ClerkAuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
