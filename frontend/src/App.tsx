import React from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { SmoothScroll } from "./components/SmoothScroll";
import { BackgroundMusic } from "./components/BackgroundMusic";
import { HomePage } from "./pages/HomePage";
import { AboutPage } from "./pages/AboutPage";
import { EventsPage } from "./pages/EventsPage";
import { EventDetailPage } from "./pages/EventDetailPage";
import { BlogPage } from "./pages/BlogPage";
import { BlogDetailPage } from "./pages/BlogDetailPage";
import {
  AdminPage,
  CampaignsPage,
  ContactPage,
  CsrPage,
  DonatePage,
  GalleryPage,
  LegalPage,
  MembershipPage,
  PortalPage,
  TransparencyPage,
  VolunteerPage,
} from "./pages/SecondaryPages";

export function App() {
  return (
    <BrowserRouter>
      <SmoothScroll />
      <BackgroundMusic />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/campaigns" element={<CampaignsPage />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/events/:slug" element={<EventDetailPage />} />
        <Route path="/blog" element={<BlogPage />} />
        <Route path="/blog/:slug" element={<BlogDetailPage />} />
        <Route path="/membership" element={<MembershipPage />} />
        <Route path="/donate" element={<DonatePage />} />
        <Route path="/volunteer" element={<VolunteerPage />} />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="/csr" element={<CsrPage />} />
        <Route path="/transparency" element={<TransparencyPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/legal" element={<LegalPage />} />
        <Route path="/portal" element={<PortalPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
