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

      // Update auth buttons visibility
      updateAuthButtons(user, isAdmin);
    } else {
      // User not logged in
      updateNavLinks(false);
      updateMobileNavLinks(false);
      updateAuthButtons(null, false);
    }
  });
}

// Update desktop navigation links
function updateNavLinks(isAdmin) {
  const desktopNav = document.querySelector(".desktop-nav");
  if (!desktopNav) return;

  // Get the nav-links container
  const navLinks = desktopNav.querySelector(".nav-links");
  if (!navLinks) return;

  let navLinksHTML = `
    <a href="landingpage.html"><i class="fas fa-home"></i> Home</a>
    <a href="blog.html" class="blog-link"><i class="fas fa-newspaper"></i> View Blogs</a>
    <a href="features.html" class="active"><i class="fas fa-star"></i> Features</a>
    <a href="aboutus.html"><i class="fas fa-info-circle"></i> About Us</a>
    <a href="contact.html"><i class="fas fa-envelope"></i> Contact</a>
  `;

  if (isAdmin) {
    navLinksHTML += `<a href="admin-dashboard.html"><i class="fas fa-tachometer-alt"></i> Admin Dashboard</a>`;
  }

  navLinks.innerHTML = navLinksHTML;
  setupBlogLinkHandlers();
}

// Update auth buttons based on login state
function updateAuthButtons(user, isAdmin) {
  const authButtons = document.querySelector(".auth-buttons");
  const userProfile = document.querySelector(".user-profile");
  const adminDashboardBtn = document.getElementById("admin-dashboard-btn");

  if (authButtons && userProfile) {
    if (user) {
      // User is logged in
      authButtons.style.display = "none";
      userProfile.style.display = "flex";

      // Update user avatar with first letter of email
      const userAvatar = userProfile.querySelector(".user-avatar");
      if (userAvatar && user.email) {
        userAvatar.textContent = user.email.charAt(0).toUpperCase();
      }

      // Show/hide admin dashboard button
      if (adminDashboardBtn) {
        adminDashboardBtn.style.display = isAdmin ? "block" : "none";
      }
    } else {
      // User is not logged in
      authButtons.style.display = "flex";
      userProfile.style.display = "none";
    }
  }
}

// Update mobile navigation links
function updateMobileNavLinks(isAdmin) {
  const mobileNavLinks = document.querySelector(".mobile-nav-links");
  const mobileAuthButtons = document.querySelector(".mobile-auth-buttons");
  const mobileUserProfile = document.querySelector(".mobile-user-profile");
  const adminDashboardBtnMobile = document.getElementById("admin-dashboard-btn-mobile");

  if (!mobileNavLinks || !mobileAuthButtons || !mobileUserProfile) return;

  let linksHTML = `
    <a href="landingpage.html"><i class="fas fa-home"></i> Home</a>
    <a href="blog.html" class="blog-link"><i class="fas fa-newspaper"></i> Blogs</a>
    <a href="features.html" class="active"><i class="fas fa-star"></i> Features</a>
    <a href="aboutus.html"><i class="fas fa-info-circle"></i> About Us</a>
    <a href="contact.html"><i class="fas fa-envelope"></i> Contact</a>
  `;

  if (isAdmin) {
    linksHTML += `<a href="admin-dashboard.html"><i class="fas fa-tachometer-alt"></i> Admin Dashboard</a>`;
  }

  mobileNavLinks.innerHTML = linksHTML;

  // Update mobile auth section based on login state
  const user = auth.currentUser;
  if (user) {
    mobileAuthButtons.style.display = "none";
    mobileUserProfile.style.display = "block";

    // Update user avatar and name
    const userAvatar = mobileUserProfile.querySelector(".user-avatar");
    const userName = mobileUserProfile.querySelector(".user-name");

    if (userAvatar && user.email) {
      userAvatar.textContent = user.email.charAt(0).toUpperCase();
    }

    if (userName && user.email) {
      userName.textContent = user.email;
    }

    // Show/hide admin dashboard button
    if (adminDashboardBtnMobile) {
      adminDashboardBtnMobile.style.display = isAdmin ? "block" : "none";
    }
  } else {
    mobileAuthButtons.style.display = "flex";
    mobileUserProfile.style.display = "none";
  }

  setupBlogLinkHandlers();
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

      // Update UI to reflect logged out state
      updateNavLinks(false);
      updateMobileNavLinks(false);
      updateAuthButtons(null, false);
    })
    .catch((error) => {
      console.error("Logout error:", error);
      showCustomAlert("There was an error logging out. Please try again.");
    });
}

// Show custom alert
function showCustomAlert(message) {
  // Create alert div
  const alertDiv = document.createElement("div");
  alertDiv.className = "custom-alert";
  alertDiv.innerHTML = `
    <h3>Notification</h3>
    <p>${message}</p>
    <div class="custom-alert-buttons">
      <button id="alertOkBtn" class="btn btn-primary">OK</button>
    </div>
  `;

  document.body.appendChild(alertDiv);

  // Add overlay
  const overlay = document.createElement("div");
  overlay.className = "alert-overlay";
  document.body.appendChild(overlay);

  document.body.style.overflow = "hidden";

  // Button handler
  document.getElementById("alertOkBtn").addEventListener("click", () => {
    document.body.removeChild(alertDiv);
    document.body.removeChild(overlay);
    document.body.style.overflow = "";
  });

  // Also close the alert if user clicks on the overlay
  overlay.addEventListener("click", () => {
    document.body.removeChild(alertDiv);
    document.body.removeChild(overlay);
    document.body.style.overflow = "";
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

  // Setup login/signup buttons
  setupAuthButtons();

  // Setup logout functionality
  setupLogoutHandlers();
}

// Setup auth buttons
function setupAuthButtons() {
  // Desktop login button
  const loginBtn = document.querySelector(".login-btn");
  if (loginBtn) {
    loginBtn.addEventListener("click", () => {
      window.location.href = "landingpage.html";
    });
  }

  // Desktop signup button
  const signupBtn = document.querySelector(".signup-btn");
  if (signupBtn) {
    signupBtn.addEventListener("click", () => {
      window.location.href = "landingpage.html";
    });
  }

  // Mobile login button
  const mobileLoginBtn = document.querySelector(".mobile-auth-buttons .login-btn");
  if (mobileLoginBtn) {
    mobileLoginBtn.addEventListener("click", () => {
      window.location.href = "landingpage.html";
    });
  }

  // Mobile signup button
  const mobileSignupBtn = document.querySelector(".mobile-auth-buttons .signup-btn");
  if (mobileSignupBtn) {
    mobileSignupBtn.addEventListener("click", () => {
      window.location.href = "landingpage.html";
    });
  }
}

// Setup logout handlers
function setupLogoutHandlers() {
  // Desktop logout
  const desktopLogout = document.querySelector(".user-profile .logout-btn");
  if (desktopLogout) {
    desktopLogout.addEventListener("click", (e) => {
      e.preventDefault();
      handleLogout();
    });
  }

  // Mobile logout
  const mobileLogout = document.querySelector(".mobile-user-profile .logout-btn");
  if (mobileLogout) {
    mobileLogout.addEventListener("click", (e) => {
      e.preventDefault();
      handleLogout();
    });
  }
}

// Setup blog link click handlers
function setupBlogLinkHandlers() {
  const blogLinks = document.querySelectorAll('a[href="blog.html"], a.blog-link');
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
      <a href="features.html"><button id="alertCancelBtn" class="btn btn-outline">Cancel</button></a>
    </div>
  `;

  document.body.appendChild(alertDiv);

  // Add overlay
  const overlay = document.createElement("div");
  overlay.className = "alert-overlay";
  document.body.appendChild(overlay);

  document.body.style.overflow = "hidden";

  // Button handlers
  document.getElementById("alertLoginBtn").addEventListener("click", () => {
    // Remove alert and overlay
    document.body.removeChild(alertDiv);
    document.body.removeChild(overlay);
    document.body.style.overflow = "";

    // Redirect to landing page
    window.location.href = "landingpage.html";
  });

  document.getElementById("alertCancelBtn").addEventListener("click", () => {
    // Remove alert and overlay
    document.body.removeChild(alertDiv);
    document.body.removeChild(overlay);
    document.body.style.overflow = "";
  });

  // Also close the alert if user clicks on the overlay
  overlay.addEventListener("click", () => {
    document.body.removeChild(alertDiv);
    document.body.removeChild(overlay);
    document.body.style.overflow = "";
  });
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