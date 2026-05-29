import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { login, register, storeAuth } from '../services/authService'
import { requestPasswordReset } from '../services/passwordResetService'

function AuthPage({ onAuthenticated }) {
  const navigate = useNavigate()
  const [mode, setMode] = useState('login')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [isLoaded, setIsLoaded] = useState(false)
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [activeSection, setActiveSection] = useState('home')
  
  // State to manage which modal is currently open ('contact', 'privacy', 'terms', or null)
  const [activeModal, setActiveModal] = useState(null)
  
  const heroRef = useRef(null)
  const featuresRef = useRef(null)
  const whyChooseRef = useRef(null)
  const statsRef = useRef(null)
  const contactRef = useRef(null)

  // Loading animation
  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 300)
    return () => clearTimeout(timer)
  }, [])

  const handleLogin = async (payload) => {
    try {
      console.log('🔐 Login attempt with:', payload)
      setError(null)
      setLoading(true)
      const result = await login(payload)
      console.log('✅ Login successful:', result)
      storeAuth(result)
      console.log('💾 Auth stored, calling onAuthenticated')
      onAuthenticated(result.user)
      console.log('🚀 onAuthenticated called, navigating to dashboard')
      // Force navigation to dashboard
      navigate('/dashboard/overview', { replace: true })
    } catch (err) {
      console.error('❌ Login failed:', err)
      setError({
        type: 'error',
        title: 'Login Failed',
        message: err.response?.data?.message || 'Unable to sign in',
        submessage: 'Please check your credentials and try again.'
      })
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (payload) => {
    try {
      setError(null)
      setLoading(true)
      const result = await register(payload)
      storeAuth(result)
      onAuthenticated(result.user)
      // Force navigation to dashboard
      navigate('/dashboard/overview', { replace: true })
    } catch (err) {
      setError({
        type: 'error',
        title: 'Registration Failed',
        message: err.response?.data?.message || 'Unable to create account',
        submessage: 'Please check your information and try again.'
      })
    } finally {
      setLoading(false)
    }
  }

  const handleForgotPassword = async (email) => {
    try {
      setError(null)
      setLoading(true)
      const response = await requestPasswordReset(email)
      
      // Handle automated email response with professional UI
      if (response.emailSent) {
        // Show professional success message
        setError({
          type: 'success',
          title: 'Reset Email Sent!',
          message: `We've sent a password reset link to ${email}`,
          submessage: 'Please check your inbox and follow the instructions to reset your password.',
          previewUrl: response.previewUrl
        })
      } else if (response.resetToken && response.resetLink) {
        // Show reset link directly in UI for development
        setError({
          type: 'success',
          title: 'Reset Link Generated!',
          message: 'Your password reset link is ready',
          submessage: 'Click the link below to reset your password:',
          resetLink: response.resetLink
        })
      } else {
        setError({
          type: 'success',
          title: 'Reset Email Sent!',
          message: 'Please check your inbox for password reset instructions',
          submessage: 'If you don\'t see the email, check your spam folder.'
        })
      }
    } catch (err) {
      setError({
        type: 'error',
        title: 'Request Failed',
        message: err.response?.data?.message || 'Unable to send reset email',
        submessage: 'Please try again or contact support if the problem persists.'
      })
    } finally {
      setLoading(false)
    }
  }

  const scrollToSection = (ref, section) => {
    setActiveSection(section)
    ref.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const openAuth = (authMode) => {
    setMode(authMode)
    setShowAuthModal(true)
    setError(null)
  }

  const closeAuth = () => {
    setShowAuthModal(false)
    setError(null)
    setMode('login')
  }

  return (
    <div className={`min-h-screen bg-white transition-opacity duration-1000 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}>
      {/* Navigation Bar */}
      <nav className="fixed top-0 left-0 right-0 z-40 bg-white/80 backdrop-blur-lg border-b border-slate-200/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => scrollToSection(heroRef, 'home')}>
              <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg">
                <svg className="w-6 h-6" viewBox="0 0 60 60" fill="none">
                  <rect x="8" y="5" width="44" height="50" rx="6" fill="white" stroke="#2563eb" strokeWidth="2"/>
                  <rect x="16" y="15" width="28" height="35" rx="2" fill="#2563eb" fillOpacity="0.3"/>
                  <circle cx="30" cy="45" r="5" fill="#10b981"/>
                  <path d="M27 45 L29 47 L33 43" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                </svg>
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">SkillSync</span>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-8">
              <button onClick={() => scrollToSection(heroRef, 'home')} className={`text-sm font-medium transition-colors ${activeSection === 'home' ? 'text-blue-600' : 'text-slate-600 hover:text-slate-900'}`}>Home</button>
              <button onClick={() => scrollToSection(featuresRef, 'features')} className={`text-sm font-medium transition-colors ${activeSection === 'features' ? 'text-blue-600' : 'text-slate-600 hover:text-slate-900'}`}>Features</button>
              <button onClick={() => scrollToSection(contactRef, 'contact')} className={`text-sm font-medium transition-colors ${activeSection === 'contact' ? 'text-blue-600' : 'text-slate-600 hover:text-slate-900'}`}>Contact</button>
            </div>

            {/* Auth Buttons */}
            <div className="flex items-center gap-3">
              <button 
                onClick={() => openAuth('login')}
                className="hidden sm:block px-4 py-2 text-sm font-medium text-slate-700 hover:text-slate-900 transition-colors"
              >
                Sign In
              </button>
              <button 
                onClick={() => openAuth('register')}
                className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all hover:-translate-y-0.5"
              >
                Sign Up
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section - White */}
      <section ref={heroRef} className="pt-24 pb-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className={`transition-all duration-1000 ${isLoaded ? 'translate-x-0 opacity-100' : '-translate-x-8 opacity-0'}`}>
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 rounded-full mb-6">
                <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
                <span className="text-sm font-medium text-blue-700">AI-Powered Recruitment</span>
              </div>
              <h1 className="text-5xl lg:text-6xl font-bold text-slate-900 leading-tight mb-6">
                Hire Smarter,<br />
                <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Not Harder</span>
              </h1>
              <p className="text-lg text-slate-600 mb-8 leading-relaxed">
                SkillSync uses advanced AI to match the perfect candidates with your roles. 
                Reduce hiring time by 50% and increase quality of hire with intelligent screening.
              </p>
              <div className="flex flex-wrap gap-4">
                <button 
                  onClick={() => openAuth('register')}
                  className="px-8 py-4 text-lg font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl shadow-xl shadow-blue-500/30 hover:shadow-blue-500/50 transition-all hover:-translate-y-1"
                >
                  Get Started Free
                </button>
                <button 
                  onClick={() => scrollToSection(featuresRef, 'features')}
                  className="px-8 py-4 text-lg font-semibold text-slate-700 bg-slate-100 rounded-2xl hover:bg-slate-200 transition-all"
                >
                  Learn More
                </button>
              </div>
              <div className="flex items-center gap-8 mt-10">
                <div className="flex -space-x-3">
                  {[1,2,3,4].map(i => (
                    <div key={i} className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 border-2 border-white flex items-center justify-center text-white text-xs font-bold">
                      {String.fromCharCode(64 + i)}
                    </div>
                  ))}
                </div>
                <div>
                  <p className="text-sm text-slate-500">Trusted by</p>
                  <p className="text-lg font-bold text-slate-900">10,000+ Companies</p>
                </div>
              </div>
            </div>
            <div className={`relative transition-all duration-1000 delay-300 ${isLoaded ? 'translate-x-0 opacity-100' : 'translate-x-8 opacity-0'}`}>
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-indigo-500/20 rounded-3xl blur-3xl"></div>
              <div className="relative bg-white rounded-3xl shadow-2xl border border-slate-200/50 p-8">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-red-400"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                    <div className="w-3 h-3 rounded-full bg-green-400"></div>
                  </div>
                  <span className="text-sm text-slate-400">Dashboard</span>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl">
                    <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                      <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <div className="h-3 bg-slate-200 rounded w-3/4 mb-2"></div>
                      <div className="h-2 bg-slate-200 rounded w-1/2"></div>
                    </div>
                    <span className="text-sm font-medium text-green-600">98% Match</span>
                  </div>
                  <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl">
                    <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center">
                      <svg className="w-6 h-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <div className="h-3 bg-slate-200 rounded w-2/3 mb-2"></div>
                      <div className="h-2 bg-slate-200 rounded w-1/3"></div>
                    </div>
                    <span className="text-sm font-medium text-green-600">95% Match</span>
                  </div>
                  <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl">
                    <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                      <svg className="w-6 h-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <div className="h-3 bg-slate-200 rounded w-3/4 mb-2"></div>
                      <div className="h-2 bg-slate-200 rounded w-1/2"></div>
                    </div>
                    <span className="text-sm font-medium text-yellow-600">87% Match</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section - Light Blue */}
      <section ref={featuresRef} className="py-20 bg-gradient-to-b from-blue-50 to-indigo-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold mb-4">Features</span>
            <h2 className="text-4xl font-bold text-slate-900 mb-4">Everything You Need to Hire Better</h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">Our comprehensive suite of AI-powered tools streamlines every step of your recruitment process.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { icon: '⚡', title: 'AI Resume Parsing', desc: 'Extract key information from resumes in seconds with 99% accuracy.', color: 'bg-yellow-100 text-yellow-700' },
              { icon: '🎯', title: 'Smart Matching', desc: 'AI algorithms match candidates to roles based on skills, experience, and culture fit.', color: 'bg-blue-100 text-blue-700' },
              { icon: '📊', title: 'Analytics Dashboard', desc: 'Track hiring metrics, time-to-fill, and source effectiveness in real-time.', color: 'bg-green-100 text-green-700' },
              { icon: '🤖', title: 'Automated Screening', desc: 'AI-powered pre-screening questions filter candidates automatically.', color: 'bg-purple-100 text-purple-700' },
              { icon: '📅', title: 'Interview Scheduling', desc: 'One-click scheduling with calendar integration and reminders.', color: 'bg-pink-100 text-pink-700' },
              { icon: '🔒', title: 'Secure & Compliant', desc: 'GDPR, CCPA compliant with enterprise-grade security and encryption.', color: 'bg-indigo-100 text-indigo-700' },
            ].map((feature, i) => (
              <div key={i} className="bg-white rounded-2xl p-8 shadow-lg shadow-slate-200/50 hover:shadow-xl hover:-translate-y-1 transition-all">
                <div className={`w-14 h-14 ${feature.color} rounded-2xl flex items-center justify-center text-2xl mb-6`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                <p className="text-slate-600 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us Section - White */}
      <section ref={whyChooseRef} className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-2 bg-indigo-100 text-indigo-700 rounded-full text-sm font-semibold mb-4">Why Choose Us</span>
            <h2 className="text-4xl font-bold text-slate-900 mb-4">The SkillSync Advantage</h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">See why thousands of companies trust us with their hiring needs.</p>
          </div>
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              {[
                { title: 'Reduce Time-to-Hire by 50%', desc: 'Our AI pre-screens candidates instantly, showing you only the best matches.', icon: '⏱️' },
                { title: '95% Candidate Quality Match', desc: 'Advanced algorithms ensure candidates truly fit your requirements.', icon: '✨' },
                { title: 'Save 40+ Hours Per Hire', desc: 'Automated workflows handle scheduling, follow-ups, and communications.', icon: '🕐' },
                { title: 'Unlimited Job Postings', desc: 'Post as many jobs as you need with no additional fees.', icon: '📋' },
              ].map((item, i) => (
                <div key={i} className="flex gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-xl flex-shrink-0">
                    {item.icon}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">{item.title}</h3>
                    <p className="text-slate-600">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 rounded-3xl blur-3xl"></div>
              <div className="relative bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 rounded-3xl p-8 text-white">
                <h3 className="text-2xl font-bold mb-6">What Our Customers Say</h3>
                <div className="space-y-6">
                  {[
                    { name: 'Sarah Johnson', role: 'HR Director, TechCorp', quote: 'SkillSync reduced our hiring time from 6 weeks to 2 weeks. The AI matching is incredibly accurate.' },
                    { name: 'Michael Chen', role: 'CEO, StartupX', quote: 'We hired 15 engineers in 3 months using SkillSync. The quality of candidates was exceptional.' },
                  ].map((testimonial, i) => (
                    <div key={i} className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
                      <p className="text-slate-200 mb-4 italic">"{testimonial.quote}"</p>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full flex items-center justify-center text-sm font-bold">
                          {testimonial.name[0]}
                        </div>
                        <div>
                          <p className="font-semibold text-white">{testimonial.name}</p>
                          <p className="text-sm text-slate-300">{testimonial.role}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section - Dark Blue */}
      <section ref={statsRef} className="py-20 bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            {[
              { value: '10K+', label: 'Active Companies', icon: '🏢' },
              { value: '95%', label: 'Match Accuracy', icon: '🎯' },
              { value: '500K+', label: 'Candidates Hired', icon: '👥' },
              { value: '50%', label: 'Time Saved', icon: '⚡' },
            ].map((stat, i) => (
              <div key={i} className="p-8 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20">
                <div className="text-4xl mb-4">{stat.icon}</div>
                <div className="text-4xl font-bold mb-2">{stat.value}</div>
                <div className="text-slate-300">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section - Light Purple */}
      <section className="py-20 bg-gradient-to-r from-purple-50 to-pink-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-slate-900 mb-6">Ready to Transform Your Hiring?</h2>
          <p className="text-lg text-slate-600 mb-8">Join thousands of companies already using SkillSync to hire smarter, not harder.</p>
          <div className="flex flex-wrap justify-center gap-4">
            <button 
              onClick={() => openAuth('register')}
              className="px-8 py-4 text-lg font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl shadow-xl shadow-blue-500/30 hover:shadow-blue-500/50 transition-all hover:-translate-y-1"
            >
              Start Free Trial
            </button>
            <button 
              onClick={() => setActiveModal('contact')}
              className="px-8 py-4 text-lg font-semibold text-slate-700 bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all"
            >
              Contact Sales
            </button>
          </div>
          <p className="text-sm text-slate-500 mt-6">No credit card required. 14-day free trial.</p>
        </div>
      </section>

      {/* Footer - Multi-colored Sections */}
      <footer ref={contactRef} className="">
        {/* Top Footer - Dark Slate */}
        <div className="bg-slate-900 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-4 gap-8">
              <div className="col-span-2">
                <div className="flex items-center gap-2 mb-4">
                  <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl">
                    <svg className="w-6 h-6" viewBox="0 0 60 60" fill="none">
                      <rect x="8" y="5" width="44" height="50" rx="6" fill="white" stroke="#2563eb" strokeWidth="2"/>
                      <rect x="16" y="15" width="28" height="35" rx="2" fill="#2563eb" fillOpacity="0.3"/>
                      <circle cx="30" cy="45" r="5" fill="#10b981"/>
                      <path d="M27 45 L29 47 L33 43" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                    </svg>
                  </div>
                  <span className="text-xl font-bold text-white">SkillSync</span>
                </div>
                <p className="text-slate-400 mb-6 max-w-sm">AI-powered recruitment platform that helps companies hire smarter, faster, and more efficiently.</p>
                <div className="flex gap-4">
                  {['Twitter', 'LinkedIn', 'GitHub', 'YouTube'].map((social) => (
                    <button key={social} className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center text-slate-400 hover:bg-blue-600 hover:text-white transition-all">
                      <span className="text-xs font-bold">{social[0]}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="text-white font-semibold mb-4">Product</h4>
                <ul className="space-y-3 text-slate-400">
                  <li><button className="hover:text-white transition-colors">Features</button></li>
                  <li><button className="hover:text-white transition-colors">Pricing</button></li>
                  <li><button className="hover:text-white transition-colors">Integrations</button></li>
                  <li><button className="hover:text-white transition-colors">API</button></li>
                </ul>
              </div>
              <div>
                <h4 className="text-white font-semibold mb-4">Company</h4>
                <ul className="space-y-3 text-slate-400">
                  <li><button onClick={() => setActiveModal('contact')} className="hover:text-white transition-colors">About</button></li>
                  <li><button onClick={() => setActiveModal('contact')} className="hover:text-white transition-colors">Blog</button></li>
                  <li><button onClick={() => setActiveModal('contact')} className="hover:text-white transition-colors">Careers</button></li>
                  <li><button onClick={() => setActiveModal('contact')} className="hover:text-white transition-colors">Contact</button></li>
                </ul>
              </div>
            </div>
          </div>
        </div>
        
        {/* Bottom Footer - Blue */}
        <div className="bg-blue-600 py-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-blue-100 text-sm">© 2024 SkillSync. All rights reserved.</p>
            <div className="flex gap-6 text-sm">
              <button onClick={() => setActiveModal('privacy')} className="text-blue-100 hover:text-white transition-colors">Privacy Policy</button>
              <button onClick={() => setActiveModal('terms')} className="text-blue-100 hover:text-white transition-colors">Terms of Service</button>
              <button className="text-blue-100 hover:text-white transition-colors">Cookies</button>
            </div>
          </div>
        </div>
      </footer>

      {/* Auth Modal */}
      <AuthModal 
        isOpen={showAuthModal} 
        onClose={closeAuth}
        mode={mode}
        setMode={setMode}
        error={error}
        setError={setError}
        loading={loading}
        handleLogin={handleLogin}
        handleRegister={handleRegister}
        handleForgotPassword={handleForgotPassword}
      />

      {/* Info Modal */}
      <InfoModal isOpen={activeModal !== null} onClose={() => setActiveModal(null)} title={
        activeModal === 'contact' ? 'Contact Us' : 
        activeModal === 'privacy' ? 'Privacy Policy' : 
        activeModal === 'terms' ? 'Terms of Service' : ''
      }>
        {activeModal === 'contact' && <ContactForm onClose={() => setActiveModal(null)} />}
        {activeModal === 'privacy' && <PrivacyContent />}
        {activeModal === 'terms' && <TermsContent />}
      </InfoModal>
    </div>
  )
}

// --- NEW MODAL & CONTENT COMPONENTS ---

const AuthModal = ({ isOpen, onClose, mode, setMode, error, setError, loading, handleLogin, handleRegister, handleForgotPassword }) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg">
              <svg className="w-5 h-5" viewBox="0 0 60 60" fill="none">
                <rect x="8" y="5" width="44" height="50" rx="6" fill="white" stroke="#2563eb" strokeWidth="2"/>
                <circle cx="30" cy="45" r="5" fill="#10b981"/>
              </svg>
            </div>
            <h3 className="text-xl font-bold text-slate-800">SkillSync</h3>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          {/* Title */}
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-slate-900 mb-2">
              {mode === 'login' ? 'Welcome Back' : mode === 'forgot' ? 'Reset Password' : 'Create Account'}
            </h2>
            <p className="text-slate-600 text-sm">
              {mode === 'login' 
                ? 'Sign in to access your hiring dashboard' 
                : mode === 'forgot'
                ? 'Enter your email to receive reset instructions'
                : 'Join thousands of companies hiring smarter'
              }
            </p>
          </div>

          {/* Mode Toggle */}
          {mode !== 'forgot' && (
            <div className="flex bg-slate-100 rounded-xl p-1 mb-6">
              <button
                onClick={() => { setMode('login'); setError(null) }}
                className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${
                  mode === 'login'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Sign In
              </button>
              <button
                onClick={() => { setMode('register'); setError(null) }}
                className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${
                  mode === 'register'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Sign Up
              </button>
            </div>
          )}

          {/* Error Display */}
          {error && (
            <div className={`mb-4 p-4 rounded-xl ${
              error.type === 'success' 
                ? 'bg-green-50 border border-green-200' 
                : 'bg-red-50 border border-red-200'
            }`}>
              <div className="flex items-start gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  error.type === 'success' ? 'bg-green-500' : 'bg-red-500'
                }`}>
                  {error.type === 'success' ? (
                    <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  )}
                </div>
                <div className="flex-1">
                  <h4 className={`font-semibold text-sm ${error.type === 'success' ? 'text-green-900' : 'text-red-900'}`}>
                    {error.title}
                  </h4>
                  <p className={`text-xs mt-1 ${error.type === 'success' ? 'text-green-700' : 'text-red-700'}`}>
                    {error.message}
                  </p>
                </div>
                <button onClick={() => setError(null)} className="text-slate-400 hover:text-slate-600">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          )}

          {/* Forms */}
          <div className="space-y-4">
            {mode === 'login' ? (
              <LoginForm onSubmit={handleLogin} loading={loading} onForgotPassword={() => setMode('forgot')} />
            ) : mode === 'forgot' ? (
              <ForgotPasswordForm onSubmit={handleForgotPassword} loading={loading} onBackToLogin={() => setMode('login')} />
            ) : (
              <RegisterForm onSubmit={handleRegister} loading={loading} />
            )}
          </div>

          {/* Terms */}
          <p className="text-xs text-slate-500 text-center mt-6">
            By continuing, you agree to our Terms of Service and Privacy Policy
          </p>
        </div>
      </div>
    </div>
  )
}

const InfoModal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 duration-200 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <h3 className="text-xl font-bold text-slate-800">{title}</h3>
          <button onClick={onClose} className="p-1 transition-colors rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="p-6 overflow-y-auto custom-scrollbar">
          {children}
        </div>
      </div>
    </div>
  )
}

function ContactForm({ onClose }) {
  const [status, setStatus] = useState('idle');
  const [errorMessage, setErrorMessage] = useState('');
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    message: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('submitting');
    setErrorMessage('');

    try {
      const response = await fetch('http://localhost:5000/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to send message');
      }

      setStatus('success');
      setTimeout(onClose, 2000); 
      
    } catch (error) {
      console.error(error);
      setStatus('error');
      setErrorMessage(error.message);
    }
  }

  if (status === 'success') {
    return (
      <div className="py-8 text-center">
        <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-green-100 rounded-full">
          <svg className="w-6 h-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h4 className="mb-2 text-lg font-medium text-slate-900">Message Sent!</h4>
        <p className="text-sm text-slate-500">We'll get back to you as soon as possible.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {status === 'error' && (
        <div className="px-4 py-3 text-sm text-red-600 border border-red-100 bg-red-50 rounded-xl">
          {errorMessage}
        </div>
      )}
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block mb-1 text-sm font-medium text-slate-700">First Name</label>
          <Input 
            name="firstName"
            required 
            placeholder="Jane" 
            value={formData.firstName}
            onChange={handleChange}
          />
        </div>
        <div>
          <label className="block mb-1 text-sm font-medium text-slate-700">Last Name</label>
          <Input 
            name="lastName"
            required 
            placeholder="Doe" 
            value={formData.lastName}
            onChange={handleChange}
          />
        </div>
      </div>
      <div>
        <label className="block mb-1 text-sm font-medium text-slate-700">Email Address</label>
        <Input 
          name="email"
          type="email" 
          required 
          placeholder="jane@example.com" 
          value={formData.email}
          onChange={handleChange}
        />
      </div>
      <div>
        <label className="block mb-1 text-sm font-medium text-slate-700">How can we help?</label>
        <textarea 
          name="message"
          required 
          rows={4} 
          className="w-full rounded-xl border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 px-4 py-3.5 text-sm shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 hover:border-slate-300 resize-none"
          placeholder="Tell us about your issue..."
          value={formData.message}
          onChange={handleChange}
        />
      </div>
      <button
        disabled={status === 'submitting'}
        className="flex justify-center w-full py-3 mt-2 text-sm font-semibold text-white transition-colors bg-indigo-600 shadow-lg rounded-xl hover:bg-indigo-700 disabled:opacity-70"
      >
        {status === 'submitting' ? (
          <span className="inline-block w-5 h-5 border-2 rounded-full border-white/70 border-t-transparent animate-spin" />
        ) : (
          'Send Message'
        )}
      </button>
    </form>
  )
}

function PrivacyContent() {
  return (
    <div className="space-y-4 text-sm text-slate-600">
      <p><strong>Last Updated: {new Date().toLocaleDateString()}</strong></p>
      <p>At SkillSync, we take your privacy seriously. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our platform.</p>
      <h4 className="mt-6 font-semibold text-slate-800">1. Information We Collect</h4>
      <p>We may collect information about you in a variety of ways, including personal data you provide (like name and email) and derivative data our servers automatically collect.</p>
      <h4 className="mt-6 font-semibold text-slate-800">2. Use of Your Information</h4>
      <p>Having accurate information about you permits us to provide you with a smooth, efficient, and customized experience. We may use information collected to create and manage your account and process candidate data.</p>
    </div>
  )
}

function TermsContent() {
  return (
    <div className="space-y-4 text-sm text-slate-600">
      <p><strong>Last Updated: {new Date().toLocaleDateString()}</strong></p>
      <p>By accessing or using SkillSync, you agree to be bound by these Terms of Service and all applicable laws and regulations.</p>
      <h4 className="mt-6 font-semibold text-slate-800">1. User License</h4>
      <p>Permission is granted to temporarily download one copy of the materials (information or software) on SkillSync's website for personal, non-commercial transitory viewing only.</p>
      <h4 className="mt-6 font-semibold text-slate-800">2. Disclaimer</h4>
      <p>The materials on SkillSync's website are provided on an 'as is' basis. We make no warranties, expressed or implied, and hereby disclaim and negate all other warranties including, without limitation, implied warranties or conditions of merchantability.</p>
    </div>
  )
}

function Input(props) {
  return (
    <input
      {...props}
      className="w-full rounded-xl border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 px-4 py-3.5 text-sm shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 hover:border-slate-300"
    />
  )
}

function LoginForm({ onSubmit, loading, onFocus, onForgotPassword }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit({ email, password })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Input
          type="email"
          required
          placeholder="Email address"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onFocus={() => onFocus && onFocus('email')}
          onBlur={() => onFocus && onFocus(null)}
        />
      </div>
      <div>
        <Input
          type="password"
          required
          placeholder="Password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onFocus={() => onFocus && onFocus('password')}
          onBlur={() => onFocus && onFocus(null)}
        />
      </div>

      <div className="flex items-center justify-end pb-2">
        <button
          type="button"
          onClick={onForgotPassword}
          className="text-sm font-medium text-indigo-600 transition-colors hover:text-indigo-500"
        >
          Forgot password?
        </button>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="group w-full rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-sky-600 text-white font-semibold py-3.5 text-sm shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all hover:-translate-y-0.5 disabled:opacity-70 disabled:hover:translate-y-0"
      >
        {loading ? (
          <span className="inline-flex items-center justify-center gap-2">
            <span className="inline-block w-4 h-4 border-2 rounded-full border-white/70 border-t-transparent animate-spin" />
            Logging in…
          </span>
        ) : (
          <span className="inline-flex items-center justify-center gap-2">
            Log In
            <svg className="transition-transform size-4 opacity-90 group-hover:translate-x-1" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M3 10.75a.75.75 0 0 1 0-1.5h10.19L9.97 5.81a.75.75 0 1 1 1.06-1.06l4.75 4.75a.75.75 0 0 1 0 1.06l-4.75 4.75a.75.75 0 0 1-1.06-1.06l3.22-3.44H3z" />
            </svg>
          </span>
        )}
      </button>
    </form>
  )
}

function RegisterForm({ onSubmit, loading, onFocus }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [role, setRole] = useState('candidate') // Default role

  const handleSubmit = (e) => {
    e.preventDefault()
    if (password !== confirmPassword) {
      alert('Passwords do not match')
      return
    }
    // Send data with proper structure for backend
    onSubmit({ 
      name, 
      email, 
      password,
      role: role // Include role for candidate/recruiter distinction
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Input
          type="text"
          required
          placeholder="Full name"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onFocus={() => onFocus && onFocus('name')}
          onBlur={() => onFocus && onFocus(null)}
        />
      </div>
      
      {/* Role Selection */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">
          I am a:
        </label>
        <div className="flex gap-4">
          <label className="flex items-center">
            <input
              type="radio"
              name="role"
              value="candidate"
              checked={role === 'candidate'}
              onChange={(e) => setRole(e.target.value)}
              className="mr-2"
            />
            <span className="text-sm text-slate-600">Candidate</span>
          </label>
          <label className="flex items-center">
            <input
              type="radio"
              name="role"
              value="recruiter"
              checked={role === 'recruiter'}
              onChange={(e) => setRole(e.target.value)}
              className="mr-2"
            />
            <span className="text-sm text-slate-600">Recruiter</span>
          </label>
          <label className="flex items-center">
            <input
              type="radio"
              name="role"
              value="admin"
              checked={role === 'admin'}
              onChange={(e) => setRole(e.target.value)}
              className="mr-2"
            />
            <span className="text-sm text-slate-600">Admin</span>
          </label>
        </div>
      </div>
      
      <div>
        <Input
          type="email"
          required
          placeholder="Email address"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onFocus={() => onFocus && onFocus('email')}
          onBlur={() => onFocus && onFocus(null)}
        />
      </div>
      <div>
        <Input
          type="password"
          required
          placeholder="Password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onFocus={() => onFocus && onFocus('password')}
          onBlur={() => onFocus && onFocus(null)}
        />
      </div>
      <div>
        <Input
          type="password"
          required
          placeholder="Confirm password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          onFocus={() => onFocus && onFocus('confirmPassword')}
          onBlur={() => onFocus && onFocus(null)}
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="group w-full rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-sky-600 text-white font-semibold py-3.5 text-sm shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all hover:-translate-y-0.5 disabled:opacity-70 disabled:hover:translate-y-0"
      >
        {loading ? (
          <span className="inline-flex items-center justify-center gap-2">
            <span className="inline-block w-4 h-4 border-2 rounded-full border-white/70 border-t-transparent animate-spin" />
            Creating account…
          </span>
        ) : (
          <span className="inline-flex items-center justify-center gap-2">
            Create Account
            <svg className="transition-transform size-4 opacity-90 group-hover:translate-x-1" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M3 10.75a.75.75 0 0 1 0-1.5h10.19L9.97 5.81a.75.75 0 1 1 1.06-1.06l4.75 4.75a.75.75 0 0 1 0 1.06l-4.75 4.75a.75.75 0 0 1-1.06-1.06l3.22-3.44H3z" />
            </svg>
          </span>
        )}
      </button>
    </form>
  )
}

function ForgotPasswordForm({ onSubmit, loading, onBackToLogin }) {
  const [email, setEmail] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit(email)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Input
          type="email"
          required
          placeholder="Enter your email address"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      <div className="text-sm text-slate-600">
        We'll send you an email with instructions to reset your password.
      </div>

      <button
        type="submit"
        disabled={loading}
        className="group w-full rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-sky-600 text-white font-semibold py-3.5 text-sm shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all hover:-translate-y-0.5 disabled:opacity-70 disabled:hover:translate-y-0"
      >
        {loading ? (
          <span className="inline-flex items-center justify-center gap-2">
            <span className="inline-block w-4 h-4 border-2 rounded-full border-white/70 border-t-transparent animate-spin" />
            Sending reset email…
          </span>
        ) : (
          <span className="inline-flex items-center justify-center gap-2">
            Send Reset Email
            <svg className="transition-transform size-4 opacity-90 group-hover:translate-x-1" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M3 10.75a.75.75 0 0 1 0-1.5h10.19L9.97 5.81a.75.75 0 1 1 1.06-1.06l4.75 4.75a.75.75 0 0 1 0 1.06l-4.75 4.75a.75.75 0 0 1-1.06-1.06l3.22-3.44H3z" />
            </svg>
          </span>
        )}
      </button>

      <div className="text-center">
        <button
          type="button"
          onClick={onBackToLogin}
          className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
        >
          ← Back to sign in
        </button>
      </div>
    </form>
  )
}

export default AuthPage