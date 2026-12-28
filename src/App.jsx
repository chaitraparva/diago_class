import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import Courses from './pages/Courses'
import CourseDetail from './pages/CourseDetail'
import Learn from './pages/Learn'
import Checkout from './pages/Checkout'
import { LiveList, LiveDetail } from './pages/Live'
import { PodcastHome, Episode } from './pages/Podcast'
import { Login, Signup, ForgotPassword } from './pages/Auth'
import Dashboard from './pages/Dashboard'
import { About, Contact, Legal, Leadership, Testimonials } from './pages/Static'
import { BlogList, BlogPost } from './pages/Blog'
import Careers from './pages/Careers'
import Cart from './pages/Cart'
import { UpdatePassword } from './pages/Account'
import Profile from './pages/Profile'
import NotFound from './pages/NotFound'
import { AdminLogin, AdminApp } from './pages/Admin'

export default function App() {
  return (
    <Routes>
      {/* Full-screen auth pages (no nav/footer) */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Admin console (own layout) */}
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin/:section?" element={<AdminApp />} />

      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="courses" element={<Courses />} />
        <Route path="courses/:id" element={<CourseDetail />} />
        <Route path="learn/:courseId/:lessonId" element={<Learn />} />
        <Route path="checkout/:kind/:id" element={<Checkout />} />
        <Route path="live" element={<LiveList />} />
        <Route path="live/:id" element={<LiveDetail />} />
        <Route path="podcast" element={<PodcastHome />} />
        <Route path="podcast/:id" element={<Episode />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="about" element={<About />} />
        <Route path="leadership" element={<Leadership />} />
        <Route path="testimonials" element={<Testimonials />} />
        <Route path="blog" element={<BlogList />} />
        <Route path="blog/:id" element={<BlogPost />} />
        <Route path="careers" element={<Careers />} />
        <Route path="cart" element={<Cart />} />
        <Route path="account/password" element={<UpdatePassword />} />
        <Route path="account/profile" element={<Profile />} />
        <Route path="contact" element={<Contact />} />
        <Route path="privacy" element={<Legal page="privacy" />} />
        <Route path="terms" element={<Legal page="terms" />} />
        <Route path="disclaimer" element={<Legal page="disclaimer" />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
