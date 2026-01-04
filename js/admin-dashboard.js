// Firebase configuration (same as landing page)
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
    // Check if user is admin
    const userDoc = await db.collection("users").doc(user.uid).get();
    const isAdmin = userDoc.exists && userDoc.data().isAdmin;

    if (isAdmin) {
      // User is admin - show admin content
      document.body.classList.add("admin-logged-in");

      // Update UI to show admin is logged in
      document.getElementById("user-profile").style.display = "flex";
      document.getElementById("user-avatar").textContent = user.displayName
        ? user.displayName.charAt(0).toUpperCase()
        : "A";

      // Hide login/signup buttons
      document.getElementById("auth-buttons").style.display = "none";
    } else {
      // User is not admin - redirect to landing page
      window.location.href = "landingpage.html";
    }
  } else {
    // No user logged in - redirect to landing page
    window.location.href = "landingpage.html";
  }
});

// Initialize Firebase
// const app = firebase.initializeApp(firebaseConfig);
// const db = firebase.firestore();
// const auth = firebase.auth();
const blogsCollection = db.collection("blogs");
const usersCollection = db.collection("users");

// DOM Elements
const mobileMenuBtn = document.querySelector(".mobile-menu-btn");
const mobileNav = document.querySelector(".mobile-nav");
const closeBtn = document.querySelector(".close-btn");
const overlay = document.querySelector(".overlay");
const blogContainer = document.getElementById("blog-container");
const blogDetail = document.getElementById("blog-detail");
const detailClose = document.querySelector(".detail-close");
const searchBar = document.getElementById("search-bar");
const blogForm = document.getElementById("blog-form");
const blogUploadForm = document.getElementById("blog-upload-form");
const cancelBlog = document.getElementById("cancel-blog");
const detailActions = document.getElementById("detail-actions");

// Auth elements
const authButtons = document.getElementById("auth-buttons");
const userProfile = document.getElementById("user-profile");
const userAvatar = document.getElementById("user-avatar");
const loginBtn = document.getElementById("login-btn");
const signupBtn = document.getElementById("signup-btn");
const authModal = document.getElementById("auth-modal");
const authForm = document.getElementById("auth-form");
const authCancelBtn = document.getElementById("auth-cancel-btn");
const authSubmitBtn = document.getElementById("auth-submit-btn");
const authToggle = document.getElementById("auth-toggle");
const toggleAuthMode = document.getElementById("toggle-auth-mode");
const authModalTitle = document.getElementById("auth-modal-title");
const nameGroup = document.getElementById("name-group");

// Mobile elements
const mobileLoginBtn = document.getElementById("mobile-login-btn");
const mobileSignupBtn = document.getElementById("mobile-signup-btn");
const mobileUserProfile = document.getElementById("mobile-user-profile");
const mobileUploadBtn = document.getElementById("mobile-upload-btn");
const mobileLogoutBtn = document.getElementById("mobile-logout-btn");
const mobileAuthButtons = document.getElementById("mobile-auth-buttons");

// Desktop navigation
document.getElementById('desktop-upload-btn').addEventListener('click', showBlogForm);
document.getElementById('desktop-logout-btn').addEventListener('click', handleLogout);
// Current state
let currentUser = null;
let currentBlogId = null;
let blogs = [];
let isLoginMode = true;

// Initialize the app
// Initialize the app
function init() {
  // Hide content initially
  document.body.style.visibility = "hidden";

  // Set up auth state listener
  auth.onAuthStateChanged((user) => {
    handleAuthStateChange(user);
    // Only show content after auth state is determined
    document.body.style.visibility = "visible";
  });

  setupEventListeners();
  loadBlogs();
}

// Set up event listeners
function setupEventListeners() {
  // Mobile menu
  mobileMenuBtn.addEventListener("click", () => {
    mobileNav.classList.add("open");
    overlay.classList.add("active");
    document.body.style.overflow = "hidden";
  });

  closeBtn.addEventListener("click", closeMobileMenu);
  overlay.addEventListener("click", closeAllModals);

  // Auth buttons
  loginBtn.addEventListener("click", showLoginModal);
  signupBtn.addEventListener("click", showSignupModal);
  mobileLoginBtn.addEventListener("click", showLoginModal);
  mobileSignupBtn.addEventListener("click", showSignupModal);

  // Auth modal
  authCancelBtn.addEventListener("click", closeAuthModal);
  authForm.addEventListener("submit", handleAuthSubmit);
  toggleAuthMode.addEventListener("click", toggleAuthModeHandler);

  // Blog buttons
  mobileUploadBtn.addEventListener("click", showBlogForm);
  cancelBlog.addEventListener("click", closeBlogForm);
  blogUploadForm.addEventListener("submit", handleBlogSubmit);

  // Blog detail
  detailClose.addEventListener("click", closeBlogDetail);

  // Search
  searchBar.addEventListener("input", handleSearch);

  // Logout
  mobileLogoutBtn.addEventListener("click", handleLogout);

  // Window scroll for header effect
  window.addEventListener("scroll", handleScroll);
}

// Auth state change handler
function handleAuthStateChange(user) {
  currentUser = user;

  if (user) {
    // User is signed in
    authButtons.style.display = "none";
    userProfile.style.display = "flex";
    mobileAuthButtons.style.display = "none";
    mobileUserProfile.style.display = "block";

    // Set user avatar
    const displayName = user.displayName || user.email.split("@")[0];
    const avatarLetter = displayName.charAt(0).toUpperCase();
    userAvatar.textContent = avatarLetter;

    // Check if user is admin
    usersCollection
      .doc(user.uid)
      .get()
      .then((doc) => {
        if (doc.exists && doc.data().isAdmin) {
          // Show admin dashboard button if needed
          document.getElementById("admin-dashboard-btn").style.display =
            "block";
        } else {
          // Redirect non-admin users
          window.location.href = "landingpage.html";
        }
      });
  } else {
    // User is signed out - redirect immediately
    window.location.href = "landingpage.html";
  }

  // Update desktop navigation visibility
  const desktopNav = document.getElementById('desktop-nav');
  if (user) {
    desktopNav.style.display = 'flex';
  } else {
    desktopNav.style.display = 'none';
  }
}
// Show login modal
function showLoginModal(e) {
  e.preventDefault();
  isLoginMode = true;
  authModalTitle.textContent = "Login";
  authSubmitBtn.textContent = "Login";
  nameGroup.style.display = "none";
  toggleAuthMode.textContent = "Don't have an account? Sign up";
  authForm.reset();
  authModal.classList.add("active");
  overlay.classList.add("active");
  document.body.style.overflow = "hidden";
  closeMobileMenu();
}

// Show signup modal
function showSignupModal(e) {
  e.preventDefault();
  isLoginMode = false;
  authModalTitle.textContent = "Sign Up";
  authSubmitBtn.textContent = "Sign Up";
  nameGroup.style.display = "block";
  toggleAuthMode.textContent = "Already have an account? Login";
  authForm.reset();
  authModal.classList.add("active");
  overlay.classList.add("active");
  document.body.style.overflow = "hidden";
  closeMobileMenu();
}

// Toggle auth mode
function toggleAuthModeHandler(e) {
  e.preventDefault();
  if (isLoginMode) {
    showSignupModal(e);
  } else {
    showLoginModal(e);
  }
}

// Handle auth form submission
function handleAuthSubmit(e) {
  e.preventDefault();

  const email = document.getElementById("auth-email").value.trim();
  const password = document.getElementById("auth-password").value.trim();
  const name = isLoginMode
    ? null
    : document.getElementById("auth-name").value.trim();

  if (!email || !password) {
    showAlert("Please fill in all fields", "error");
    return;
  }

  if (!isLoginMode && !name) {
    showAlert("Please enter your name", "error");
    return;
  }

  // Show loading state
  const originalText = authSubmitBtn.textContent;
  authSubmitBtn.innerHTML =
    '<i class="fas fa-spinner fa-spin"></i> Processing...';
  authSubmitBtn.disabled = true;

  if (isLoginMode) {
    // Login
    auth
      .signInWithEmailAndPassword(email, password)
      .then(() => {
        closeAuthModal();
        showAlert("Logged in successfully!", "success");
      })
      .catch((error) => {
        showAlert(getAuthErrorMessage(error), "error");
        authSubmitBtn.textContent = originalText;
        authSubmitBtn.disabled = false;
      });
  } else {
    // Signup
    auth
      .createUserWithEmailAndPassword(email, password)
      .then((userCredential) => {
        // Update user profile with name
        return userCredential.user
          .updateProfile({
            displayName: name,
          })
          .then(() => {
            // Create user document in Firestore
            return usersCollection.doc(userCredential.user.uid).set({
              name: name,
              email: email,
              createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            });
          });
      })
      .then(() => {
        closeAuthModal();
        showAlert("Account created successfully!", "success");
      })
      .catch((error) => {
        showAlert(getAuthErrorMessage(error), "error");
        authSubmitBtn.textContent = originalText;
        authSubmitBtn.disabled = false;
      });
  }
}

// Get friendly auth error messages
function getAuthErrorMessage(error) {
  switch (error.code) {
    case "auth/email-already-in-use":
      return "Email already in use";
    case "auth/invalid-email":
      return "Invalid email address";
    case "auth/weak-password":
      return "Password should be at least 6 characters";
    case "auth/user-not-found":
      return "User not found";
    case "auth/wrong-password":
      return "Incorrect password";
    default:
      return "Error: " + error.message;
  }
}

// Close auth modal
function closeAuthModal() {
  authModal.classList.remove("active");
  overlay.classList.remove("active");
  document.body.style.overflow = "";
  authSubmitBtn.disabled = false;
  authSubmitBtn.innerHTML = isLoginMode ? "Login" : "Sign Up";
}

// Show blog form
function showBlogForm(e) {
  if (e) e.preventDefault();
  document.getElementById("blog-form-title").textContent = "Upload New Blog";
  blogUploadForm.reset();
  blogForm.classList.add("active");
  overlay.classList.add("active");
  document.body.style.overflow = "hidden";
  closeMobileMenu();
}

// Handle blog submission
function handleBlogSubmit(e) {
  e.preventDefault();

  if (!currentUser) {
    showAlert("Please login to create a blog", "error");
    return;
  }

  const title = document.getElementById("blog-title").value.trim();
  const image = document.getElementById("blog-image").value.trim();
  const content = document.getElementById("blog-content").value.trim();

  if (!title || !image || !content) {
    showAlert("Please fill in all fields", "error");
    return;
  }

  // Validate image URL
  try {
    new URL(image);
  } catch (e) {
    showAlert("Please enter a valid image URL", "error");
    return;
  }

  // Show loading state
  const submitBtn = document.getElementById("blog-submit-btn");
  const originalText = submitBtn.textContent;
  submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Publishing...';
  submitBtn.disabled = true;

  // Create new blog
  const newBlog = {
    title: title,
    author: currentUser.displayName || currentUser.email.split("@")[0],
    authorId: currentUser.uid,
    image: image,
    content: content,
    createdAt: firebase.firestore.FieldValue.serverTimestamp(),
  };

  blogsCollection
    .add(newBlog)
    .then(() => {
      closeBlogForm();
      showAlert("Blog published successfully!", "success");
    })
    .catch((error) => {
      showAlert("Error publishing blog: " + error.message, "error");
      submitBtn.textContent = originalText;
      submitBtn.disabled = false;
    })
    .finally(() => {
      submitBtn.textContent = originalText;
      submitBtn.disabled = false;
    });
}

// Close blog form
function closeBlogForm() {
  blogForm.classList.remove("active");
  overlay.classList.remove("active");
  document.body.style.overflow = "";
}

// Load blogs from Firestore
function loadBlogs() {
  blogsCollection.orderBy("createdAt", "desc").onSnapshot(
    (querySnapshot) => {
      blogs = [];
      querySnapshot.forEach((doc) => {
        blogs.push({
          id: doc.id,
          ...doc.data(),
        });
      });
      renderBlogs(blogs);
    },
    (error) => {
      console.error("Error loading blogs: ", error);
      blogContainer.innerHTML = `
                    <div class="error-message">
                        <i class="fas fa-exclamation-triangle"></i>
                        <p>Error loading blogs. Please check your internet connection and refresh the page.</p>
                    </div>
                `;
    }
  );
}

// Render blogs
function renderBlogs(blogsToRender) {
  blogContainer.innerHTML = "";

  if (blogsToRender.length === 0) {
    blogContainer.innerHTML =
      '<p class="no-blogs">No blogs found. Check back later or try a different search.</p>';
    return;
  }

  // Sort by date (newest first)
  blogsToRender.sort((a, b) => {
    const dateA = a.createdAt?.toDate() || new Date(0);
    const dateB = b.createdAt?.toDate() || new Date(0);
    return dateB - dateA;
  });

  blogsToRender.forEach((blog) => {
    const blogEl = document.createElement("div");
    blogEl.className = "blog-card";
    blogEl.dataset.id = blog.id;

    blogEl.innerHTML = `
                <div class="blog-image">
                    <img src="${blog.image}" alt="${blog.title
      }" onerror="this.src='https://via.placeholder.com/300x200?text=Image+Not+Available'">
                </div>
                <div class="blog-content">
                    <h3>${blog.title}</h3>
                    <p class="blog-excerpt">${blog.content.substring(0, 150)}${blog.content.length > 150 ? "..." : ""
      }</p>
                    <div class="blog-meta">
                        <div class="author">
                            <div class="author-avatar">
                                <img src="https://ui-avatars.com/api/?name=${blog.author.replace(
        " ",
        "+"
      )}&background=random" alt="${blog.author}">
                            </div>
                            <span>${blog.author} • ${formatDate(
        blog.createdAt
      )}</span>
                        </div>
                    </div>
                </div>
            `;

    blogContainer.appendChild(blogEl);

    // Add event listener to open blog detail
    blogEl.addEventListener("click", () => openBlogDetail(blog.id));
  });
}

// Open blog detail
function openBlogDetail(blogId) {
  const blog = blogs.find((b) => b.id === blogId);

  if (!blog) return;

  currentBlogId = blogId;

  // Populate detail view
  document.getElementById("detail-image").innerHTML = `
            <img src="${blog.image}" alt="${blog.title}" 
                 onerror="this.src='https://via.placeholder.com/800x400?text=Image+Not+Available'">
        `;
  document.getElementById("detail-title").textContent = blog.title;
  document.getElementById("detail-date").textContent = formatDate(
    blog.createdAt
  );
  document.getElementById("detail-author").innerHTML = `
            <div class="author-avatar">
                <img src="https://ui-avatars.com/api/?name=${blog.author.replace(
    " ",
    "+"
  )}&background=random" alt="${blog.author}">
            </div>
            <span>${blog.author}</span>
        `;
  document.getElementById("detail-content").innerHTML = blog.content.replace(
    /\n/g,
    "<br>"
  );

  // Show actions if current user is the author
  detailActions.innerHTML = "";
  if (currentUser && currentUser.uid === blog.authorId) {
    detailActions.innerHTML = `
                <button class="btn btn-danger delete-btn">
                    <i class="fas fa-trash"></i> Delete
                </button>
            `;

    // Add event listener to delete button
    detailActions
      .querySelector(".delete-btn")
      .addEventListener("click", deleteCurrentBlog);
  }

  // Show detail view
  blogDetail.classList.add("active");
  document.body.style.overflow = "hidden";
}

// Delete current blog
function deleteCurrentBlog() {
  if (!currentBlogId || !currentUser) return;

  const blog = blogs.find((b) => b.id === currentBlogId);
  if (!blog || blog.authorId !== currentUser.uid) {
    showAlert("You can only delete your own blogs", "error");
    return;
  }

  if (
    confirm(
      "Are you sure you want to delete this blog? This action cannot be undone."
    )
  ) {
    const deleteBtn = detailActions.querySelector(".delete-btn");
    const originalText = deleteBtn.innerHTML;
    deleteBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Deleting...';
    deleteBtn.disabled = true;

    blogsCollection
      .doc(currentBlogId)
      .delete()
      .then(() => {
        closeBlogDetail();
        showAlert("Blog deleted successfully!", "success");
      })
      .catch((error) => {
        showAlert("Error deleting blog: " + error.message, "error");
      })
      .finally(() => {
        deleteBtn.innerHTML = originalText;
        deleteBtn.disabled = false;
      });
  }
}

// Close blog detail
function closeBlogDetail() {
  blogDetail.classList.remove("active");
  document.body.style.overflow = "";
  currentBlogId = null;
}

// Handle search
function handleSearch(e) {
  const searchTerm = e.target.value.toLowerCase();

  if (searchTerm === "") {
    renderBlogs(blogs);
    return;
  }

  const filteredBlogs = blogs.filter(
    (blog) =>
      blog.title.toLowerCase().includes(searchTerm) ||
      blog.content.toLowerCase().includes(searchTerm) ||
      blog.author.toLowerCase().includes(searchTerm)
  );

  renderBlogs(filteredBlogs);
}

// Format date
function formatDate(timestamp) {
  if (!timestamp || !timestamp.toDate) return "Recently";

  const date = timestamp.toDate();
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);

  if (diffInSeconds < 60) return "Just now";
  if (diffInSeconds < 3600)
    return `${Math.floor(diffInSeconds / 60)} minutes ago`;
  if (diffInSeconds < 86400)
    return `${Math.floor(diffInSeconds / 3600)} hours ago`;
  if (diffInSeconds < 604800)
    return `${Math.floor(diffInSeconds / 86400)} days ago`;

  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

// Show alert
function showAlert(message, type = "info") {
  const alertDiv = document.createElement("div");
  alertDiv.className = `alert alert-${type}`;

  // Set appropriate icon based on alert type
  let icon = "fa-info-circle";
  if (type === "success") icon = "fa-check-circle";
  if (type === "error") icon = "fa-exclamation-circle";
  if (type === "warning") icon = "fa-exclamation-triangle";

  alertDiv.innerHTML = `
        <i class="fas ${icon} alert-icon"></i>
        <span>${message}</span>
        <button class="close-alert">
            <i class="fas fa-times"></i>
        </button>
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

// Close mobile menu
function closeMobileMenu() {
  mobileNav.classList.remove("open");
  overlay.classList.remove("active");
  document.body.style.overflow = "";
}

// Close all modals
function closeAllModals() {
  mobileNav.classList.remove("open");
  authModal.classList.remove("active");
  blogForm.classList.remove("active");
  blogDetail.classList.remove("active");
  overlay.classList.remove("active");
  document.body.style.overflow = "";
}

// Handle logout
function handleLogout(e) {
  e.preventDefault();
  auth
    .signOut()
    .then(() => {
      showAlert("Logged out successfully", "success");
      closeMobileMenu();
    })
    .catch((error) => {
      showAlert("Error logging out: " + error.message, "error");
    });
}

// Handle scroll for header effect
function handleScroll() {
  const header = document.getElementById("header");
  if (window.scrollY > 50) {
    header.classList.add("scrolled");
  } else {
    header.classList.remove("scrolled");
  }
}

// Initialize the app
init();
