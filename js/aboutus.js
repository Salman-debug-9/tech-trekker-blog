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
            <a href="aboutus.html" class="active"><i class="fas fa-info-circle"></i> About Us</a>
            <a href="contact.html"><i class="fas fa-envelope"></i> Contact</a>
        `;

  if (isAdmin) {
    navLinks += `<a href="admin-dashboard.html"><i class="fas fa-tachometer-alt"></i>Admin Dashboard</a>`;
  }

  // Add logout link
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
            <a href="aboutus.html" class="active"><i class="fas fa-info-circle"></i> About Us</a>
            <a href="contact.html"><i class="fas fa-envelope"></i> Contact</a>
        `;

  if (isAdmin) {
    links += `<a href="admin-dashboard.html"><i class="fas fa-tachometer-alt"></i>Admin Dashboard</a>`;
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
  setupScrollAnimations();

  // Set up FAQ accordion
  setupFAQAccordion();
}

// Set up scroll animations
function setupScrollAnimations() {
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

// Set up FAQ accordion
function setupFAQAccordion() {
  const faqItems = document.querySelectorAll(".faq-item");

  faqItems.forEach((item) => {
    const question = item.querySelector(".faq-question");
    question.addEventListener("click", () => {
      // Close all other items
      faqItems.forEach((otherItem) => {
        if (otherItem !== item) {
          otherItem.classList.remove("active");
        }
      });

      // Toggle current item
      item.classList.toggle("active");
    });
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

  // Setup blog link handlers
  setupBlogLinkHandlers();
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
  alertDiv.className = "custom-alert";

  alertDiv.innerHTML = `
        <h3>Login Required</h3>
        <p>You need to login to access the blog section.</p>
        <div class="custom-alert-buttons">
            <a href="landingpage.html"><button id="alertLoginBtn" class="btn btn-primary">Login</button></a>
            <a href="aboutus.html"><button id="alertCancelBtn" class="btn btn-outline">Cancel</button></a>
        </div>
    `;

  // Create overlay
  const overlay = document.createElement("div");
  overlay.className = "alert-overlay";

  document.body.appendChild(overlay);
  document.body.appendChild(alertDiv);
  document.body.style.overflow = "hidden";

  // Function to remove the alert
  const removeAlert = () => {
    document.body.removeChild(alertDiv);
    document.body.removeChild(overlay);
    document.body.style.overflow = "";
  };

  // Login button handler
  document.getElementById("alertLoginBtn").addEventListener("click", (e) => {
    e.preventDefault();
    removeAlert();
    window.location.href = "landingpage.html";
  });

  // Cancel button handler
  document.getElementById("alertCancelBtn").addEventListener("click", (e) => {
    e.preventDefault();
    removeAlert();
  });

  // Close when clicking outside
  overlay.addEventListener("click", removeAlert);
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
