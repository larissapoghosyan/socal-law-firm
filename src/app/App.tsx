import { useState, useEffect, useRef } from "react";
import { Menu, X, Phone, Calendar, ChevronDown, ChevronLeft, ChevronRight, MapPin, Mail, Star, Shield, Users, Scale, Award, ArrowRight, CheckCircle2, AlertCircle } from "lucide-react";
import logoImg from "@/imports/Main_logo_socal.png";
import headshot1 from "@/imports/headshot_1.jpeg";
import headshot2 from "@/imports/headshot_2.jpeg";
import employmentImg from "@/imports/employment.png";
import injuryImg from "@/imports/injury.png";
import lemonImg from "@/imports/lemon.png";

// Form validation helpers
const GOOGLE_SHEETS_URL = import.meta.env.VITE_GOOGLE_SHEETS_URL || "";

const isValidEmail = (email: string): boolean => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email.trim());
};

const isValidUSPhone = (phone: string): boolean => {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return true;
  if (digits.length === 11 && digits.startsWith("1")) return true;
  return false;
};

// Route resolver for static hosting
const getInitialRoute = () => {
  const hash = window.location.hash.replace(/^#\/?/, "");
  if (hash === "about" || hash === "attorney") return "about";
  if (hash === "lemon-law" || hash === "practice-areas/lemon-law") return "lemon-law";
  if (hash === "personal-injury" || hash === "practice-areas/personal-injury") return "personal-injury";
  if (hash === "employment-law" || hash === "practice-areas/employment-law") return "employment-law";
  if (hash === "testimonials") return "testimonials";
  if (hash === "contact") return "contact";
  if (hash === "disclaimer" || hash === "legal-disclaimer") return "disclaimer";

  const path = window.location.pathname;
  if (path.endsWith("/about") || path.endsWith("/about/") || path.endsWith("/attorney")) return "about";
  if (path.includes("lemon-law")) return "lemon-law";
  if (path.includes("personal-injury")) return "personal-injury";
  if (path.includes("employment-law")) return "employment-law";
  if (path.endsWith("/testimonials") || path.endsWith("/testimonials/")) return "testimonials";
  if (path.endsWith("/contact") || path.endsWith("/contact/")) return "contact";
  if (path.endsWith("/disclaimer") || path.endsWith("/disclaimer/") || path.includes("legal-disclaimer")) return "disclaimer";
  return "home";
};

// Main Application Component
export default function App() {
  const [currentPageState, setCurrentPageState] = useState(getInitialRoute);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isConsultModalOpen, setIsConsultModalOpen] = useState(false);

  // Wrapper function to ensure scrolling to top on every navigation click
  const setCurrentPage = (page: string) => {
    setCurrentPageState(page);
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    setTimeout(() => {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }, 20);
  };

  const openConsultModal = () => setIsConsultModalOpen(true);
  const closeConsultModal = () => setIsConsultModalOpen(false);

  // Guarantee scroll to top whenever page state changes
  useEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [currentPageState]);

  // Handle browser back/forward buttons and hash navigation
  useEffect(() => {
    const handleLocationChange = () => {
      setCurrentPageState(getInitialRoute());
      window.scrollTo(0, 0);
    };
    
    window.addEventListener("popstate", handleLocationChange);
    window.addEventListener("hashchange", handleLocationChange);
    return () => {
      window.removeEventListener("popstate", handleLocationChange);
      window.removeEventListener("hashchange", handleLocationChange);
    };
  }, []);

  // Sync state changes back to URL
  useEffect(() => {
    let path = "./";
    if (currentPageState === "about") path = "attorney";
    if (currentPageState === "lemon-law") path = "practice-areas/lemon-law";
    if (currentPageState === "personal-injury") path = "practice-areas/personal-injury";
    if (currentPageState === "employment-law") path = "practice-areas/employment-law";
    if (currentPageState === "testimonials") path = "testimonials";
    if (currentPageState === "contact") path = "contact";
    if (currentPageState === "disclaimer") path = "disclaimer";
    
    if (currentPageState !== "home") {
      window.history.pushState(null, "", `#/${path}`);
    } else {
      window.history.pushState(null, "", window.location.pathname);
    }
  }, [currentPageState]);

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#11141A] font-sans selection:bg-[#C5A880] selection:text-[#11141A]">
      <ScalesWatermark />
      <Header 
        currentPage={currentPageState} 
        setCurrentPage={setCurrentPage}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        openConsultModal={openConsultModal}
      />
      
      {currentPageState === "home" && <HomePage setCurrentPage={setCurrentPage} openConsultModal={openConsultModal} />}
      {currentPageState === "about" && <AboutPage setCurrentPage={setCurrentPage} openConsultModal={openConsultModal} />}
      {currentPageState === "lemon-law" && <LemonLawPage setCurrentPage={setCurrentPage} openConsultModal={openConsultModal} />}
      {currentPageState === "personal-injury" && <PersonalInjuryPage setCurrentPage={setCurrentPage} openConsultModal={openConsultModal} />}
      {currentPageState === "employment-law" && <EmploymentLawPage setCurrentPage={setCurrentPage} openConsultModal={openConsultModal} />}
      {currentPageState === "testimonials" && <TestimonialsPage setCurrentPage={setCurrentPage} openConsultModal={openConsultModal} />}
      {currentPageState === "contact" && <ContactPage />}
      {currentPageState === "disclaimer" && <DisclaimerPage setCurrentPage={setCurrentPage} openConsultModal={openConsultModal} />}
      
      <Footer setCurrentPage={setCurrentPage} openConsultModal={openConsultModal} />
      <MobileBottomBar openConsultModal={openConsultModal} />

      {/* Interactive Consultation Pop-up Modal */}
      {isConsultModalOpen && <ConsultationModal closeModal={closeConsultModal} />}
    </div>
  );
}

// Header Component
function Header({ currentPage, setCurrentPage, openConsultModal }: any) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showHeader, setShowHeader] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;

    const handleScroll = () => {
      const currentY = window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;
      const diff = currentY - lastY;

      // Collapse top bar on scroll
      setIsScrolled(currentY > 15);

      // Keep header visible near top of page
      if (currentY <= 60) {
        setShowHeader(true);
      } 
      // Hide header when scrolling down
      else if (diff > 5) {
        setShowHeader(false);
      } 
      // Reveal header on scroll up
      else if (diff < -5) {
        setShowHeader(true);
      }

      lastY = currentY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const navItems = [
    { id: "home", label: "Home" },
    { id: "about", label: "About Us" },
    { 
      id: "practice-areas", 
      label: "Practice Areas",
      submenu: [
        { id: "employment-law", label: "Employment Law" },
        { id: "personal-injury", label: "Personal Injury" },
        { id: "lemon-law", label: "Lemon Law" }
      ]
    },
    { id: "testimonials", label: "Testimonials" },
    { id: "contact", label: "Contact" }
  ];

  return (
    <>
      {/* Header Container */}
      <header 
        className={`fixed top-0 left-0 right-0 z-50 w-full bg-[#FFFFFF] border-b border-slate-200 shadow-sm transition-all duration-500 ease-in-out ${
          showHeader ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none'
        }`}
      >
        {/* Top Utility Bar */}
        <div 
          className="bg-[#F4F6F8] text-[#11141A] border-b border-slate-200/80 text-xs sm:text-sm px-4 sm:px-8 hidden sm:block font-sans overflow-hidden transition-all duration-500 ease-in-out"
          style={{
            maxHeight: isScrolled ? "0px" : "44px",
            opacity: isScrolled ? 0 : 1,
            paddingTop: isScrolled ? "0px" : "6px",
            paddingBottom: isScrolled ? "0px" : "6px",
            borderBottomWidth: isScrolled ? "0px" : "1px"
          }}
        >
          <div className="max-w-7xl mx-auto flex justify-end items-center">
            <div className="flex items-center gap-8 font-medium">
              <a href="mailto:info@sclglawyers.com" className="text-[#11141A] font-medium hover:text-[#B89758] transition-colors text-xs sm:text-sm">
                info@sclglawyers.com
              </a>
              <a href="tel:8182322760" className="text-[#11141A] font-bold hover:underline flex items-center gap-2 text-xs sm:text-sm">
                <Phone className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#B89758]" /> (818) 232–2760
              </a>
            </div>
          </div>
        </div>

        {/* Main Navbar */}
        <div 
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 transition-all duration-500 ease-in-out"
          style={{
            paddingTop: isScrolled ? "6px" : "10px",
            paddingBottom: isScrolled ? "6px" : "10px"
          }}
        >
          <div 
            className="flex justify-between items-center transition-all duration-500 ease-in-out"
            style={{
              minHeight: isScrolled ? "60px" : "76px"
            }}
          >
            
            {/* Left Section: Logo + Navigation Links */}
            <div className="flex items-center gap-6 lg:gap-8 xl:gap-12">
              <button
                onClick={() => setCurrentPage("home")}
                className="flex items-center cursor-pointer py-0.5 border-r border-slate-200 pr-4 sm:pr-6 flex-shrink-0"
              >
                <img
                  src={logoImg}
                  alt="So Cal Legal Group, Inc."
                  className="h-16 sm:h-20 md:h-24 lg:h-28 xl:h-32 w-auto object-contain transition-all duration-200"
                />
              </button>

              {/* Desktop Navigation Links */}
              <nav className="hidden lg:flex items-center gap-4 xl:gap-8">
                {navItems.map((item) => (
                  item.submenu ? (
                    <div key={item.id} className="relative group flex-shrink-0">
                      <button className="inline-flex items-center gap-1.5 py-3 text-[#11141A] hover:text-[#B89758] font-semibold transition-colors cursor-pointer text-xs xl:text-sm uppercase tracking-wider whitespace-nowrap">
                        <span>{item.label}</span>
                        <ChevronDown className="w-4 h-4 transition-transform group-hover:rotate-180 text-[#B89758]" />
                      </button>
                      <div className="absolute top-full left-0 w-60 bg-[#FFFFFF] text-[#11141A] border-2 border-slate-200 rounded-xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 py-3 overflow-hidden">
                        {item.submenu.map((subitem) => (
                          <button
                            key={subitem.id}
                            onClick={() => setCurrentPage(subitem.id)}
                            className="block w-full text-left px-5 py-3 text-sm text-slate-800 hover:bg-slate-100 hover:text-[#B89758] transition-colors cursor-pointer font-medium whitespace-nowrap"
                          >
                            {subitem.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <button
                      key={item.id}
                      onClick={() => setCurrentPage(item.id)}
                      className={`font-semibold transition-colors cursor-pointer text-xs xl:text-sm uppercase tracking-wider py-3 border-b-2 flex-shrink-0 whitespace-nowrap ${currentPage === item.id ? 'text-[#11141A] border-[#C5A880]' : 'text-[#11141A] border-transparent hover:text-[#B89758]'}`}
                    >
                      {item.label}
                    </button>
                  )
                ))}
              </nav>
            </div>
            
            {/* Right Section: Call Button & Golden Beige Consultation CTA */}
            <div className="hidden lg:flex items-center gap-3 xl:gap-4 flex-shrink-0">
              <a
                href="tel:8182322760"
                className="hidden xl:inline-flex items-center gap-2 text-[#11141A] font-bold text-xs xl:text-sm bg-slate-100 px-3.5 xl:px-4 py-2.5 xl:py-3 rounded-xl border border-slate-200 hover:bg-slate-200 transition-all shadow-sm whitespace-nowrap flex-shrink-0"
              >
                <Phone className="w-4 h-4 text-[#B89758]" />
                (818) 232-2760
              </a>

              <button 
                onClick={openConsultModal}
                className="inline-flex items-center justify-center bg-[#C5A880] hover:bg-[#B89758] text-[#11141A] px-4 xl:px-6 py-2.5 xl:py-3 rounded-xl font-bold transition-all shadow-sm hover:shadow-md cursor-pointer uppercase text-xs tracking-wider border border-[#B89758] whitespace-nowrap flex-shrink-0">
                Free Consultation
              </button>
            </div>

            {/* Mobile Menu Button */}
            <div className="flex items-center lg:hidden space-x-3">
              <a
                href="tel:8182322760"
                className="p-2.5 bg-slate-100 text-[#11141A] rounded-lg border border-slate-200"
              >
                <Phone className="w-6 h-6" />
              </a>
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2.5 rounded-lg text-[#11141A] border border-slate-300 hover:bg-slate-100 focus:outline-none"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden bg-[#FFFFFF] pt-36 px-6 pb-12 overflow-y-auto">
          <nav className="flex flex-col space-y-5 max-w-md mx-auto">
            {navItems.map((item) => (
              item.submenu ? (
                <div key={item.id} className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <div className="text-[#11141A] font-serif font-bold text-xl uppercase tracking-wider text-[#B89758]">{item.label}</div>
                  {item.submenu.map((subitem) => (
                    <button
                      key={subitem.id}
                      onClick={() => {
                        setCurrentPage(subitem.id);
                        setMobileMenuOpen(false);
                      }}
                      className="block w-full text-left pl-4 py-2.5 text-slate-800 font-semibold hover:text-[#B89758] transition-colors border-l-2 border-[#C5A880]"
                    >
                      {subitem.label}
                    </button>
                  ))}
                </div>
              ) : (
                <button
                  key={item.id}
                  onClick={() => {
                    setCurrentPage(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`text-left text-xl font-serif font-bold py-2 border-b border-slate-200 uppercase tracking-wider ${currentPage === item.id ? 'text-[#B89758]' : 'text-[#11141A]'}`}
                >
                  {item.label}
                </button>
              )
            ))}
            <a
              href="tel:8182322760"
              className="flex items-center justify-center gap-3 bg-[#11141A] text-white py-4 rounded-xl font-bold text-lg border border-slate-800"
            >
              <Phone className="w-5 h-5 text-[#C5A880]" />
              (818) 232-2760
            </a>
            <button 
              onClick={() => {
                setMobileMenuOpen(false);
                openConsultModal();
              }}
              className="bg-[#C5A880] hover:bg-[#B89758] text-[#11141A] font-bold py-4 rounded-xl text-lg uppercase tracking-wider shadow-lg border border-[#B89758]">
              Get a Free Consultation
            </button>
          </nav>
        </div>
      )}
    </>
  );
}

// Mobile Bottom Bar
function MobileBottomBar({ openConsultModal }: any) {
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-[#11141A] text-white shadow-2xl lg:hidden z-40 border-t-2 border-[#C5A880]">
      <div className="grid grid-cols-3 divide-x divide-slate-800">
        <a 
          href="tel:8182322760"
          className="flex flex-col items-center justify-center py-3 text-[#C5A880] hover:bg-slate-900 active:bg-slate-800 transition-colors"
        >
          <Phone className="w-5 h-5 mb-1" />
          <span className="text-[10px] font-bold tracking-wider uppercase">Call Firm</span>
        </a>
        <a 
          href="mailto:info@sclglawyers.com"
          className="flex flex-col items-center justify-center py-3 text-slate-200 hover:bg-slate-900 active:bg-slate-800 transition-colors"
        >
          <Mail className="w-5 h-5 mb-1" />
          <span className="text-[10px] font-bold tracking-wider uppercase">Email Us</span>
        </a>
        <button 
          onClick={openConsultModal}
          className="flex flex-col items-center justify-center py-3 text-[#C5A880] hover:bg-slate-900 active:bg-slate-800 transition-colors"
        >
          <Calendar className="w-5 h-5 mb-1" />
          <span className="text-[10px] font-bold tracking-wider uppercase text-center">Free Consult</span>
        </button>
      </div>
    </div>
  );
}

// Use the logo alpha as a single-color emblem; crop the lettering below it.
function ScalesWatermark({ className = "scales-watermark" }: { className?: string }) {
  return <div aria-hidden="true" className={className} style={{ maskImage: `url(${logoImg})`, WebkitMaskImage: `url(${logoImg})` }} />;
}

// Home Page Component
function HomePage({ setCurrentPage, openConsultModal }: any) {
  return (
    <main className="pt-28 sm:pt-36 pb-20 lg:pb-0">
      {/* Hero Section */}
      <section className="home-hero relative bg-[#FFFFFF] text-[#11141A] py-16 lg:py-24 overflow-hidden border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-10 xl:gap-16 items-start">
            <div className="space-y-8">
              
              {/* Hero Heading */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-black text-[#11141A] leading-tight tracking-tight">
                Representation Built on{" "}
                <span className="text-[#B89758] italic block sm:inline-block font-extrabold mt-1">Trust, Integrity & Results</span>
              </h1>
              
              <p className="text-base sm:text-lg lg:text-xl text-slate-800 leading-relaxed font-sans border-l-4 border-[#C5A880] pl-6 font-medium">
                At So Cal Legal Group, we believe every client deserves honesty, respect, and unwavering advocacy. We built our firm on integrity, trust, and a commitment to standing up for individuals when they need it most. Whether you are facing workplace injustice, recovering from a serious injury, or dealing with a defective vehicle, our mission is simple: protect your rights, guide you through the legal process, and fight relentlessly for the outcome you deserve. We take pride in providing personalized representation with the dedication, compassion, and results-driven approach every client deserves.
              </p>
              
              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-4 pt-4">
                <button 
                  onClick={openConsultModal}
                  className="bg-[#C5A880] hover:bg-[#B89758] text-[#11141A] px-7 py-4 rounded-xl text-sm sm:text-base font-bold shadow-lg transition-all transform hover:-translate-y-0.5 cursor-pointer uppercase tracking-wider border border-[#B89758] whitespace-nowrap flex-shrink-0 text-center">
                  Schedule Free Consultation
                </button>
                <a 
                  href="tel:8182322760"
                  className="bg-slate-100 hover:bg-slate-200 text-[#11141A] border border-slate-300 px-6 py-4 rounded-xl text-sm sm:text-base font-bold transition-all flex items-center justify-center gap-3 whitespace-nowrap flex-shrink-0">
                  <Phone className="w-5 h-5 text-[#B89758]" />
                  (818) 232-2760
                </a>
              </div>
            </div>

            <HomeConsultationForm />
          </div>
        </div>
      </section>

      {/* Practice Area Cards Section */}
      <section className="py-24 bg-transparent border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-xs font-bold tracking-widest text-[#11141A] uppercase bg-[#C5A880]/15 px-4 py-1.5 rounded-full border border-[#C5A880]/40">
              Practice Areas
            </span>
            <h2 className="text-4xl lg:text-5xl font-serif font-bold mt-4 text-[#11141A]">
              Dedicated Legal Representation
            </h2>
            <div className="w-24 h-1 bg-[#C5A880] mx-auto mt-4 rounded-full"></div>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <PracticeAreaCard
              icon={<Users className="w-10 h-10 text-[#B89758]" />}
              title="Employment Law"
              category="Workplace Rights"
              imgSrc={employmentImg}
              description="Employees deserve to be treated fairly, lawfully, and with dignity. We represent individuals facing wrongful termination, workplace harassment, discrimination, retaliation, wage and hour violations, and other employment disputes. We understand the emotional and financial toll these situations can create, and we are committed to protecting your rights while aggressively pursuing the justice and compensation you deserve."
              onClick={() => setCurrentPage("employment-law")}
            />
            <PracticeAreaCard
              icon={<Shield className="w-10 h-10 text-[#B89758]" />}
              title="Personal Injury"
              category="Accident & Injury"
              imgSrc={injuryImg}
              description="A serious injury can disrupt every aspect of your life: physically, emotionally, and financially. Whether you were injured in a motor vehicle accident, slip and fall, or another act of negligence, we are prepared to fight for the maximum compensation available for your injuries, lost wages, pain and suffering, and future damages. Our goal is not only to help you recover financially, but to help you move forward with confidence."
              onClick={() => setCurrentPage("personal-injury")}
            />
            <PracticeAreaCard
              icon={<Scale className="w-10 h-10 text-[#B89758]" />}
              title="Lemon Law"
              category="Consumer Protection"
              imgSrc={lemonImg}
              description="Purchasing or leasing a defective vehicle can be frustrating, stressful, and costly. California law protects consumers from being stuck with vehicles that repeatedly fail to meet quality and safety standards. We help clients hold manufacturers accountable and pursue buybacks, replacements, and financial compensation under California Lemon Law."
              onClick={() => setCurrentPage("lemon-law")}
            />
          </div>
        </div>
      </section>

      {/* Core Values Section */}
      <section className="py-24 bg-transparent border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="grid lg:grid-cols-2 gap-12 items-stretch">
            {/* Trust & Integrity */}
            <div className="reading-panel bg-[#FFFFFF] text-[#11141A] p-10 rounded-3xl border-2 border-slate-200 shadow-xl flex flex-col justify-between">
              <div>
                <h2 className="text-3xl lg:text-4xl font-serif font-bold mb-6 text-[#11141A] leading-tight">
                  Representation Built on Trust, Integrity & Results
                </h2>
                <p className="text-slate-700 leading-relaxed mb-6 text-base">
                  We understand that hiring an attorney is a major decision. That is why we prioritize honesty, communication, and personalized attention from the very beginning. We believe every client deserves to feel informed, supported, and confident throughout the legal process. Our firm takes the time to understand your goals, answer your questions, and develop a strategy tailored to your specific situation.
                </p>
                <p className="text-slate-700 leading-relaxed text-base">
                  We are committed to building lasting relationships with our clients through transparency, accessibility, and relentless advocacy. You can trust that your case will receive the attention, preparation, and dedication it deserves.
                </p>
              </div>
              <div className="mt-8 pt-6 border-t border-slate-200 flex items-center gap-3 text-[#B89758] font-bold text-sm">
                <CheckCircle2 className="w-5 h-5 text-[#B89758]" />
                <span>Direct Access & Personalized Client Advocacy</span>
              </div>
            </div>

            {/* Relentless Advocacy */}
            <div className="reading-panel bg-[#FFFFFF] p-10 rounded-3xl border-2 border-slate-200 shadow-xl flex flex-col justify-between">
              <div>
                <h3 className="text-3xl font-serif font-bold mb-6 text-[#11141A]">
                  Relentless Advocacy for Meaningful Results
                </h3>
                <p className="text-slate-700 leading-relaxed mb-6 text-base">
                  We are committed to delivering results that make a real difference in our clients’ lives. We approach every case with strategic preparation, aggressive advocacy, and a willingness to take matters as far as necessary to protect our clients’ interests. Whether negotiating a favorable settlement or litigating in court, we fight tirelessly to maximize the compensation and outcome our clients deserve.
                </p>
                <p className="text-slate-700 leading-relaxed text-base">
                  We do not believe in quick resolutions that undervalue a client’s case. Our firm prepares every matter with diligence and determination because we understand what is at stake for the individuals and families we represent.
                </p>
              </div>
              <div className="mt-8 pt-6 border-t border-slate-200 flex items-center gap-3 text-[#11141A] font-bold text-sm">
                <Award className="w-5 h-5 text-[#B89758]" />
                <span>Results-Driven Pre-Litigation & Litigation Strategy</span>
              </div>
            </div>
          </div>

          {/* Contingency Fee Box */}
          <div className="reading-panel bg-[#FFFFFF] border-2 border-[#C5A880]/60 p-8 sm:p-10 rounded-3xl shadow-lg">
            <div className="flex items-start gap-5">
              <Shield className="w-10 h-10 text-[#B89758] flex-shrink-0 mt-1" />
              <div>
                <h3 className="text-2xl font-serif font-bold mb-3 text-[#11141A]">
                  No Recovery, No Fee
                </h3>
                <p className="text-slate-700 leading-relaxed text-base sm:text-lg">
                  We believe quality legal representation should be accessible to those who need it most. That is why we handle cases on a contingency fee basis, meaning you pay nothing unless we successfully recover compensation on your behalf. We also offer free consultations so you can speak directly with an attorney, understand your rights, and explore your legal options without financial pressure or obligation.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Attorney Spotlight Section */}
      <section className="py-24 bg-transparent border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="attorney-photo relative aspect-[4/5] rounded-3xl overflow-hidden shadow-2xl border-2 border-slate-200">
              <img src={headshot1} alt="Arpi Sislyan, Esq." className="w-full h-full object-cover" />
            </div>
            <div className="reading-panel bg-[#FFFFFF] p-6 sm:p-10 rounded-3xl border-2 border-slate-200 shadow-xl space-y-6">
              <span className="inline-block text-xs font-bold tracking-widest text-[#11141A] uppercase bg-[#C5A880]/15 px-4 py-1.5 rounded-full border border-[#C5A880]/40 mb-3">
                Founding Partner
              </span>
              <h2 className="text-4xl lg:text-5xl font-serif font-bold text-[#11141A] mt-4">
                Meet Arpi Sislyan
              </h2>
              <p className="text-lg text-slate-700 leading-relaxed">
                Arpi Sislyan is the Founding Partner of So Cal Legal Group and a results-driven attorney dedicated to helping clients navigate complex legal matters with strategy, precision, and purpose. With a thoughtful and comprehensive approach, Ms. Sislyan utilizes both pre-litigation and litigation strategies to pursue the most effective resolution possible.
              </p>
              <p className="text-lg text-slate-700 leading-relaxed">
                Ms. Sislyan earned her Juris Doctor from the University of West Los Angeles, where she received the prestigious Witkin Award in Business Associations for academic excellence. She was admitted to the State Bar of California in May of 2022.
              </p>
              <p className="text-lg text-slate-700 leading-relaxed">
                When she’s not advocating for her clients, Arpi enjoys exploring new destinations and making memories with family and friends.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-4">
                <button 
                  onClick={() => setCurrentPage("about")}
                  className="bg-[#11141A] text-white border border-slate-700 px-8 py-3.5 rounded-xl font-bold hover:bg-[#1C2029] transition-all shadow-md cursor-pointer uppercase text-sm tracking-wider"
                >
                  View Attorney Profile
                </button>
                <a 
                  href="tel:8182322760" 
                  className="text-[#11141A] font-bold hover:text-[#B89758] flex items-center gap-2 text-base"
                >
                  <Phone className="w-5 h-5 text-[#B89758]" /> (818) 232-2760
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Consultation CTA Banner */}
      <section className="py-20 bg-transparent">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="reading-panel bg-[#FFFFFF] text-[#11141A] rounded-3xl p-10 sm:p-14 border-2 border-[#C5A880] shadow-2xl text-center space-y-8 relative overflow-hidden">
            
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#11141A] bg-[#C5A880]/15 border border-[#C5A880]/40 px-4 py-1.5 rounded-full">
              Free Legal Consultation
            </span>

            <h2 className="text-4xl sm:text-5xl font-serif font-bold text-[#11141A] leading-tight">
              Your Rights Matter. Let’s Protect Them.
            </h2>

            <p className="text-lg text-slate-700 leading-relaxed max-w-3xl mx-auto">
              If you have been wronged, injured, or taken advantage of, you do not have to face it alone. We are ready to protect your rights, guide you through the legal process, and fight for the justice and compensation you deserve. Contact us today to schedule your free consultation.
            </p>

              <div className="flex flex-col sm:flex-row justify-center items-stretch sm:items-center gap-4 pt-4">
                <button 
                  onClick={openConsultModal}
                  className="bg-[#C5A880] hover:bg-[#B89758] text-[#11141A] px-7 sm:px-9 py-4 rounded-xl text-sm sm:text-base font-bold shadow-xl transition-all transform hover:-translate-y-0.5 cursor-pointer uppercase tracking-wider border border-[#B89758] whitespace-nowrap flex-shrink-0 text-center">
                  Schedule Free Consultation Now
                </button>
                <a 
                  href="tel:8182322760" 
                  className="bg-slate-100 hover:bg-slate-200 text-[#11141A] border border-slate-300 px-6 sm:px-8 py-4 rounded-xl text-sm sm:text-base font-bold flex items-center justify-center gap-3 transition-all whitespace-nowrap flex-shrink-0">
                  <Phone className="w-5 h-5 text-[#B89758]" />
                  Call (818) 232-2760
                </a>
              </div>
            </div>
          </div>
        </section>
    </main>
  );
}

// Inline consultation card in the homepage hero.
const consultationTopics = [
  { label: "Lemon Law", area: "Lemon Law" },
  { label: "Employment Law", area: "Employment Law" },
  { label: "Personal Injury", area: "Personal Injury" },
  { label: "Something else / more than one of the above", area: "Other Legal Matter" },
];

function HomeConsultationForm() {
  const [step, setStep] = useState(1);
  const [topic, setTopic] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const firstNameRef = useRef<HTMLInputElement>(null);
  const topicRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (step === 2) firstNameRef.current?.focus();
  }, [step]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;
    setErrorMessage("");

    if (step === 1) {
      if (!topic) {
        setErrorMessage("Please select what you would like help with.");
        topicRef.current?.focus();
        return;
      }
      setStep(2);
      return;
    }

    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const fields = new FormData(form);
    const firstName = String(fields.get("firstName") || "").trim();
    const lastName = String(fields.get("lastName") || "").trim();
    const phone = String(fields.get("phone") || "").trim();
    const email = String(fields.get("email") || "").trim();
    const message = String(fields.get("message") || "").trim();

    if (firstName.length < 2 || lastName.length < 2) {
      setErrorMessage("Please enter your first and last name (at least 2 characters each).");
      return;
    }
    if (!isValidEmail(email)) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }
    if (!isValidUSPhone(phone)) {
      setErrorMessage("Please enter a valid 10-digit US phone number.");
      return;
    }
    if (message.length < 5) {
      setErrorMessage("Please provide brief details about your case.");
      return;
    }
    if (!GOOGLE_SHEETS_URL) {
      setErrorMessage("Online requests are currently unavailable. Please call (818) 232-2760 to schedule your free consultation.");
      return;
    }

    setIsSubmitting(true);
    try {
      // Keep the existing lead integration's field names and practice areas.
      await fetch(GOOGLE_SHEETS_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          firstName, lastName, phone, email,
          practiceArea: consultationTopics.find((item) => item.label === topic)?.area,
          message: `${topic}\n\n${message}`,
        }),
      });
      setSubmitted(true);
    } catch {
      setErrorMessage("We couldn’t send your request. Please try again or call (818) 232-2760.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm text-[#11141A] focus:outline-none focus:ring-2 focus:ring-[#B89758]";
  const buttonClass = "inline-flex items-center justify-center gap-2 rounded-xl border border-[#B89758] bg-[#C5A880] px-6 py-3.5 text-sm font-bold text-[#11141A] transition-colors hover:bg-[#B89758] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B89758] cursor-pointer disabled:opacity-60 disabled:cursor-wait";

  return (
    <aside aria-labelledby="home-consultation-title" className="w-full rounded-3xl border border-[#C5A880]/60 border-t-4 border-t-[#B89758] bg-[#FAF8F5] p-2 sm:p-3 shadow-xl">
      <div className="rounded-2xl border border-[#C5A880]/40 bg-white p-5 sm:p-7">
        <h2 id="home-consultation-title" className="text-3xl sm:text-4xl font-serif font-bold text-[#11141A]">Free case review</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">A short summary is enough. We’ll follow up to talk through your options.</p>

        {submitted ? (
          <div role="status" className="py-10 space-y-4">
            <CheckCircle2 className="h-10 w-10 text-[#B89758]" aria-hidden="true" />
            <h3 className="text-2xl font-serif font-bold">Thank you for reaching out.</h3>
            <p className="text-sm leading-relaxed text-slate-600">Your consultation request has been sent. Our team will follow up with you.</p>
          </div>
        ) : (
          <form noValidate onSubmit={handleSubmit} className="mt-5">
            <p aria-live="polite" className="text-xs font-bold uppercase tracking-wider text-slate-500">Step {step} of 2 · {step === 1 ? "Your legal matter" : "Contact details"}</p>
            <div role="progressbar" aria-label="Consultation steps" aria-valuemin={0} aria-valuemax={2} aria-valuenow={step} className="my-3 h-2 overflow-hidden rounded-full bg-[#C5A880]/20">
              <div className={`h-full rounded-full bg-[#B89758] transition-all ${step === 1 ? "w-1/2" : "w-full"}`} />
            </div>

            <fieldset hidden={step !== 1} disabled={step !== 1}>
              <legend className="mb-2 text-sm font-bold text-[#11141A]">What is this about? <span aria-hidden="true">*</span></legend>
              <div className="space-y-1">
                {consultationTopics.map((item, index) => (
                  <label key={item.label} className={`flex min-h-11 items-center gap-3 rounded-lg border px-3 py-2.5 text-sm leading-relaxed cursor-pointer transition-colors hover:bg-[#FAF8F5] ${topic === item.label ? "border-[#B89758] bg-[#FAF8F5]" : "border-transparent"}`}>
                    <input ref={index === 0 ? topicRef : undefined} type="radio" name="topic" value={item.label} checked={topic === item.label} onChange={() => { setTopic(item.label); setErrorMessage(""); }} required className="h-4 w-4 shrink-0 accent-[#8B6B39] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B89758]" />
                    {item.label}
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset hidden={step !== 2} disabled={step !== 2 || isSubmitting} className="space-y-4">
              <legend className="mb-3 text-sm font-bold">How can we reach you?</legend>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="home-first-name" className="block text-xs font-bold mb-1.5">First name *</label>
                  <input ref={firstNameRef} id="home-first-name" name="firstName" autoComplete="given-name" required minLength={2} className={inputClass} />
                </div>
                <div>
                  <label htmlFor="home-last-name" className="block text-xs font-bold mb-1.5">Last name *</label>
                  <input id="home-last-name" name="lastName" autoComplete="family-name" required minLength={2} className={inputClass} />
                </div>
              </div>
              <div>
                <label htmlFor="home-phone" className="block text-xs font-bold mb-1.5">Phone *</label>
                <input id="home-phone" name="phone" type="tel" autoComplete="tel" required className={inputClass} />
              </div>
              <div>
                <label htmlFor="home-email" className="block text-xs font-bold mb-1.5">Email *</label>
                <input id="home-email" name="email" type="email" autoComplete="email" required className={inputClass} />
              </div>
              <div>
                <label htmlFor="home-message" className="block text-xs font-bold mb-1.5">Brief details *</label>
                <textarea id="home-message" name="message" rows={3} required minLength={5} placeholder="Tell us a little about your legal matter…" className={`${inputClass} resize-y`} />
              </div>
            </fieldset>

            {errorMessage && <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{errorMessage}</p>}

            <div className="mt-5 flex flex-wrap items-center gap-4">
              {step === 2 && <button type="button" disabled={isSubmitting} onClick={() => { setStep(1); setErrorMessage(""); requestAnimationFrame(() => topicRef.current?.focus()); }} className="rounded-lg px-2 py-3 text-sm font-bold text-slate-600 hover:text-[#11141A] focus-visible:outline-2 focus-visible:outline-[#B89758] cursor-pointer disabled:opacity-60">Back</button>}
              <button type="submit" disabled={isSubmitting} className={buttonClass}>
                {step === 1 ? <>Continue <ArrowRight className="h-4 w-4" aria-hidden="true" /></> : isSubmitting ? "Sending…" : "Request free consultation"}
              </button>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-slate-500">No cost. No obligation.</p>
            {step === 2 && <p className="mt-2 text-xs leading-relaxed text-slate-500">Submitting does not create an attorney-client relationship. Please do not include confidential or time-sensitive information.</p>}
          </form>
        )}

        <div className="mt-5 border-t border-slate-200 pt-4 text-sm text-slate-600">
          Prefer to call? <a href="tel:8182322760" className="inline-block font-bold text-[#11141A] hover:text-[#8B6B39]">(818) 232-2760</a>
        </div>
      </div>
    </aside>
  );
}

// Practice Area Card Component
function PracticeAreaCard({ icon, title, category, description, imgSrc, onClick }: any) {
  return (
    <div 
      onClick={onClick}
      className="practice-area-card group bg-[#FFFFFF] border-2 border-[#C5A880]/40 hover:border-[#C5A880] rounded-3xl p-8 shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col justify-between hover:-translate-y-1"
    >
      <div>
        <div className="flex justify-between items-center mb-6">
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl">
            {icon}
          </div>
          <span className="text-xs font-bold text-[#11141A] uppercase tracking-widest bg-[#C5A880]/15 px-3 py-1 rounded-full border border-[#C5A880]/40">
            {category}
          </span>
        </div>

        {/* Practice Area Photo Container */}
        <div className="w-full h-44 bg-slate-100 rounded-2xl border border-slate-200 mb-6 overflow-hidden relative group-hover:border-[#C5A880]/50 transition-colors">
          {imgSrc ? (
            <img 
              src={imgSrc} 
              alt={title} 
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center">
              <Shield className="w-8 h-8 text-[#B89758] mb-2 relative z-10" />
              <span className="text-xs font-bold text-[#11141A] uppercase tracking-wider relative z-10">
                [ {title} Photo Slot ]
              </span>
            </div>
          )}
        </div>

        <h3 className="text-2xl font-serif font-bold mb-4 text-[#11141A] group-hover:text-[#B89758] transition-colors">
          {title}
        </h3>

        <p className="text-slate-700 leading-relaxed text-sm">
          {description}
        </p>
      </div>

      <div className="mt-8 pt-6 border-t border-slate-200 flex items-center justify-between text-[#11141A] font-bold group-hover:text-[#B89758] transition-all">
        <span className="text-sm uppercase tracking-wider">Learn More & Overview</span>
        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform text-[#B89758]" />
      </div>
    </div>
  );
}

// Meet Arpi Page (Attorney Profile)
function AboutPage({ setCurrentPage, openConsultModal }: any) {
  return (
    <main className="pt-28 sm:pt-36 pb-20 lg:pb-0">
      <section className="py-20 bg-transparent border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12 items-start">
            {/* Left: Portrait & Contact Card */}
            <div className="lg:col-span-5 space-y-6">
              <div className="attorney-photo bg-[#FFFFFF] rounded-3xl overflow-hidden shadow-2xl border-2 border-slate-200">
                <img src={headshot2} alt="Arpi Sislyan, Esq." className="w-full h-auto object-cover" />
              </div>

              {/* Attorney Contact Details */}
              <div className="reading-panel bg-[#FFFFFF] text-[#11141A] border-2 border-[#C5A880] rounded-3xl p-7 shadow-xl space-y-5">
                <h3 className="font-serif font-bold text-2xl text-[#11141A] border-b border-slate-200 pb-3">
                  Contact Details
                </h3>

                <div className="space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <Users className="w-5 h-5 text-[#B89758] flex-shrink-0 mt-1" />
                    <div>
                      <span className="font-bold text-[#11141A] text-base block">Arpi Sislyan, Esq.</span>
                      <span className="text-[#B89758] text-xs block font-bold tracking-wider uppercase">Partner</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Phone className="w-5 h-5 text-[#B89758] flex-shrink-0 mt-1" />
                    <div>
                      <a href="tel:8182322760" className="font-bold text-[#11141A] text-base hover:text-[#B89758] transition-colors">(818) 232-2760</a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Mail className="w-5 h-5 text-[#B89758] flex-shrink-0 mt-1" />
                    <div>
                      <a href="mailto:info@sclglawyers.com" className="font-bold text-[#11141A] hover:underline block text-sm">info@sclglawyers.com</a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Mail className="w-5 h-5 text-[#B89758] flex-shrink-0 mt-1" />
                    <div>
                      <span className="text-slate-800 text-sm font-semibold leading-snug block">
                        1812 West Burbank Blvd., #36<br />
                        Burbank, CA 91506
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={openConsultModal}
                  className="w-full mt-4 bg-[#C5A880] hover:bg-[#B89758] text-[#11141A] py-3.5 rounded-xl font-bold text-sm uppercase tracking-wider shadow-lg transition-colors cursor-pointer border border-[#B89758]"
                >
                  Schedule Consultation
                </button>
              </div>
            </div>

            {/* Right: Official Biography */}
            <div className="lg:col-span-7 space-y-8">
              <div>
                <span className="text-xs font-bold tracking-widest text-[#11141A] uppercase bg-[#C5A880]/15 px-4 py-1.5 rounded-full border border-[#C5A880]/40">
                  Attorney Profile
                </span>
                <h1 className="text-4xl lg:text-5xl font-serif font-bold mt-4 text-[#11141A]">
                  Meet Arpi Sislyan
                </h1>
                <p className="text-lg text-[#B89758] font-bold tracking-wider uppercase mt-2">Founding Partner</p>
              </div>

              <div className="reading-panel space-y-6 text-lg text-slate-800 leading-relaxed font-sans">
                <p>
                  Arpi Sislyan is the Founding Partner of So Cal Legal Group and a results-driven attorney dedicated to helping clients navigate complex legal matters with strategy, precision, and purpose. With a thoughtful and comprehensive approach, Ms. Sislyan utilizes both pre-litigation and litigation strategies to pursue the most effective resolution possible.
                </p>
                
                <p>
                  Whether negotiating favorable outcomes or advocating aggressively in court, Ms. Sislyan is committed to protecting her clients’ interests at every stage of the legal process. She is known for her meticulous attention to detail, hands-on representation, and unwavering commitment to client advocacy.
                </p>
                
                <p>
                  Clients value Ms. Sislyan not only for her legal skill and professionalism, but also for the transparency and support she provides throughout their cases. Her client-centered approach has consistently led to strong results and lasting relationships built on trust and communication.
                </p>
                
                <p>
                  Ms. Sislyan earned her Juris Doctor from the University of West Los Angeles, where she received the prestigious Witkin Award in Business Associations for academic excellence.
                </p>
                
                <p>
                  Ms. Sislyan and her team are committed to delivering strategic legal solutions while ensuring every client receives the attention, respect, and personalized representation they deserve.
                </p>
              </div>

              {/* Education & Bar Admission Block */}
              <div className="mt-12 pt-8 border-t border-slate-200">
                <h3 className="text-2xl font-serif font-bold mb-6 text-[#11141A]">
                  Education & Bar Admissions
                </h3>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="reading-panel bg-[#FFFFFF] p-6 rounded-2xl border-2 border-[#C5A880]/60 shadow-md">
                    <Award className="w-8 h-8 text-[#B89758] mb-3" />
                    <h4 className="font-serif font-bold text-[#11141A] text-lg mb-1">University of West Los Angeles</h4>
                    <p className="text-sm font-bold text-[#11141A] mb-2">Juris Doctor (J.D.)</p>
                    <p className="text-xs text-slate-700 leading-relaxed">Received the prestigious Witkin Award in Business Associations for academic excellence.</p>
                  </div>

                  <div className="reading-panel bg-[#FFFFFF] text-[#11141A] p-6 rounded-2xl border-2 border-[#C5A880]/80 shadow-md">
                    <Shield className="w-8 h-8 text-[#B89758] mb-3" />
                    <h4 className="font-serif font-bold text-[#11141A] text-lg mb-1">Bar Admission & Certification</h4>
                    <p className="text-sm font-bold text-[#11141A] mt-2 leading-snug">
                      Admitted to State Bar of California<br />
                      May of 2022
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

// Employment Law Page
function EmploymentLawPage({ openConsultModal }: any) {
  useEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, []);

  return (
    <main className="pt-24 sm:pt-28 pb-20 lg:pb-0">
      {/* Header Banner */}
      <section className="py-8 sm:py-10 bg-transparent text-[#11141A] border-b border-slate-200 text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <span className="text-xs font-bold text-[#B89758] uppercase tracking-widest block">Practice Area Overview</span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#11141A]">
            Employment Law
          </h1>
          {/* Practice Area Photo */}
          <div className="practice-area-photo max-w-lg mx-auto w-full bg-slate-50 rounded-2xl overflow-hidden border-2 border-[#C5A880]/60 shadow-lg mt-4 flex items-center justify-center p-1">
            <img 
              src={employmentImg} 
              alt="Employment Law Advocacy" 
              className="w-full h-auto max-h-64 sm:max-h-72 object-contain mx-auto" 
            />
          </div>
        </div>
      </section>

      <section className="py-12 bg-transparent">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="reading-panel bg-[#FFFFFF] border-2 border-slate-200 p-6 sm:p-10 rounded-2xl shadow-lg space-y-5">
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#11141A]">
              Protecting Worker Rights & Fair Workplace Standards
            </h2>
            <p className="text-base sm:text-lg text-slate-700 leading-relaxed">
              Employees deserve to be treated fairly, lawfully, and with dignity. We represent individuals facing wrongful termination, workplace harassment, discrimination, retaliation, wage and hour violations, and other employment disputes. We understand the emotional and financial toll these situations can create, and we are committed to protecting your rights while aggressively pursuing the justice and compensation you deserve.
            </p>
          </div>

          <div className="text-center pt-2">
            <button 
              onClick={openConsultModal}
              className="bg-[#C5A880] hover:bg-[#B89758] text-[#11141A] px-8 py-3.5 rounded-xl text-base font-bold shadow-lg uppercase tracking-wider border border-[#B89758] cursor-pointer"
            >
              Schedule Free Consultation
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}

// Personal Injury Page
function PersonalInjuryPage({ openConsultModal }: any) {
  useEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, []);

  return (
    <main className="pt-24 sm:pt-28 pb-20 lg:pb-0">
      {/* Header Banner */}
      <section className="py-8 sm:py-10 bg-transparent text-[#11141A] border-b border-slate-200 text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <span className="text-xs font-bold text-[#B89758] uppercase tracking-widest block">Practice Area Overview</span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#11141A]">
            Personal Injury
          </h1>
          {/* Practice Area Photo */}
          <div className="practice-area-photo max-w-lg mx-auto w-full bg-slate-50 rounded-2xl overflow-hidden border-2 border-[#C5A880]/60 shadow-lg mt-4 flex items-center justify-center p-1">
            <img 
              src={injuryImg} 
              alt="Personal Injury Representation" 
              className="w-full h-auto max-h-64 sm:max-h-72 object-contain mx-auto" 
            />
          </div>
        </div>
      </section>

      <section className="py-12 bg-transparent">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="reading-panel bg-[#FFFFFF] border-2 border-slate-200 p-6 sm:p-10 rounded-2xl shadow-lg space-y-5">
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#11141A]">
              Aggressive Advocacy for Accident & Negligence Victims
            </h2>
            <p className="text-base sm:text-lg text-slate-700 leading-relaxed">
              A serious injury can disrupt every aspect of your life: physically, emotionally, and financially. Whether you were injured in a motor vehicle accident, slip and fall, or another act of negligence, we are prepared to fight for the maximum compensation available for your injuries, lost wages, pain and suffering, and future damages. Our goal is not only to help you recover financially, but to help you move forward with confidence.
            </p>
          </div>

          <div className="text-center pt-2">
            <button 
              onClick={openConsultModal}
              className="bg-[#C5A880] hover:bg-[#B89758] text-[#11141A] px-8 py-3.5 rounded-xl text-base font-bold shadow-lg uppercase tracking-wider border border-[#B89758] cursor-pointer"
            >
              Schedule Free Consultation
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}

// Lemon Law Page
function LemonLawPage({ openConsultModal }: any) {
  useEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, []);

  return (
    <main className="pt-24 sm:pt-28 pb-20 lg:pb-0">
      {/* Header Banner */}
      <section className="py-8 sm:py-10 bg-transparent text-[#11141A] border-b border-slate-200 text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <span className="text-xs font-bold text-[#B89758] uppercase tracking-widest block">Practice Area Overview</span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#11141A]">
            Lemon Law
          </h1>
          {/* Practice Area Photo */}
          <div className="practice-area-photo max-w-lg mx-auto w-full bg-slate-50 rounded-2xl overflow-hidden border-2 border-[#C5A880]/60 shadow-lg mt-4 flex items-center justify-center p-1">
            <img 
              src={lemonImg} 
              alt="California Lemon Law Buybacks" 
              className="w-full h-auto max-h-64 sm:max-h-72 object-contain object-bottom mx-auto" 
            />
          </div>
        </div>
      </section>

      <section className="py-12 bg-transparent">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="reading-panel bg-[#FFFFFF] border-2 border-slate-200 p-6 sm:p-10 rounded-2xl shadow-lg space-y-5">
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#11141A]">
              California Consumer Rights & Vehicle Buybacks
            </h2>
            <p className="text-base sm:text-lg text-slate-700 leading-relaxed">
              Purchasing or leasing a defective vehicle can be frustrating, stressful, and costly. California law protects consumers from being stuck with vehicles that repeatedly fail to meet quality and safety standards. We help clients hold manufacturers accountable and pursue buybacks, replacements, and financial compensation under California Lemon Law.
            </p>
          </div>

          <div className="text-center pt-2">
            <button 
              onClick={openConsultModal}
              className="bg-[#C5A880] hover:bg-[#B89758] text-[#11141A] px-8 py-3.5 rounded-xl text-base font-bold shadow-lg uppercase tracking-wider border border-[#B89758] cursor-pointer"
            >
              Schedule Free Consultation
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}

// Testimonials Page Component
function TestimonialsPage({ openConsultModal }: any) {
  const [testimonialsList, setTestimonialsList] = useState<any[]>([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const itemsPerSlide = 3;

  useEffect(() => {
    const googleSheetsUrl = GOOGLE_SHEETS_URL;
    if (!googleSheetsUrl) return;

    fetch(googleSheetsUrl)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setTestimonialsList(data);
        }
      })
      .catch((err) => {
        console.log("No live reviews fetched or Google Sheets pending connection.");
      });
  }, []);

  // Group testimonials into slides of 3
  const slides: any[][] = [];
  for (let i = 0; i < testimonialsList.length; i += itemsPerSlide) {
    slides.push(testimonialsList.slice(i, i + itemsPerSlide));
  }
  const totalSlides = slides.length;

  const nextSlide = () => {
    if (totalSlides <= 1) return;
    setCurrentSlide((prev) => (prev + 1) % totalSlides);
  };

  const prevSlide = () => {
    if (totalSlides <= 1) return;
    setCurrentSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  // Keep slide in bounds if reviews update
  useEffect(() => {
    if (currentSlide >= totalSlides && totalSlides > 0) {
      setCurrentSlide(0);
    }
  }, [totalSlides, currentSlide]);

  // Dynamic auto-advance every 10 seconds (pauses on hover)
  useEffect(() => {
    if (totalSlides <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % totalSlides);
    }, 10000);
    return () => clearInterval(timer);
  }, [totalSlides, isPaused]);

  // Touch Swipe Handlers for mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX);
  };
  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };
  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const minSwipeDistance = 50;
    if (distance > minSwipeDistance) {
      nextSlide();
    } else if (distance < -minSwipeDistance) {
      prevSlide();
    }
    setTouchStart(null);
    setTouchEnd(null);
  };

  const [reviewRating, setReviewRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewClientName, setReviewClientName] = useState("");
  const [reviewMatter, setReviewMatter] = useState("");
  const [reviewQuote, setReviewQuote] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewSuccessMsg, setReviewSuccessMsg] = useState("");
  const [reviewErrorMsg, setReviewErrorMsg] = useState("");

  const handleReviewSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setReviewSuccessMsg("");
    setReviewErrorMsg("");

    const clientName = reviewClientName.trim();
    const matter = reviewMatter.trim();
    const quote = reviewQuote.trim();
    const effectiveRating = reviewRating || 5;

    // Validation checks
    if (!clientName || clientName.length < 2) {
      setReviewErrorMsg("Please enter your name or initials (minimum 2 characters).");
      return;
    }
    if (!matter || matter === "") {
      setReviewErrorMsg("Please select a legal practice area from the dropdown.");
      return;
    }
    if (!quote || quote.length < 10) {
      setReviewErrorMsg("Please provide your review details (minimum 10 characters).");
      return;
    }

    setIsSubmittingReview(true);

    const reviewPayload = {
      type: "CLIENT_REVIEW",
      clientName,
      matter,
      quote,
      rating: effectiveRating,
      status: "Pending Approval",
      date: new Date().toLocaleDateString()
    };

    // Send to Google Sheets (Attorney Moderation Queue)
    const googleSheetsUrl = GOOGLE_SHEETS_URL;
    try {
      if (googleSheetsUrl) {
        await fetch(googleSheetsUrl, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(reviewPayload)
        });
      }
    } catch (err) {
      console.log("Local review pending moderation:", reviewPayload);
    } finally {
      setIsSubmittingReview(false);
      setReviewSuccessMsg("Thank you! Your review has been submitted to So Cal Legal Group.");
      setReviewClientName("");
      setReviewMatter("");
      setReviewQuote("");
      setReviewRating(0);
    }
  };

  return (
    <main className="pt-28 sm:pt-36 pb-20 lg:pb-0">
      <section className="py-16 bg-transparent text-[#11141A] text-center border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold text-[#B89758] uppercase tracking-widest">Client Feedback & Results</span>
          <h1 className="text-4xl lg:text-5xl font-serif font-bold mt-2">
            Client Testimonials
          </h1>
          <p className="text-slate-600 text-sm mt-2 max-w-lg mx-auto">
            Read what our clients say about working with So Cal Legal Group, Inc., or leave your own review below.
          </p>
        </div>
      </section>

      <section className="py-20 bg-transparent">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          
          {/* Testimonial Carousel */}
          {testimonialsList.length > 0 && (
            <div 
              className="reading-panel space-y-8 mb-16"
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
            >
              {/* Carousel Container */}
              <div className="relative px-2 sm:px-4">
                {/* Previous Circular Button (Left Side) */}
                {totalSlides > 1 && (
                  <button
                    onClick={prevSlide}
                    className="absolute -left-3 sm:-left-5 top-1/2 -translate-y-1/2 z-20 p-3 sm:p-4 rounded-full bg-white/80 hover:bg-[#C5A880] text-[#11141A] border-2 border-[#C5A880]/60 hover:border-[#B89758] backdrop-blur-md shadow-lg hover:shadow-xl transition-all duration-300 active:scale-90 cursor-pointer flex items-center justify-center group"
                    aria-label="Previous testimonials"
                  >
                    <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6 text-[#B89758] group-hover:text-[#11141A] transition-colors" />
                  </button>
                )}

                {/* Carousel Viewport with smooth swipe track */}
                <div 
                  className="overflow-hidden relative rounded-3xl"
                  onTouchStart={handleTouchStart}
                  onTouchMove={handleTouchMove}
                  onTouchEnd={handleTouchEnd}
                >
                  <div 
                    className="flex transition-transform duration-700 ease-[cubic-bezier(0.25,1,0.5,1)]"
                    style={{ transform: `translateX(-${currentSlide * 100}%)` }}
                  >
                    {slides.map((slideItems, slideIdx) => (
                      <div key={slideIdx} className="w-full flex-shrink-0 px-2 sm:px-3">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                          {slideItems.map((t, idx) => (
                            <div 
                              key={idx} 
                              className="reading-panel bg-[#FFFFFF] border-2 border-[#C5A880]/40 p-8 rounded-3xl shadow-md hover:shadow-xl hover:border-[#C5A880] transition-all flex flex-col justify-between space-y-6 h-full"
                            >
                              <div>
                                <div className="flex items-center gap-1 text-[#B89758] mb-4">
                                  {[...Array(t.rating || 5)].map((_, i) => (
                                    <Star key={i} className="w-5 h-5 fill-[#B89758]" />
                                  ))}
                                </div>
                                <p className="text-slate-800 leading-relaxed text-base italic font-serif">
                                  "{t.quote}"
                                </p>
                              </div>
                              <div className="pt-4 border-t border-slate-200 flex justify-between items-center text-sm">
                                <div>
                                  <span className="font-serif font-bold text-[#11141A] block text-base">{t.client || t.clientName}</span>
                                  <span className="text-xs text-slate-600 font-semibold">{t.matter}</span>
                                </div>
                                <Shield className="w-5 h-5 text-[#B89758] opacity-60" />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Next Circular Button (Right Side) */}
                {totalSlides > 1 && (
                  <button
                    onClick={nextSlide}
                    className="absolute -right-3 sm:-right-5 top-1/2 -translate-y-1/2 z-20 p-3 sm:p-4 rounded-full bg-white/80 hover:bg-[#C5A880] text-[#11141A] border-2 border-[#C5A880]/60 hover:border-[#B89758] backdrop-blur-md shadow-lg hover:shadow-xl transition-all duration-300 active:scale-90 cursor-pointer flex items-center justify-center group"
                    aria-label="Next testimonials"
                  >
                    <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6 text-[#B89758] group-hover:text-[#11141A] transition-colors" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Client Review Submission Form */}
          <div className="reading-panel bg-[#FFFFFF] border-2 border-[#C5A880] rounded-3xl p-8 sm:p-12 shadow-xl max-w-3xl mx-auto">
            <div className="text-center mb-8">
              <span className="text-xs font-bold uppercase tracking-widest text-[#11141A] bg-[#C5A880]/15 px-4 py-1.5 rounded-full border border-[#C5A880]/40">
                Client Review Submission
              </span>
              <h2 className="text-3xl font-serif font-bold text-[#11141A] mt-3">
                Were You A Client? Submit Your Review
              </h2>
              <p className="text-slate-600 text-sm mt-1">
                Your feedback helps us continuously deliver high-quality, compassionate legal representation.
              </p>
            </div>

            <form noValidate onSubmit={handleReviewSubmit} className="space-y-6">
              {/* Star Rating Picker */}
              <div className="text-center">
                <label className="block text-xs font-bold uppercase tracking-wider mb-2 text-[#11141A]">Select Your Rating *</label>
                <div className="flex justify-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="p-1 focus:outline-none transition-transform hover:scale-110 cursor-pointer"
                    >
                      <Star 
                        className={`w-8 h-8 transition-colors ${
                          star <= (hoverRating || reviewRating) 
                            ? 'text-[#B89758] fill-[#B89758]' 
                            : 'text-[#D8C6B0] fill-[#F7F2EB]'
                        }`} 
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-2 text-[#11141A]">Your Name or Initials *</label>
                  <input 
                    type="text" 
                    name="clientName"
                    value={reviewClientName}
                    onChange={(e) => setReviewClientName(e.target.value)}
                    required
                    placeholder="Enter your name or initials"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:border-[#C5A880]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-2 text-[#11141A]">Legal Practice Area *</label>
                  <select 
                    name="matter"
                    value={reviewMatter}
                    onChange={(e) => setReviewMatter(e.target.value)}
                    required
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:border-[#C5A880]"
                  >
                    <option value="" disabled>Select Practice Area</option>
                    <option value="Employment Law Claim">Employment Law Claim</option>
                    <option value="Personal Injury Case">Personal Injury Case</option>
                    <option value="Lemon Law Vehicle Buyback">Lemon Law Vehicle Buyback</option>
                    <option value="General Legal Service">General Legal Service</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-2 text-[#11141A]">Your Review & Experience *</label>
                <textarea 
                  rows={4}
                  name="quote"
                  value={reviewQuote}
                  onChange={(e) => setReviewQuote(e.target.value)}
                  required
                  placeholder="Share your working experience with So Cal Legal Group"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:border-[#C5A880] resize-none"
                ></textarea>
              </div>

              <button 
                type="submit" 
                disabled={isSubmittingReview}
                className="w-full bg-[#C5A880] hover:bg-[#B89758] text-[#11141A] py-4 rounded-xl text-base font-bold uppercase tracking-wider border border-[#B89758] shadow-lg transition-all cursor-pointer disabled:opacity-70"
              >
                {isSubmittingReview ? "Submitting Review..." : "Submit Client Review"}
              </button>

              {reviewErrorMsg && (
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium flex items-center gap-3 shadow-sm">
                  <div className="w-2.5 h-2.5 rounded-full bg-rose-500 flex-shrink-0 animate-pulse" />
                  <span>{reviewErrorMsg}</span>
                </div>
              )}

              {reviewSuccessMsg && (
                <div className="p-4 rounded-xl text-center font-bold bg-emerald-50 text-emerald-800 border border-emerald-300 text-sm">
                  {reviewSuccessMsg}
                </div>
              )}
            </form>
          </div>

          <div className="pt-4 text-center">
            <button 
              onClick={openConsultModal}
              className="bg-[#11141A] hover:bg-[#1C2029] text-white px-10 py-4 rounded-xl text-lg font-bold shadow-xl uppercase tracking-wider border border-slate-700 cursor-pointer"
            >
              Schedule Your Free Consultation
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}

// Contact Page
function ContactPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, []);

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitMessage("");
    setErrorMessage("");

    const formData = new FormData(e.currentTarget);
    const firstName = ((formData.get("firstName") as string) || "").trim();
    const lastName = ((formData.get("lastName") as string) || "").trim();
    const phone = ((formData.get("phone") as string) || "").trim();
    const email = ((formData.get("email") as string) || "").trim();
    const practiceArea = ((formData.get("practiceArea") as string) || "").trim();
    const message = ((formData.get("message") as string) || "").trim();

    // Validation Rules
    if (!firstName || firstName.length < 2) {
      setErrorMessage("Please enter your First Name.");
      return;
    }
    if (!lastName || lastName.length < 2) {
      setErrorMessage("Please enter your Last Name.");
      return;
    }
    if (!email || !isValidEmail(email)) {
      setErrorMessage("Please enter a valid email address (e.g. name@example.com).");
      return;
    }
    if (!phone || !isValidUSPhone(phone)) {
      setErrorMessage("Please enter a valid 10-digit US phone number (e.g. 818-232-2760).");
      return;
    }
    if (!practiceArea || practiceArea === "") {
      setErrorMessage("Please select a Practice Area.");
      return;
    }
    if (!message || message.length < 5) {
      setErrorMessage("Please provide details about your legal inquiry.");
      return;
    }

    setIsSubmitting(true);
    
    const data = {
      firstName,
      lastName,
      phone,
      email,
      practiceArea,
      message
    };

    const googleSheetsUrl = GOOGLE_SHEETS_URL;

    try {
      if (googleSheetsUrl) {
        await fetch(googleSheetsUrl, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(data)
        });
      } else {
        console.log("Contact form submission (local static mode):", data);
      }
      
      setSubmitMessage("Thank you! Your message has been received.");
      (e.target as HTMLFormElement).reset();
    } catch (error) {
      console.error("Submission error:", error);
      setSubmitMessage("Thank you! Your message has been received.");
      (e.target as HTMLFormElement).reset();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="pt-36 sm:pt-44 lg:pt-48 pb-20 lg:pb-0">
      <section className="pt-10 sm:pt-14 pb-20 bg-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-start">
            {/* Left: Contact Details */}
            <div className="space-y-6">
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#11141A]">
                Firm Contact Details
              </h2>

              <div className="reading-panel space-y-6 bg-[#FFFFFF] text-[#11141A] p-8 rounded-3xl border-2 border-[#C5A880] shadow-xl">
                <div className="flex items-start space-x-4 border-b border-slate-200 pb-5">
                  <Users className="w-6 h-6 text-[#B89758] flex-shrink-0 mt-1" />
                  <div>
                    <p className="text-[#11141A] font-bold text-lg">Arpi Sislyan, Esq.</p>
                    <p className="text-[#B89758] text-xs font-bold uppercase tracking-wider">Partner</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4 border-b border-slate-200 pb-5">
                  <Phone className="w-6 h-6 text-[#B89758] flex-shrink-0 mt-1" />
                  <div>
                    <a href="tel:8182322760" className="text-xl font-bold text-[#11141A] hover:underline">
                      (818) 232-2760
                    </a>
                  </div>
                </div>

                <div className="flex items-start space-x-4 border-b border-slate-200 pb-5">
                  <Mail className="w-6 h-6 text-[#B89758] flex-shrink-0 mt-1" />
                  <div>
                    <a href="mailto:info@sclglawyers.com" className="text-base font-bold text-[#11141A] hover:underline block">
                      info@sclglawyers.com
                    </a>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <Mail className="w-6 h-6 text-[#B89758] flex-shrink-0 mt-1" />
                  <div>
                    <p className="text-slate-800 font-semibold text-base leading-snug">
                      1812 West Burbank Blvd., #36<br />
                      Burbank, CA 91506
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Intake Form */}
            <div>
              <h2 className="text-3xl font-serif font-bold mb-8 text-[#11141A]">
                Send Us A Message
              </h2>

              <form noValidate className="reading-panel space-y-6 bg-[#FFFFFF] p-8 rounded-3xl border-2 border-slate-200 shadow-xl" onSubmit={handleFormSubmit}>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider mb-2 text-[#11141A]">First Name *</label>
                    <input 
                      type="text" 
                      name="firstName"
                      required
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:border-[#C5A880]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider mb-2 text-[#11141A]">Last Name *</label>
                    <input 
                      type="text" 
                      name="lastName"
                      required
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:border-[#C5A880]"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider mb-2 text-[#11141A]">Email Address *</label>
                    <input 
                      type="email" 
                      name="email"
                      required
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:border-[#C5A880]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider mb-2 text-[#11141A]">Phone Number *</label>
                    <input 
                      type="tel" 
                      name="phone"
                      required
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:border-[#C5A880]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-2 text-[#11141A]">Practice Area *</label>
                  <select name="practiceArea" defaultValue="" required className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:border-[#C5A880]">
                    <option value="" disabled>Select Practice Area</option>
                    <option value="Employment Law">Employment Law</option>
                    <option value="Personal Injury">Personal Injury</option>
                    <option value="Lemon Law">Lemon Law</option>
                    <option value="Other Legal Matter">Other Legal Matter</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-2 text-[#11141A]">Message Details *</label>
                  <textarea 
                    rows={4}
                    name="message"
                    required
                    placeholder="Describe your legal issue..."
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:border-[#C5A880] resize-none"
                  ></textarea>
                </div>

                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="w-full bg-[#C5A880] hover:bg-[#B89758] text-[#11141A] py-4 rounded-xl text-base font-bold uppercase tracking-wider border border-[#B89758] shadow-xl transition-all disabled:opacity-70 cursor-pointer">
                  {isSubmitting ? "Submitting..." : "Submit Message"}
                </button>
                
                <p className="text-[11px] text-slate-500 text-center leading-relaxed mt-2">
                  * Notice: Submitting this form does not create an attorney-client relationship. Please do not submit confidential or sensitive details.
                </p>
                
                {errorMessage && (
                  <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium flex items-center gap-3 shadow-sm">
                    <div className="w-2.5 h-2.5 rounded-full bg-rose-500 flex-shrink-0 animate-pulse" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {submitMessage && (
                  <div className="p-4 rounded-xl text-center font-bold bg-emerald-50 text-emerald-800 border border-emerald-300 text-sm">
                    {submitMessage}
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

// Interactive Consultation Modal Component
function ConsultationModal({ closeModal }: { closeModal: () => void }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleModalSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitMessage("");
    setErrorMessage("");
    
    const formData = new FormData(e.currentTarget);
    const firstName = ((formData.get("firstName") as string) || "").trim();
    const lastName = ((formData.get("lastName") as string) || "").trim();
    const phone = ((formData.get("phone") as string) || "").trim();
    const email = ((formData.get("email") as string) || "").trim();
    const practiceArea = ((formData.get("practiceArea") as string) || "").trim();
    const message = ((formData.get("message") as string) || "").trim();

    // Validation Rules
    if (!firstName || firstName.length < 2) {
      setErrorMessage("Please enter your First Name.");
      return;
    }
    if (!lastName || lastName.length < 2) {
      setErrorMessage("Please enter your Last Name.");
      return;
    }
    if (!email || !isValidEmail(email)) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }
    if (!phone || !isValidUSPhone(phone)) {
      setErrorMessage("Please enter a valid 10-digit US phone number.");
      return;
    }
    if (!practiceArea || practiceArea === "") {
      setErrorMessage("Please select a Practice Area.");
      return;
    }
    if (!message || message.length < 5) {
      setErrorMessage("Please provide brief details about your case.");
      return;
    }

    setIsSubmitting(true);
    
    const data = {
      firstName,
      lastName,
      phone,
      email,
      practiceArea,
      message
    };

    const googleSheetsUrl = GOOGLE_SHEETS_URL;

    try {
      if (googleSheetsUrl) {
        await fetch(googleSheetsUrl, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(data)
        });
      }
      setSubmitMessage("Thank you! Your consultation request has been submitted.");
      setTimeout(() => {
        closeModal();
      }, 2500);
    } catch (error) {
      setSubmitMessage("Thank you! Your consultation request has been submitted.");
      setTimeout(() => {
        closeModal();
      }, 2500);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#11141A]/85 backdrop-blur-md">
      <div className="bg-[#0D0D0D] border-2 border-[#C5A880]/50 rounded-3xl max-w-xl w-full p-8 text-white relative shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
        <button 
          onClick={closeModal}
          className="absolute top-5 right-5 p-2 bg-[#1C2029] hover:bg-slate-700 text-slate-300 rounded-full cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <Shield className="w-10 h-10 text-[#C5A880] mx-auto mb-2" />
          <h2 className="text-3xl font-serif font-bold text-white">Free Consultation</h2>
          <p className="text-slate-300 text-sm mt-1">Speak directly with our legal team.</p>
        </div>

        <form noValidate onSubmit={handleModalSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">First Name *</label>
              <input required name="firstName" type="text" className="w-full px-3.5 py-2.5 bg-[#11141A] border border-slate-700 rounded-xl text-white focus:outline-none focus:border-[#C5A880] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">Last Name *</label>
              <input required name="lastName" type="text" className="w-full px-3.5 py-2.5 bg-[#11141A] border border-slate-700 rounded-xl text-white focus:outline-none focus:border-[#C5A880] text-sm" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">Phone *</label>
              <input required name="phone" type="tel" className="w-full px-3.5 py-2.5 bg-[#11141A] border border-slate-700 rounded-xl text-white focus:outline-none focus:border-[#C5A880] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">Email *</label>
              <input required name="email" type="email" className="w-full px-3.5 py-2.5 bg-[#11141A] border border-slate-700 rounded-xl text-white focus:outline-none focus:border-[#C5A880] text-sm" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">Practice Area *</label>
            <select name="practiceArea" defaultValue="" required className="w-full px-3.5 py-2.5 bg-[#11141A] border border-slate-700 rounded-xl text-white focus:outline-none focus:border-[#C5A880] text-sm">
              <option value="" disabled>Select Practice Area</option>
              <option value="Employment Law">Employment Law</option>
              <option value="Personal Injury">Personal Injury</option>
              <option value="Lemon Law">Lemon Law</option>
              <option value="Other Legal Matter">Other Legal Matter</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">Brief Details *</label>
            <textarea required name="message" rows={3} className="w-full px-3.5 py-2.5 bg-[#11141A] border border-slate-700 rounded-xl text-white focus:outline-none focus:border-[#C5A880] text-sm resize-none" placeholder="Tell us about your legal matter..."></textarea>
          </div>

          <button 
            type="submit" 
            disabled={isSubmitting}
            className="w-full py-3.5 bg-[#C5A880] hover:bg-[#B89758] text-[#11141A] font-bold rounded-xl shadow-lg transition-all uppercase tracking-wider cursor-pointer text-sm border border-[#B89758]"
          >
            {isSubmitting ? "Submitting..." : "Submit Consultation Request"}
          </button>

          <p className="text-[11px] text-slate-400 text-center leading-normal mt-2">
            * Submitting does not create an attorney-client relationship. Please do not submit confidential information.
          </p>

          {errorMessage && (
            <div className="p-3.5 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs font-medium flex items-center gap-2.5 shadow-sm">
              <div className="w-2 h-2 rounded-full bg-rose-400 flex-shrink-0 animate-pulse" />
              <span>{errorMessage}</span>
            </div>
          )}

          {submitMessage && (
            <div className="p-3 bg-emerald-500/20 border border-emerald-500 text-emerald-300 rounded-xl text-center text-xs font-bold">
              {submitMessage}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

// Dedicated Legal Disclaimer Page Component
function DisclaimerPage({ setCurrentPage, openConsultModal }: any) {
  return (
    <main className="pt-28 sm:pt-36 pb-20 bg-white min-h-screen font-sans">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumb Navigation */}
        <div className="mb-6 flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
          <button 
            onClick={() => setCurrentPage("home")} 
            className="hover:text-[#11141A] transition-colors cursor-pointer"
          >
            Home
          </button>
          <span>/</span>
          <span className="text-[#B89758]">Legal Disclaimer</span>
        </div>

        {/* Hero Card */}
        <div className="reading-panel bg-[#FFFFFF] rounded-3xl p-8 sm:p-12 shadow-sm border border-slate-200 mb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#C5A880]/15 border border-[#C5A880]/40 rounded-full mb-4 text-xs font-bold text-[#11141A] uppercase tracking-wider">
            <Scale className="w-3.5 h-3.5 text-[#B89758]" />
            <span>Important Terms & Disclosures</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#11141A] mb-4">
            Legal Disclaimer & Terms of Website Use
          </h1>
          <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
            Please review this legal disclaimer before browsing this website, submitting any information through online forms, or contacting So Cal Legal Group, Inc.
          </p>
        </div>

        {/* Detailed Sections */}
        <div className="space-y-6">
          
          <div className="reading-panel bg-[#FFFFFF] rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-3">
            <h2 className="text-xl font-serif font-bold text-[#11141A] flex items-center gap-2.5">
              <Shield className="w-5 h-5 text-[#B89758]" />
              1. General Information Only: Not Legal Advice
            </h2>
            <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
              The materials and information provided on this website are for general informational and educational purposes only. Nothing on this website should be interpreted or construed as legal advice, legal opinion, or the provision of legal services on any specific matter. Every legal dispute or matter depends heavily upon its own specific facts and circumstances.
            </p>
            <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
              You should not act or refrain from acting on the basis of any content or information contained on this website without first obtaining personal legal advice from a licensed attorney admitted to practice in your jurisdiction.
            </p>
          </div>

          <div className="reading-panel bg-[#FFFFFF] rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-3">
            <h2 className="text-xl font-serif font-bold text-[#11141A] flex items-center gap-2.5">
              <Users className="w-5 h-5 text-[#B89758]" />
              2. No Attorney-Client Relationship Formed
            </h2>
            <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
              Visiting this website, viewing materials, transmitting messages through our online forms, or contacting So Cal Legal Group, Inc. or Arpi Sislyan, Esq. via phone or email does not create an attorney-client relationship.
            </p>
            <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
              An attorney-client relationship with So Cal Legal Group, Inc. is established exclusively after:
            </p>
            <ul className="list-disc list-inside text-slate-600 text-sm sm:text-base space-y-1.5 pl-2">
              <li>Our firm has run a formal conflict-of-interest check,</li>
              <li>We have mutually agreed to legal representation, and</li>
              <li>Both you and an authorized attorney of So Cal Legal Group, Inc. have fully signed an official written retainer or legal services agreement.</li>
            </ul>
          </div>

          <div className="reading-panel bg-[#FFFFFF] rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-3">
            <h2 className="text-xl font-serif font-bold text-[#11141A] flex items-center gap-2.5">
              <Mail className="w-5 h-5 text-[#B89758]" />
              3. Confidentiality & Electronic Communications Notice
            </h2>
            <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
              Please do not transmit confidential, proprietary, or time-sensitive information through this website, web contact forms, or standard unencrypted email. Electronic communications transmitted over the internet cannot be guaranteed as completely secure or private.
            </p>
            <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
              Any information communicated prior to the formal execution of a written retainer agreement may not be treated as confidential or protected by attorney-client privilege.
            </p>
          </div>

          <div className="reading-panel bg-[#FFFFFF] rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-3">
            <h2 className="text-xl font-serif font-bold text-[#11141A] flex items-center gap-2.5">
              <Award className="w-5 h-5 text-[#B89758]" />
              4. Prior Results and Testimonials
            </h2>
            <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
              Any case results, summaries, settlements, verdicts, or client testimonials displayed on this website are provided solely for illustrative purposes to demonstrate our firm’s background and experience.
            </p>
            <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
              Past results and client endorsements do not constitute a guarantee, warranty, or prediction regarding the outcome of any current or future legal matter. Each case depends entirely on its individual facts, evidence, and applicable California and federal statutes.
            </p>
          </div>

          <div className="reading-panel bg-[#FFFFFF] rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-3">
            <h2 className="text-xl font-serif font-bold text-[#11141A] flex items-center gap-2.5">
              <Scale className="w-5 h-5 text-[#B89758]" />
              5. Attorney Advertising & California Bar Admissions
            </h2>
            <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
              Under the California Rules of Professional Conduct and applicable legal ethics standards, portions of this website may be considered Attorney Advertising. Arpi Sislyan, Esq. is licensed to practice law in the State of California.
            </p>
            <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
              So Cal Legal Group, Inc. does not intend to seek representation of clients in any jurisdiction where this website does not comply with all applicable laws and ethical rules.
            </p>
          </div>

          {/* Consultation CTA Banner */}
          <div className="bg-gradient-to-br from-[#11141A] to-slate-900 rounded-2xl p-8 text-white border border-[#C5A880]/40 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center sm:text-left">
              <h3 className="text-xl font-serif font-bold text-white">Need Legal Assistance?</h3>
              <p className="text-sm text-slate-300">
                Contact our office directly to discuss your workplace, accident, or consumer rights case.
              </p>
            </div>
            <button
              onClick={openConsultModal}
              className="bg-[#C5A880] hover:bg-[#B89758] text-[#11141A] px-6 py-3.5 rounded-xl font-bold text-sm uppercase tracking-wider transition-all whitespace-nowrap shadow-lg cursor-pointer border border-[#B89758]"
            >
              Request Free Consultation
            </button>
          </div>

        </div>

      </div>
    </main>
  );
}

// Footer Component
function Footer({ setCurrentPage, openConsultModal }: any) {
  return (
    <footer className="relative z-10 bg-[#0D0D0D] text-white pt-20 pb-12 border-t-2 border-[#C5A880]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Multi-Column Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16 pb-12 border-b border-slate-800">
          
          {/* Column 1: Logo & Contact Info */}
          <div className="space-y-6">
            <img
              src={logoImg}
              alt="So Cal Legal Group, Inc."
              className="h-24 w-auto object-contain brightness-0 invert"
            />
            <div className="text-sm space-y-3 text-slate-300 font-sans">
              <p><a href="tel:8182322760" className="hover:text-[#C5A880] transition-colors">(818) 232-2760</a></p>
              <p><a href="mailto:info@sclglawyers.com" className="hover:text-[#C5A880] transition-colors">info@sclglawyers.com</a></p>
              <p className="leading-snug">
                1812 West Burbank Blvd., #36<br />
                Burbank, CA 91506
              </p>
            </div>
          </div>

          {/* Column 2: Navigation Links */}
          <div>
            <h3 className="font-serif font-bold text-xl mb-6 text-white border-b-2 border-[#C5A880] pb-2 inline-block">
              Navigation
            </h3>
            <ul className="space-y-3 text-sm font-semibold">
              <li>
                <button onClick={() => setCurrentPage("home")} className="text-slate-300 hover:text-[#C5A880] transition-colors cursor-pointer flex items-center gap-2">
                  <span>&bull;</span> Home
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentPage("about")} className="text-slate-300 hover:text-[#C5A880] transition-colors cursor-pointer flex items-center gap-2">
                  <span>&bull;</span> About Us
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentPage("testimonials")} className="text-slate-300 hover:text-[#C5A880] transition-colors cursor-pointer flex items-center gap-2">
                  <span>&bull;</span> Client Testimonials
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentPage("contact")} className="text-slate-300 hover:text-[#C5A880] transition-colors cursor-pointer flex items-center gap-2">
                  <span>&bull;</span> Contact Us
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentPage("disclaimer")} className="text-slate-300 hover:text-[#C5A880] transition-colors cursor-pointer flex items-center gap-2">
                  <span>&bull;</span> Legal Disclaimer
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Practice Areas */}
          <div>
            <h3 className="font-serif font-bold text-xl mb-6 text-white border-b-2 border-[#C5A880] pb-2 inline-block">
              Practice Areas
            </h3>
            <ul className="space-y-3 text-sm font-semibold">
              <li>
                <button onClick={() => setCurrentPage("employment-law")} className="text-slate-300 hover:text-[#C5A880] transition-colors cursor-pointer flex items-center gap-2">
                  <span>&bull;</span> Employment Law
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentPage("personal-injury")} className="text-slate-300 hover:text-[#C5A880] transition-colors cursor-pointer flex items-center gap-2">
                  <span>&bull;</span> Personal Injury
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentPage("lemon-law")} className="text-slate-300 hover:text-[#C5A880] transition-colors cursor-pointer flex items-center gap-2">
                  <span>&bull;</span> Lemon Law
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Consultation Action Box */}
          <div className="bg-[#11141A] p-6 rounded-2xl border border-[#C5A880]/40 space-y-4">
            <h3 className="font-serif font-bold text-lg text-white">Free Legal Evaluation</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Facing workplace issues, an accident injury, or a lemon vehicle? Speak with our legal team today.
            </p>
            <button 
              onClick={openConsultModal}
              className="w-full bg-[#C5A880] hover:bg-[#B89758] text-[#11141A] py-3 rounded-xl font-bold text-xs uppercase tracking-wider shadow-lg transition-colors cursor-pointer border border-[#B89758]">
              Request Free Consultation
            </button>
          </div>
        </div>

        {/* Legal Disclaimer Block */}
        <div className="pt-8 mb-8 border-t border-slate-800 text-xs text-slate-400 space-y-3 leading-relaxed">
          <p className="font-semibold text-slate-300 uppercase tracking-wider text-[11px] flex items-center gap-2">
            <Scale className="w-3.5 h-3.5 text-[#C5A880]" /> Legal Disclaimer & Notice
          </p>
          <p>
            The information presented on this website is for general informational and educational purposes only and does not constitute formal legal advice. Viewing this website or communicating with So Cal Legal Group, Inc. via contact forms, email, or telephone does not create an attorney-client relationship. Confidential, sensitive, or time-critical information should not be transmitted through this website.
          </p>
          <p>
            An attorney-client relationship is created exclusively through an express written agreement signed by both the client and So Cal Legal Group, Inc. Prior case results, verdicts, settlements, and testimonials do not guarantee, warrant, or predict similar outcomes in future matters. This site may be considered Attorney Advertising under California State Bar rules.
          </p>
        </div>

        {/* Copyright & Bottom Bar Links */}
        <div className="flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500 gap-4 pt-4 border-t border-slate-900">
          <p>© {new Date().getFullYear()} So Cal Legal Group, Inc. All Rights Reserved.</p>
          <div className="flex items-center gap-6">
            <button 
              onClick={() => setCurrentPage("disclaimer")} 
              className="hover:text-[#C5A880] transition-colors cursor-pointer"
            >
              Legal Disclaimer
            </button>
            <button 
              onClick={() => setCurrentPage("contact")} 
              className="hover:text-[#C5A880] transition-colors cursor-pointer"
            >
              Contact Us
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
