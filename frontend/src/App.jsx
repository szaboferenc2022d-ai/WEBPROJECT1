import './App.css'
import LoginForm from './components/LoginForm'
import RegForm from './components/RegFrom'
import UserForm from './components/UserFrom'
import Home from './components/Home'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import MultiForm from './components/MultiFrom'
import AdminPage from './components/AdminPage'
import TestForm from './components/TestFrom'
import UserProfile from './components/UserProfile'

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { ThemeProvider } from './contexts/ThemeContext'
import { CartProvider } from './contexts/CartContext'

function App() {
  return (
    <ThemeProvider>
      <CartProvider>
        <Router>
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<LoginForm />} />
            <Route path="/register" element={<RegForm />} />
            <Route path="/user" element={<UserForm />} />
            <Route path="/multi-form" element={<MultiForm />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/test" element={<TestForm />} />
            <Route path="/usersprofile" element={<UserProfile />} />
          </Routes>
          <Footer />
        </Router>
      </CartProvider>
    </ThemeProvider>
  )
}

export default App