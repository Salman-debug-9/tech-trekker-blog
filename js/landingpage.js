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
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

// Check auth state when page loads
auth.onAuthStateChanged(async (user) => {
  if (user) {
    currentUser = user;

    // Check if user is admin
    const userDoc = await db.collection("users").doc(user.uid).get();
    const isAdmin = userDoc.exists && userDoc.data().isAdmin;

    if (isAdmin) {
      // Show admin dashboard button
      document.getElementById("admin-dashboard-btn").classList.add("visible");

      // Hide regular auth buttons
      document.querySelectorAll(".login-btn, .signup-btn").forEach((btn) => {
        btn.style.display = "none";
      });
    }

    updateAuthState();
  } else {
    currentUser = null;
    updateAuthState();
  }
});

// Modify your existing login function to handle admin login
document.getElementById("login-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document.getElementById("login-email").value;
  const password = document.getElementById("login-password").value;

  try {
    const userCredential = await auth.signInWithEmailAndPassword(
      email,
      password
    );
    const user = userCredential.user;

    // Check if user is admin
    const userDoc = await db.collection("users").doc(user.uid).get();
    const isAdmin = userDoc.exists && userDoc.data().isAdmin;

    if (isAdmin) {
      // Show admin dashboard button
      document.getElementById("admin-dashboard-btn").classList.add("visible");

      // Hide regular auth buttons
      document.querySelectorAll(".login-btn, .signup-btn").forEach((btn) => {
        btn.style.display = "none";
      });

      // Close login modal
      closeModal(loginModal);
    } else {
      // Regular user login flow
      document.getElementById("login-form").reset();
      closeModal(loginModal);
      updateAuthState();
    }
  } catch (error) {
    console.error("Login error:", error);
    alert(error.message);
  }
});

// Current user reference
let currentUser = null;
let unsubscribeUserActivities = null;

// DOM Elements
const mobileMenuBtn = document.querySelector(".mobile-menu-btn");
const mobileNav = document.querySelector(".mobile-nav");
const closeBtn = document.querySelector(".close-btn");
const overlay = document.querySelector(".overlay");
const loginModal = document.querySelector(".login-modal");
const signupModal = document.querySelector(".signup-modal");
const blogAccessModal = document.querySelector(".blog-access-modal");
const loginBtns = document.querySelectorAll(".login-btn");
const signupBtns = document.querySelectorAll(".signup-btn");
const logoutBtns = document.querySelectorAll(".logout-btn");
const modalCloses = document.querySelectorAll(".modal-close");
const showLoginLinks = document.querySelectorAll(".show-login");
const showSignupLinks = document.querySelectorAll(".show-signup");
const blogLinks = document.querySelectorAll(".blog-link");
const floatingRobot = document.getElementById("floating-robot");
const userProfile = document.querySelector(".user-profile");
const mobileUserProfile = document.querySelector(".mobile-user-profile");
const userAvatar = document.querySelector(".user-avatar");
const mobileUserAvatar = document.querySelector(
  ".mobile-user-profile .user-avatar"
);
const userName = document.querySelector(".mobile-user-profile .user-name");

// Initialize the page
document.addEventListener("DOMContentLoaded", () => {
  document.body.style.opacity = "1";

  // Check auth state
  auth.onAuthStateChanged((user) => {
    if (user) {
      currentUser = user;
      updateAuthState();
      recordActivity("page_visit", "Visited homepage");
      setupUserActivitiesListener();
    } else {
      currentUser = null;
      updateAuthState();
      if (unsubscribeUserActivities) {
        unsubscribeUserActivities();
      }
    }
  });
});

// Mobile Menu Toggle
mobileMenuBtn.addEventListener("click", () => {
  mobileNav.classList.add("open");
  overlay.classList.add("active");
  document.body.style.overflow = "hidden";
});

closeBtn.addEventListener("click", () => {
  mobileNav.classList.remove("open");
  overlay.classList.remove("active");
  document.body.style.overflow = "";
});

overlay.addEventListener("click", () => {
  mobileNav.classList.remove("open");
  overlay.classList.remove("active");
  closeAllModals();
  document.body.style.overflow = "";
});

// Modal Functions
function openModal(modal) {
  modal.classList.add("active");
  overlay.classList.add("active");
  document.body.style.overflow = "hidden";
}

function closeModal(modal) {
  modal.classList.remove("active");
  overlay.classList.remove("active");
  document.body.style.overflow = "";
}

function closeAllModals() {
  closeModal(loginModal);
  closeModal(signupModal);
  closeModal(blogAccessModal);
}

// Login/Signup Button Events
loginBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    openModal(loginModal);
  });
});

signupBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    openModal(signupModal);
  });
});

// Modal Close Events
modalCloses.forEach((btn) => {
  btn.addEventListener("click", () => {
    const modal = btn.closest(".modal");
    closeModal(modal);
  });
});

// Show Login/Signup Links
showLoginLinks.forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    closeAllModals();
    openModal(loginModal);
  });
});

showSignupLinks.forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    closeAllModals();
    openModal(signupModal);
  });
});

// Blog Link Events
blogLinks.forEach((link) => {
  link.addEventListener("click", (e) => {
    if (!currentUser) {
      e.preventDefault();
      openModal(blogAccessModal);
    } else {
      recordActivity("blog_access", "Accessed blog section");
    }
  });
});

// Login form submission
// Login form submission
document.getElementById("login-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document.getElementById("login-email").value;
  const password = document.getElementById("login-password").value;

  try {
    const submitBtn = document.querySelector("#login-form .form-submit");
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.innerHTML =
      '<i class="fas fa-spinner fa-spin"></i> Logging In...';

    const userCredential = await auth.signInWithEmailAndPassword(
      email,
      password
    );
    const user = userCredential.user;

    // Check if user is admin
    const userDoc = await db.collection("users").doc(user.uid).get();
    if (!userDoc.exists) {
      throw new Error("User document not found");
    }

    const isAdmin = userDoc.data().isAdmin || false;
    const userName = userDoc.data().name || user.displayName || "User";

    document.getElementById("login-form").reset();
    closeModal(loginModal);

    // Update UI based on admin status
    updateAuthState();

    // Show different welcome message for admin
    if (isAdmin) {
      showAlert(`Welcome back, Admin ${userName}!`, "success");
    } else {
      showAlert(`Welcome back, ${userName}!`, "success");
    }

    // Log admin status for debugging
    console.log("User is admin:", isAdmin);
  } catch (error) {
    console.error("Login error:", error);

    let errorMessage = "Login failed. Please try again.";
    switch (error.code) {
      case "auth/user-not-found":
        errorMessage = "No account found with this email.";
        break;
      case "auth/wrong-password":
        errorMessage = "Incorrect password. Please try again.";
        break;
      case "auth/too-many-requests":
        errorMessage = "Too many attempts. Please try again later.";
        break;
      case "auth/user-disabled":
        errorMessage = "This account has been disabled.";
        break;
    }

    showAlert(errorMessage, "error");
  } finally {
    const submitBtn = document.querySelector("#login-form .form-submit");
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = "Login";
    }
  }
});

// Signup form submission
// Signup form submission
document.getElementById("signup-form").addEventListener("submit", async (e) => {
  e.preventDefault();

  // Get form values
  const name = document.getElementById("signup-name").value.trim();
  const email = document.getElementById("signup-email").value.trim();
  const password = document.getElementById("signup-password").value.trim();

  // Validate inputs
  if (!name || !email || !password) {
    showAlert("Please fill in all fields", "error");
    return;
  }

  try {
    // Show loading state
    const submitBtn = document.querySelector("#signup-form .form-submit");
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.innerHTML =
      '<i class="fas fa-spinner fa-spin"></i> Signing Up...';

    // Create user account in Firebase Auth
    const userCredential = await auth.createUserWithEmailAndPassword(
      email,
      password
    );
    const user = userCredential.user;

    // Update user profile with display name immediately
    await user.updateProfile({
      displayName: name,
    });

    // Force refresh of auth state to get updated profile
    await user.reload();

    // Create user document in Firestore
    await db.collection("users").doc(user.uid).set({
      name: name,
      email: email,
      isAdmin: false,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      lastLogin: firebase.firestore.FieldValue.serverTimestamp(),
    });

    // Close modal and show success
    document.getElementById("signup-form").reset();
    closeModal(signupModal);

    // Update UI with new user info
    updateAuthState();

    showAlert(`Welcome to Tech Trekker, ${name}!`, "success");
  } catch (error) {
    console.error("Signup error:", error);

    let errorMessage = "An error occurred during signup. Please try again.";

    switch (error.code) {
      case "auth/email-already-in-use":
        errorMessage =
          "This email is already registered. Please login instead.";
        break;
      case "auth/weak-password":
        errorMessage = "Password should be at least 6 characters.";
        break;
      case "auth/invalid-email":
        errorMessage = "Please enter a valid email address.";
        break;
    }

    showAlert(errorMessage, "error");

    // Clean up if user was created but Firestore failed
    if (auth.currentUser) {
      try {
        await auth.currentUser.delete();
      } catch (deleteError) {
        console.error("Error cleaning up failed signup:", deleteError);
      }
    }
  } finally {
    const submitBtn = document.querySelector("#signup-form .form-submit");
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = "Sign Up";
    }
  }
});
// Helper function to check email availability
async function checkEmailAvailability(email) {
  try {
    const methods = await auth.fetchSignInMethodsForEmail(email);
    return methods.length === 0;
  } catch (error) {
    console.error("Error checking email:", error);
    return false;
  }
}
// Add real-time email validation
document
  .getElementById("signup-email")
  .addEventListener("blur", async function () {
    const email = this.value.trim();
    if (!email) return;

    try {
      const isAvailable = await checkEmailAvailability(email);
      if (!isAvailable) {
        showAlert("This email is already registered", "error");
      }
    } catch (error) {
      console.error("Error checking email:", error);
    }
  });

// Logout functionality
document.addEventListener("click", async (e) => {
  if (e.target.classList.contains("logout-btn")) {
    e.preventDefault();

    try {
      // Record logout activity before signing out
      if (currentUser) {
        await recordActivity("logout", "User logged out");
      }

      // Sign out from Firebase
      await auth.signOut();
      currentUser = null;

      if (unsubscribeUserActivities) {
        unsubscribeUserActivities();
      }

      updateAuthState();
      alert("You have been logged out successfully.");

      // Close mobile menu if open
      if (mobileNav.classList.contains("open")) {
        mobileNav.classList.remove("open");
        overlay.classList.remove("active");
        document.body.style.overflow = "";
      }
    } catch (error) {
      console.error("Logout error:", error);
      alert(error.message);
    }
  }
});

// Update Authentication State
// Modified updateAuthState function
async function updateAuthState() {
  if (currentUser) {
    try {
      // Get user document from Firestore
      const userDoc = await db.collection("users").doc(currentUser.uid).get();

      if (!userDoc.exists) {
        console.log("No user document found");
        return;
      }

      const userData = userDoc.data();
      const isAdmin = userData?.isAdmin || false;
      const userName = userData?.name || currentUser.displayName || "User";

      // Update desktop view
      document.querySelectorAll(".login-btn, .signup-btn").forEach((btn) => {
        btn.style.display = "none";
      });

      userProfile.style.display = "flex";
      userAvatar.textContent = userName.charAt(0).toUpperCase();

      // Update admin dashboard buttons
      const adminBtn = document.getElementById("admin-dashboard-btn");
      const adminBtnMobile = document.getElementById(
        "admin-dashboard-btn-mobile"
      );

      if (isAdmin) {
        if (adminBtn) adminBtn.style.display = "block";
        if (adminBtnMobile) adminBtnMobile.style.display = "block";
      } else {
        if (adminBtn) adminBtn.style.display = "none";
        if (adminBtnMobile) adminBtnMobile.style.display = "none";
      }

      // Update mobile view
      const mobileUserName = document.querySelector(
        ".mobile-user-profile .user-name"
      );
      if (mobileUserName) {
        mobileUserName.textContent = userName;
      }

      document.querySelector(".mobile-auth-buttons").style.display = "none";
      mobileUserProfile.style.display = "flex";
      mobileUserAvatar.textContent = userName.charAt(0).toUpperCase();
    } catch (error) {
      console.error("Error updating auth state:", error);
      showAlert("Error loading user data", "error");
    }
  } else {
    // User is logged out - reset UI
    const adminBtn = document.getElementById("admin-dashboard-btn");
    const adminBtnMobile = document.getElementById(
      "admin-dashboard-btn-mobile"
    );

    if (adminBtn) adminBtn.style.display = "none";
    if (adminBtnMobile) adminBtnMobile.style.display = "none";

    document.querySelectorAll(".login-btn, .signup-btn").forEach((btn) => {
      btn.style.display = "block";
    });

    userProfile.style.display = "none";
    document.querySelector(".mobile-auth-buttons").style.display = "flex";
    mobileUserProfile.style.display = "none";
  }
}

// Enhanced recordActivity function
async function recordActivity(action, description) {
  if (!currentUser) return;

  try {
    const deviceInfo = getDeviceInfo();
    const batch = db.batch();

    // Create activity document
    const activityRef = db.collection("userActivities").doc();
    batch.set(activityRef, {
      userId: currentUser.uid,
      action,
      description,
      timestamp: firebase.firestore.FieldValue.serverTimestamp(),
      deviceInfo: deviceInfo,
      page: window.location.href,
      userAgent: navigator.userAgent,
    });

    // Update user's last activity time
    const userRef = db.collection("users").doc(currentUser.uid);
    batch.update(userRef, {
      lastActivity: firebase.firestore.FieldValue.serverTimestamp(),
    });

    await batch.commit();
    console.log("Activity recorded successfully");
  } catch (error) {
    console.error("Error recording activity:", error);
    // You might want to implement a retry mechanism here
    // or store activities locally when offline
  }
}

// Set up real-time listener for user activities
function setupUserActivitiesListener() {
  if (!currentUser) return;

  unsubscribeUserActivities = db
    .collection("userActivities")
    .where("userId", "==", currentUser.uid)
    .orderBy("timestamp", "desc")
    .limit(10)
    .onSnapshot(
      (snapshot) => {
        snapshot.docChanges().forEach((change) => {
          if (change.type === "added") {
            const activity = change.doc.data();
            console.log(
              "New activity from device:",
              activity.deviceInfo.deviceId,
              "Action:",
              activity.action
            );
            // Here you could update the UI to show real-time activities
          }
        });
      },
      (error) => {
        console.error("Error listening to activities:", error);
      }
    );
}

// Get device information
function getDeviceInfo() {
  return {
    deviceId: generateDeviceId(),
    platform: navigator.platform,
    userAgent: navigator.userAgent,
    screenWidth: window.screen.width,
    screenHeight: window.screen.height,
    language: navigator.language,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  };
}

// Generate a semi-persistent device ID
function generateDeviceId() {
  let deviceId = localStorage.getItem("deviceId");
  if (!deviceId) {
    deviceId = "device-" + Math.random().toString(36).substr(2, 9);
    localStorage.setItem("deviceId", deviceId);
  }
  return deviceId;
}

// Header scroll effect
window.addEventListener("scroll", function () {
  const header = document.getElementById("header");
  if (window.scrollY > 50) {
    header.classList.add("scrolled");
  } else {
    header.classList.remove("scrolled");
  }
});

// Animate elements when they come into view
const animateOnScroll = function () {
  const elements = document.querySelectorAll(
    ".blog-card, .section-title, .founder-content"
  );

  elements.forEach((element) => {
    const elementPosition = element.getBoundingClientRect().top;
    const windowHeight = window.innerHeight;

    if (elementPosition < windowHeight - 100) {
      element.style.animationPlayState = "running";
    }
  });
};

window.addEventListener("scroll", animateOnScroll);
window.addEventListener("load", animateOnScroll);

// Add floating animation to robot
floatingRobot.style.animation = "float 3s ease-in-out infinite";
function showAlert(message, type) {
  const alertDiv = document.createElement("div");
  alertDiv.className = `alert alert-${type}`;
  alertDiv.innerHTML = `
        <span>${message}</span>
        <button class="close-alert">&times;</button>
    `;

  document.body.appendChild(alertDiv);

  // Auto remove after 5 seconds
  setTimeout(() => {
    alertDiv.classList.add("fade-out");
    setTimeout(() => alertDiv.remove(), 300);
  }, 5000);

  // Manual close
  alertDiv.querySelector(".close-alert").addEventListener("click", () => {
    alertDiv.classList.add("fade-out");
    setTimeout(() => alertDiv.remove(), 300);
  });
}
