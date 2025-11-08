const navToggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".nav");
const backToTop = document.querySelector(".back-to-top");
const revealElements = document.querySelectorAll(".reveal");

function updateNavState() {
  if (!navToggle || !nav) return;
  
  // Başlangıç durumunu ayarla
  navToggle.setAttribute("aria-expanded", "false");
  
  navToggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    navToggle.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", isOpen.toString());
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      navToggle.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Menüyü Aç/Kapat");
    });
  });
}

function handleBackToTop() {
  if (!backToTop) return;
  
  const toggleVisibility = () => {
    if (window.scrollY > 400) {
      backToTop.classList.add("visible");
    } else {
      backToTop.classList.remove("visible");
    }
  };

  toggleVisibility();
  window.addEventListener("scroll", toggleVisibility);
  
  // Back to top click handler
  backToTop.addEventListener("click", (e) => {
    e.preventDefault();
    const target = backToTop.getAttribute("href");
    if (target === "#hero" || target === "index.html") {
      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });
    } else if (target.startsWith("#")) {
      const element = document.querySelector(target);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    }
  });
}

function setupRevealAnimations() {
  if (!("IntersectionObserver" in window)) {
    revealElements.forEach((el) => el.classList.add("in-view"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.22,
      rootMargin: "0px 0px -64px 0px"
    }
  );

  revealElements.forEach((el) => observer.observe(el));
}

function initParticles() {
  const particles = document.querySelector(".hero-particles");
  if (!particles) return;

  const count = 36;
  const fragment = document.createDocumentFragment();

  for (let i = 0; i < count; i += 1) {
    const particle = document.createElement("span");
    const size = Math.random() * 4 + 2;
    particle.className = "particle";
    particle.style.width = `${size}px`;
    particle.style.height = `${size}px`;
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.top = `${Math.random() * 100}%`;
    particle.style.animationDelay = `${Math.random() * 10}s`;
    particle.style.animationDuration = `${Math.random() * 10 + 10}s`;
    fragment.appendChild(particle);
  }

  particles.appendChild(fragment);
}

// Form Validasyonu ve İşleme
function setupContactForm() {
  const form = document.querySelector("#contactForm");
  if (!form) return;

  const submitBtn = form.querySelector("#submitBtn");
  const btnText = submitBtn.querySelector(".btn-text");
  const btnLoader = submitBtn.querySelector(".btn-loader");
  const successMessage = form.querySelector(".form-message--success");
  const errorMessage = form.querySelector(".form-message--error");
  const errorText = errorMessage.querySelector(".form-message-text");

  // Validasyon kuralları
  const validators = {
    name: (value) => {
      if (!value.trim()) return "Ad Soyad gereklidir";
      if (value.trim().length < 2) return "Ad Soyad en az 2 karakter olmalıdır";
      if (value.trim().length > 100) return "Ad Soyad en fazla 100 karakter olabilir";
      if (!/^[a-zA-ZğüşıöçĞÜŞİÖÇ\s]+$/.test(value.trim())) return "Ad Soyad sadece harf içermelidir";
      return null;
    },
    email: (value) => {
      if (!value.trim()) return "E-posta gereklidir";
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value.trim())) return "Geçerli bir e-posta adresi giriniz";
      return null;
    },
    package: (value) => {
      // Paket seçimi opsiyonel
      return null;
    },
    message: (value) => {
      // Mesaj opsiyonel ama eğer girilmişse kontrol et
      if (value.trim() && value.trim().length < 10) {
        return "Mesaj en az 10 karakter olmalıdır";
      }
      if (value.trim().length > 1000) {
        return "Mesaj en fazla 1000 karakter olabilir";
      }
      return null;
    }
  };

  // Hata mesajı göster
  function showFieldError(fieldName, message) {
    const field = form.querySelector(`[name="${fieldName}"]`);
    const errorElement = form.querySelector(`#${fieldName}-error`);
    
    if (field && errorElement) {
      field.setAttribute("aria-invalid", "true");
      errorElement.textContent = message;
      field.style.borderColor = "rgba(255, 111, 190, 0.5)";
    }
  }

  // Hata mesajını temizle
  function clearFieldError(fieldName) {
    const field = form.querySelector(`[name="${fieldName}"]`);
    const errorElement = form.querySelector(`#${fieldName}-error`);
    
    if (field && errorElement) {
      field.removeAttribute("aria-invalid");
      errorElement.textContent = "";
      field.style.borderColor = "";
    }
  }

  // Tüm hataları temizle
  function clearAllErrors() {
    Object.keys(validators).forEach((fieldName) => {
      clearFieldError(fieldName);
    });
    successMessage.style.display = "none";
    errorMessage.style.display = "none";
  }

  // Form validasyonu
  function validateForm() {
    let isValid = true;
    const formData = new FormData(form);

    Object.keys(validators).forEach((fieldName) => {
      const value = formData.get(fieldName) || "";
      const error = validators[fieldName](value);
      
      if (error) {
        showFieldError(fieldName, error);
        isValid = false;
      } else {
        clearFieldError(fieldName);
      }
    });

    return isValid;
  }

  // Loading state göster
  function setLoading(isLoading) {
    if (isLoading) {
      submitBtn.disabled = true;
      btnText.style.display = "none";
      btnLoader.style.display = "flex";
    } else {
      submitBtn.disabled = false;
      btnText.style.display = "flex";
      btnLoader.style.display = "none";
    }
  }

  // Başarı mesajı göster
  function showSuccess() {
    clearAllErrors();
    successMessage.style.display = "flex";
    errorMessage.style.display = "none";
    form.scrollIntoView({ behavior: "smooth", block: "nearest" });
    
    // 5 saniye sonra mesajı gizle
    setTimeout(() => {
      successMessage.style.display = "none";
    }, 5000);
  }

  // Hata mesajı göster
  function showError(message = "Bir hata oluştu. Lütfen tekrar deneyin veya doğrudan e-posta gönderin.") {
    clearAllErrors();
    errorText.textContent = message;
    errorMessage.style.display = "flex";
    successMessage.style.display = "none";
    form.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  // Form gönderimi
  async function handleSubmit(event) {
    event.preventDefault();
    
    // Mesajları gizle
    successMessage.style.display = "none";
    errorMessage.style.display = "none";

    // Validasyon
    if (!validateForm()) {
      showError("Lütfen formdaki hataları düzeltin.");
      return;
    }

    setLoading(true);

    const formData = new FormData(form);
    const data = {
      name: formData.get("name").trim(),
      email: formData.get("email").trim(),
      package: formData.get("package"),
      message: formData.get("message").trim()
    };

    try {
      // Burada gerçek bir API endpoint'i kullanılacak
      // Şimdilik simüle edilmiş bir gönderim
      await new Promise((resolve) => setTimeout(resolve, 1500));
      
      // Başarılı gönderim simülasyonu
      // Gerçek uygulamada burada API çağrısı yapılacak:
      // const response = await fetch('/api/contact', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(data)
      // });
      // if (!response.ok) throw new Error('Gönderim başarısız');

      console.log("Form verileri:", data);
      
      showSuccess();
      form.reset();
      clearAllErrors();
      
    } catch (error) {
      console.error("Form gönderim hatası:", error);
      showError("Gönderim sırasında bir hata oluştu. Lütfen tekrar deneyin veya leonidasweb.com@gmail.com adresine doğrudan e-posta gönderin.");
    } finally {
      setLoading(false);
    }
  }

  // Real-time validasyon (blur event)
  form.querySelectorAll("input, textarea, select").forEach((field) => {
    field.addEventListener("blur", () => {
      const fieldName = field.getAttribute("name");
      if (fieldName && validators[fieldName]) {
        const value = field.value || "";
        const error = validators[fieldName](value);
        if (error) {
          showFieldError(fieldName, error);
        } else {
          clearFieldError(fieldName);
        }
      }
    });

    // Input sırasında hataları temizle
    field.addEventListener("input", () => {
      const fieldName = field.getAttribute("name");
      if (fieldName) {
        clearFieldError(fieldName);
      }
    });
  });

  form.addEventListener("submit", handleSubmit);
}

document.addEventListener("DOMContentLoaded", init);

// Cookie Consent Management
function setupCookieConsent() {
  const cookieConsent = document.querySelector(".cookie-consent");
  const cookieSettingsModal = document.querySelector(".cookie-settings-modal");
  if (!cookieConsent) return;

  // Check if user has already made a choice
  const consent = localStorage.getItem("cookieConsent");
  if (consent) {
    try {
      const consentData = JSON.parse(consent);
      applyCookieSettings(consentData);
      return; // Don't show banner if consent already given
    } catch (e) {
      console.warn("Cookie consent verisi okunamadı, banner gösterilecek:", e);
    }
  }

  // Show banner after a short delay
  setTimeout(() => {
    cookieConsent.classList.add("show");
  }, 1000);

  // Accept all button
  const acceptBtn = cookieConsent.querySelector(".cookie-consent-btn-accept");
  if (acceptBtn) {
    acceptBtn.addEventListener("click", () => {
      const settings = {
        necessary: true,
        analytics: true,
        marketing: false,
        timestamp: Date.now()
      };
      saveCookieConsent(settings);
      cookieConsent.classList.remove("show");
    });
  }

  // Reject all button
  const rejectBtn = cookieConsent.querySelector(".cookie-consent-btn-reject");
  if (rejectBtn) {
    rejectBtn.addEventListener("click", () => {
      const settings = {
        necessary: true,
        analytics: false,
        marketing: false,
        timestamp: Date.now()
      };
      saveCookieConsent(settings);
      cookieConsent.classList.remove("show");
    });
  }

  // Settings button
  const settingsBtn = cookieConsent.querySelector(".cookie-consent-btn-settings");
  if (settingsBtn) {
    settingsBtn.addEventListener("click", () => {
      cookieSettingsModal.classList.add("show");
    });
  }

  // Settings modal close
  const closeBtn = cookieSettingsModal?.querySelector(".cookie-settings-close");
  if (closeBtn) {
    closeBtn.addEventListener("click", () => {
      cookieSettingsModal.classList.remove("show");
    });
  }

  // Settings modal backdrop click
  cookieSettingsModal?.addEventListener("click", (e) => {
    if (e.target === cookieSettingsModal) {
      cookieSettingsModal.classList.remove("show");
    }
  });

  // Cookie toggles
  const toggles = cookieSettingsModal?.querySelectorAll(".cookie-toggle");
  toggles?.forEach((toggle) => {
    toggle.addEventListener("click", () => {
      toggle.classList.toggle("active");
    });
  });

  // Save settings button
  const saveSettingsBtn = cookieSettingsModal?.querySelector(".cookie-settings-save");
  if (saveSettingsBtn) {
    saveSettingsBtn.addEventListener("click", () => {
      const settings = {
        necessary: true, // Always true
        analytics: cookieSettingsModal.querySelector("#cookie-analytics")?.closest(".cookie-toggle")?.classList.contains("active") || false,
        marketing: cookieSettingsModal.querySelector("#cookie-marketing")?.closest(".cookie-toggle")?.classList.contains("active") || false,
        timestamp: Date.now()
      };
      saveCookieConsent(settings);
      cookieConsent.classList.remove("show");
      cookieSettingsModal.classList.remove("show");
    });
  }

  // Cancel button
  const cancelBtn = cookieSettingsModal?.querySelector(".cookie-settings-cancel");
  if (cancelBtn) {
    cancelBtn.addEventListener("click", () => {
      cookieSettingsModal.classList.remove("show");
    });
  }
}

function saveCookieConsent(settings) {
  localStorage.setItem("cookieConsent", JSON.stringify(settings));
  applyCookieSettings(settings);
  
  // Set cookie for server-side if needed
  const expiryDate = new Date();
  expiryDate.setFullYear(expiryDate.getFullYear() + 1);
  const encodedSettings = encodeURIComponent(JSON.stringify(settings));
  document.cookie = `cookieConsent=${encodedSettings}; expires=${expiryDate.toUTCString()}; path=/; SameSite=Lax`;
}

function applyCookieSettings(settings) {
  // Apply analytics if enabled
  if (settings.analytics) {
    // Initialize Google Analytics if needed
    // gtag('consent', 'update', { 'analytics_storage': 'granted' });
  } else {
    // Disable analytics
    // gtag('consent', 'update', { 'analytics_storage': 'denied' });
  }

  // Apply marketing if enabled
  if (settings.marketing) {
    // Initialize marketing scripts if needed
  } else {
    // Disable marketing scripts
  }
}

function init() {
  updateNavState();
  handleBackToTop();
  setupRevealAnimations();
  initParticles();
  setupContactForm();
  setupCookieConsent();
}

