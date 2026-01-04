// Firebase configuration
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID",
  measurementId: "YOUR_MEASUREMENT_ID",
};

// Initialize Firebase
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

const auth = firebase.auth();
const db = firebase.firestore();

// Initialize the page
document.addEventListener("DOMContentLoaded", () => {
  document.body.style.opacity = "1";

  // Set up animations
  initAnimations();

  // Set up event listeners
  setupEventListeners();

  // Set up contact form
  setupContactForm();

  // Check auth state
  checkAuthState();
});

// Check authentication state
function checkAuthState() {
  auth.onAuthStateChanged(async (user) => {
    if (user) {
      // Check if user is admin
      const userDoc = await db.collection("users").doc(user.uid).get();
      const isAdmin = userDoc.exists && userDoc.data().isAdmin;

      // Update navigation based on user role
      updateNavLinks(isAdmin);
      updateMobileNavLinks(isAdmin);
    } else {
      // User not logged in
      updateNavLinks(false);
      updateMobileNavLinks(false);
    }
  });
}

// Update desktop navigation links
function updateNavLinks(isAdmin) {
  const desktopNav = document.querySelector(".desktop-nav .nav-links");
  if (!desktopNav) return;

  let navLinks = `
                <a href="landingpage.html"><i class="fas fa-home"></i> Home</a>
                <a href="blog.html"><i class="fas fa-newspaper"></i> View Blogs</a>
                <a href="features.html"><i class="fas fa-star"></i> Features</a>
                <a href="aboutus.html"><i class="fas fa-info-circle"></i> About Us</a>
                <a href="contact.html" class="active"><i class="fas fa-envelope"></i> Contact</a>
            `;

  if (isAdmin) {
    navLinks += `<a href="admin-dashboard.html"><i class="fas fa-tachometer-alt"></i> Admin Dashboard</a>`;
  }

  // Add logout link if user is logged in
  if (auth.currentUser) {
    navLinks += `<a href="#" id="desktopLogout"><i class="fas fa-sign-out-alt"></i> Logout</a>`;
  }

  desktopNav.innerHTML = navLinks;
  setupBlogLinkHandlers();

  // Add logout handler for desktop
  const desktopLogout = document.getElementById("desktopLogout");
  if (desktopLogout) {
    desktopLogout.addEventListener("click", (e) => {
      e.preventDefault();
      handleLogout();
    });
  }
}

// Update mobile navigation links
function updateMobileNavLinks(isAdmin) {
  const mobileNavLinks = document.querySelector(".mobile-nav-links");
  if (!mobileNavLinks) return;

  let links = `
                <a href="landingpage.html"><i class="fas fa-home"></i> Home</a>
                <a href="blog.html"><i class="fas fa-newspaper"></i> View Blogs</a>
                <a href="features.html"><i class="fas fa-star"></i> Features</a>
                <a href="aboutus.html"><i class="fas fa-info-circle"></i> About Us</a>
                <a href="contact.html" class="active"><i class="fas fa-envelope"></i> Contact</a>
            `;

  if (isAdmin) {
    links += `<a href="admin-dashboard.html"><i class="fas fa-tachometer-alt"></i> Admin Dashboard</a>`;
  }

  // Add logout link if user is logged in
  if (auth.currentUser) {
    links += `<a href="#" id="mobileLogout"><i class="fas fa-sign-out-alt"></i> Logout</a>`;
  }

  mobileNavLinks.innerHTML = links;
  setupBlogLinkHandlers();

  // Add logout handler for mobile
  const mobileLogout = document.getElementById("mobileLogout");
  if (mobileLogout) {
    mobileLogout.addEventListener("click", (e) => {
      e.preventDefault();
      handleLogout();
    });
  }
}

// Handle logout functionality
function handleLogout() {
  auth
    .signOut()
    .then(() => {
      // Close mobile menu if open
      const mobileNav = document.querySelector(".mobile-nav");
      const overlay = document.querySelector(".overlay");
      if (mobileNav.classList.contains("open")) {
        mobileNav.classList.remove("open");
        overlay.classList.remove("active");
        document.body.style.overflow = "";
      }

      // Redirect to landing page
      window.location.href = "landingpage.html";
    })
    .catch((error) => {
      console.error("Logout error:", error);
      alert("There was an error logging out. Please try again.");
    });
}

// Initialize animations
function initAnimations() {
  // Set up scroll animations
  const animateElements = document.querySelectorAll(".animate-on-scroll");

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
        }
      });
    },
    {
      threshold: 0.1,
    }
  );

  animateElements.forEach((element) => {
    observer.observe(element);
  });
}

// Set up contact form
function setupContactForm() {
  const contactForm = document.getElementById("contactForm");
  if (!contactForm) return;

  contactForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';

    // Get form data
    const formData = new FormData(contactForm);

    // Submit to FormSubmit
    fetch(contactForm.action, {
      method: "POST",
      body: formData,
      headers: {
        Accept: "application/json",
      },
    })
      .then((response) => {
        if (response.ok) {
          // Show success message
          const successMessage = document.getElementById("successMessage");
          successMessage.style.display = "block";
          contactForm.reset();

          // Hide success message after 5 seconds
          setTimeout(() => {
            successMessage.style.display = "none";
          }, 5000);
        } else {
          throw new Error("Form submission failed");
        }
      })
      .catch((error) => {
        console.error("Error:", error);
        alert(
          "There was an error submitting your message. Please try again later."
        );
      })
      .finally(() => {
        submitBtn.disabled = false;
        submitBtn.textContent = originalBtnText;
      });
  });
}

// Setup blog link click handlers
function setupBlogLinkHandlers() {
  const blogLinks = document.querySelectorAll('a[href="blog.html"]');
  blogLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      if (!auth.currentUser) {
        e.preventDefault();
        showLoginAlert();
      }
    });
  });
}

// Show custom login alert
function showLoginAlert() {
  // Create alert div
  const alertDiv = document.createElement("div");
  alertDiv.style.position = "fixed";
  alertDiv.style.top = "50%";
  alertDiv.style.left = "50%";
  alertDiv.style.transform = "translate(-50%, -50%)";
  alertDiv.style.backgroundColor = "white";
  alertDiv.style.padding = "2rem";
  alertDiv.style.borderRadius = "var(--border-radius)";
  alertDiv.style.boxShadow = "var(--shadow-lg)";
  alertDiv.style.zIndex = "10000";
  alertDiv.style.maxWidth = "400px";
  alertDiv.style.width = "90%";
  alertDiv.style.textAlign = "center";

  alertDiv.innerHTML = `
                <h3 style="margin-bottom: 1rem; color: var(--primary)">Login Required</h3>
                <p style="margin-bottom: 1.5rem;">You need to login to access the blog section.</p>
                <div style="display: flex; gap: 1rem; justify-content: center;">
                     <a href="landingpage.html"><button id="alertLoginBtn" class="btn btn-primary">Login</button></a>
                    <a href="contact.html"><button id="alertCancelBtn" class="btn btn-outline">Cancel</button></a>
                </div>
            `;

  document.body.appendChild(alertDiv);
  document.body.style.overflow = "hidden";

  // Add overlay
  const overlay = document.createElement("div");
  overlay.style.position = "fixed";
  overlay.style.top = "0";
  overlay.style.left = "0";
  overlay.style.width = "100%";
  overlay.style.height = "100%";
  overlay.style.backgroundColor = "rgba(0,0,0,0.5)";
  overlay.style.zIndex = "9999";
  overlay.id = "alertOverlay";
  document.body.appendChild(overlay);

  // Button handlers
  document.getElementById("alertLoginBtn").addEventListener("click", () => {
    window.location.href = "landingpage.html";
  });

  document.getElementById("alertCancelBtn").addEventListener("click", () => {
    document.body.removeChild(alertDiv);
    document.body.removeChild(overlay);
    document.body.style.overflow = "";
  });
}

// Set up event listeners
function setupEventListeners() {
  const mobileMenuBtn = document.querySelector(".mobile-menu-btn");
  const mobileNav = document.querySelector(".mobile-nav");
  const closeBtn = document.querySelector(".close-btn");
  const overlay = document.querySelector(".overlay");

  // Mobile menu toggle
  mobileMenuBtn?.addEventListener("click", () => {
    mobileNav.classList.add("open");
    overlay.classList.add("active");
    document.body.style.overflow = "hidden";
  });

  // Close button
  closeBtn?.addEventListener("click", () => {
    mobileNav.classList.remove("open");
    overlay.classList.remove("active");
    document.body.style.overflow = "";
  });

  // Overlay click
  overlay?.addEventListener("click", () => {
    mobileNav.classList.remove("open");
    overlay.classList.remove("active");
    document.body.style.overflow = "";
  });

  // Header scroll effect
  window.addEventListener("scroll", handleHeaderScroll);
}

// Handle header scroll effect
function handleHeaderScroll() {
  const header = document.getElementById("header");
  if (window.scrollY > 50) {
    header.classList.add("scrolled");
  } else {
    header.classList.remove("scrolled");
  }
}
