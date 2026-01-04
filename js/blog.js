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
const blogsCollection = db.collection("blogs");
const usersCollection = db.collection("users");
const bookmarksCollection = db.collection("bookmarks");
const commentsCollection = db.collection("comments");

// DOM Elements
const mobileMenuBtn = document.querySelector(".mobile-menu-btn");
const mobileNav = document.querySelector(".mobile-nav");
const closeBtn = document.querySelector(".close-btn");
const overlay = document.querySelector(".overlay");
const blogContainer = document.getElementById("blog-container");
const bookmarksContainer = document.getElementById("bookmarks-container");
const noBookmarksMsg = document.getElementById("no-bookmarks");
const blogDetail = document.getElementById("blog-detail");
const detailClose = document.querySelector(".detail-close");
const detailActions = document.getElementById("detail-actions");
const searchBar = document.getElementById("search-bar");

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
const mobileLogoutBtn = document.getElementById("mobile-logout-btn");
const mobileAuthButtons = document.getElementById("mobile-auth-buttons");
const mobileViewBlogsBtn = document.getElementById("mobile-view-blogs-btn");
const mobileViewBookmarksBtn = document.getElementById(
  "mobile-view-bookmarks-btn"
);
const mobileAdminDashboardBtn = document.getElementById(
  "mobile-admin-dashboard-btn"
);

// Tab elements
const tabs = document.querySelectorAll(".tab");
const tabContents = document.querySelectorAll(".tab-content");

// Current state
let currentUser = null;
let currentBlogId = null;
let blogs = [];
let bookmarkedBlogs = [];
let isLoginMode = true;
let bookmarksListener = null;

// Initialize the app
function init() {
  // Hide the body initially to prevent flash of unauthorized content
  document.body.style.visibility = "hidden";

  setupEventListeners();
  auth.onAuthStateChanged(handleAuthStateChange);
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

  // Blog detail
  detailClose.addEventListener("click", closeBlogDetail);

  // Search
  searchBar.addEventListener("input", handleSearch);

  // Logout
  mobileLogoutBtn.addEventListener("click", handleLogout);

  // Window scroll for header effect
  window.addEventListener("scroll", handleScroll);

  // Tabs
  tabs.forEach((tab) => {
    tab.addEventListener("click", switchTab);
  });

  // Mobile view buttons
  mobileViewBlogsBtn.addEventListener("click", () => {
    switchTab({ target: document.querySelector('.tab[data-tab="all-blogs"]') });
    closeMobileMenu();
  });

  mobileViewBookmarksBtn.addEventListener("click", () => {
    switchTab({ target: document.querySelector('.tab[data-tab="bookmarks"]') });
    closeMobileMenu();
  });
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
    const displayName = user.displayName || (user.email ? user.email.split("@")[0] : "U");
    const avatarLetter = displayName.charAt(0).toUpperCase();
    userAvatar.innerHTML = `<span>${avatarLetter}</span>`;

    // Check if user is admin
    usersCollection
      .doc(user.uid)
      .get()
      .then((doc) => {
        const isAdmin = doc.exists && doc.data().isAdmin;
        if (isAdmin) {
          mobileAdminDashboardBtn.style.display = "flex";
        }

        // Update desktop navigation
        updateDesktopNav(isAdmin);
      })
      .catch((error) => {
        console.error("Error checking admin status:", error);
        updateDesktopNav(false);
      });

    // Load bookmarks
    loadBookmarks();

    // Now show the content
    document.body.style.visibility = "visible";
  } else {
    // User is signed out
    updateDesktopNav(false);
    window.location.href = "landingpage.html";
  }
}
// Update desktop navigation based on user role
function updateDesktopNav(isAdmin) {
  const desktopNavLinks = document.querySelector('.desktop-nav .nav-links');
  const desktopAdminBtn = document.getElementById('desktop-admin-dashboard-btn');
  const desktopLogoutBtn = document.getElementById('desktop-logout-btn');
  const authButtons = document.getElementById('auth-buttons');
  const userProfile = document.getElementById('user-profile');

  if (isAdmin) {
    desktopAdminBtn.style.display = 'block';
  } else {
    desktopAdminBtn.style.display = 'none';
  }

  if (currentUser) {
    desktopLogoutBtn.style.display = 'block';
    authButtons.style.display = 'none';
    userProfile.style.display = 'flex';
  } else {
    desktopLogoutBtn.style.display = 'none';
    authButtons.style.display = 'flex';
    userProfile.style.display = 'none';
  }
}
// Load bookmarks for current user
function loadBookmarks() {
  if (!currentUser) return;

  // Clear previous bookmarks
  bookmarkedBlogs = [];

  // Remove previous listener if exists
  if (bookmarksListener) {
    bookmarksListener();
  }

  // Set up real-time listener for bookmarks
  bookmarksListener = bookmarksCollection
    .where("userId", "==", currentUser.uid)
    .onSnapshot(
      (snapshot) => {
        const bookmarkIds = snapshot.docs.map((doc) => doc.data().blogId);

        // Filter blogs to get only bookmarked ones
        bookmarkedBlogs = blogs.filter((blog) => bookmarkIds.includes(blog.id));

        // Render bookmarks
        renderBookmarks();

        // Show/hide no bookmarks message
        noBookmarksMsg.style.display =
          bookmarkedBlogs.length === 0 ? "block" : "none";

        // Update bookmark buttons in all blogs view
        updateBookmarkButtons();
      },
      (error) => {
        console.error("Error loading bookmarks: ", error);
        showAlert("Error loading bookmarks", "error");
      }
    );
}

// Update bookmark buttons in the all blogs view
function updateBookmarkButtons() {
  document.querySelectorAll(".bookmark-btn").forEach((btn) => {
    const blogId = btn.dataset.blogId;
    const isBookmarked = bookmarkedBlogs.some((blog) => blog.id === blogId);

    if (isBookmarked) {
      btn.classList.add("bookmarked");
      btn.innerHTML = '<i class="fas fa-bookmark"></i>';
    } else {
      btn.classList.remove("bookmarked");
      btn.innerHTML = '<i class="far fa-bookmark"></i>';
    }
  });
}

// Render bookmarked blogs
function renderBookmarks() {
  bookmarksContainer.innerHTML = "";

  if (bookmarkedBlogs.length === 0) {
    noBookmarksMsg.style.display = "block";
    return;
  }

  noBookmarksMsg.style.display = "none";

  bookmarkedBlogs.forEach((blog) => {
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
                        <div class="blog-actions">
                            <button class="action-btn bookmark-btn bookmarked" data-blog-id="${blog.id
      }">
                                <i class="fas fa-bookmark"></i>
                            </button>
                        </div>
                    </div>
                </div>
            `;

    bookmarksContainer.appendChild(blogEl);

    // Add click handler to open blog detail
    blogEl.addEventListener("click", (e) => {
      if (
        !e.target.closest(".bookmark-btn") &&
        !e.target.closest(".fa-bookmark")
      ) {
        openBlogDetail(blog.id);
      }
    });

    // Add bookmark button handler
    const bookmarkBtn = blogEl.querySelector(".bookmark-btn");
    bookmarkBtn.addEventListener("click", (e) => {
      toggleBookmark(blog.id, e);
    });
  });
}

// Toggle bookmark for a blog
async function toggleBookmark(blogId, event = null) {
  if (event) {
    event.stopPropagation();
    event.preventDefault();
  }

  if (!currentUser) {
    showAlert("Please login to bookmark blogs", "error");
    return;
  }

  // Get all relevant buttons
  const buttons = [
    event?.target.closest(".bookmark-btn"),
    document.querySelector(`.bookmark-btn[data-blog-id="${blogId}"]`),
    document.querySelector(".bookmark-detail-btn"),
  ].filter((btn) => btn);

  try {
    // Show loading state on all buttons
    buttons.forEach((btn) => {
      btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
      btn.disabled = true;
    });

    // Check if blog is already bookmarked
    const bookmarkQuery = await bookmarksCollection
      .where("userId", "==", currentUser.uid)
      .where("blogId", "==", blogId)
      .get();

    if (!bookmarkQuery.empty) {
      // Remove bookmark - use batched write for reliability
      const batch = db.batch();
      bookmarkQuery.forEach((doc) => {
        batch.delete(doc.ref);
      });
      await batch.commit();

      showAlert("Blog removed from bookmarks", "success");

      // Update UI for all buttons
      buttons.forEach((btn) => {
        if (btn.classList.contains("bookmark-detail-btn")) {
          btn.className = "btn btn-outline bookmark-detail-btn";
          btn.innerHTML = '<i class="far fa-bookmark"></i> Bookmark';
        } else {
          btn.classList.remove("bookmarked");
          btn.innerHTML = '<i class="far fa-bookmark"></i>';
        }
      });
    } else {
      // Add bookmark
      await bookmarksCollection.add({
        userId: currentUser.uid,
        blogId: blogId,
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      });

      showAlert("Blog added to bookmarks", "success");

      // Update UI for all buttons
      buttons.forEach((btn) => {
        if (btn.classList.contains("bookmark-detail-btn")) {
          btn.className = "btn btn-danger bookmark-detail-btn";
          btn.innerHTML = '<i class="fas fa-bookmark"></i> Bookmarked';
        } else {
          btn.classList.add("bookmarked");
          btn.innerHTML = '<i class="fas fa-bookmark"></i>';
        }
      });
    }

    // Reload bookmarks to ensure UI consistency
    await loadBookmarks();
  } catch (error) {
    console.error("Bookmark error:", {
      code: error.code,
      message: error.message,
      blogId: blogId,
      userId: currentUser?.uid,
    });

    showAlert("Failed to update bookmark. Please try again.", "error");

    // Reset buttons to correct state
    const isBookmarked = bookmarkedBlogs.some((b) => b.id === blogId);
    buttons.forEach((btn) => {
      if (btn.classList.contains("bookmark-detail-btn")) {
        btn.className = isBookmarked
          ? "btn btn-danger bookmark-detail-btn"
          : "btn btn-outline bookmark-detail-btn";
        btn.innerHTML = isBookmarked
          ? '<i class="fas fa-bookmark"></i> Bookmarked'
          : '<i class="far fa-bookmark"></i> Bookmark';
      } else {
        btn.innerHTML = isBookmarked
          ? '<i class="fas fa-bookmark"></i>'
          : '<i class="far fa-bookmark"></i>';
        if (isBookmarked) btn.classList.add("bookmarked");
        else btn.classList.remove("bookmarked");
      }
      btn.disabled = false;
    });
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
              isAdmin: false,
            });
          })
          .then(() => {
            // Force refresh of auth state to update UI
            return auth.currentUser.reload();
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

// Open blog detail
async function openBlogDetail(blogId) {
  const blog = blogs.find((b) => b.id === blogId);
  if (!blog) return;

  currentBlogId = blogId;

  // Populate blog details
  document.getElementById("detail-image").innerHTML = `
            <img src="${blog.image}" alt="${blog.title}" onerror="this.src='https://via.placeholder.com/800x400?text=Image+Not+Available'">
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

  // Show bookmark action
  detailActions.innerHTML = "";
  if (currentUser) {
    const isBookmarked = bookmarkedBlogs.some((b) => b.id === blogId);
    detailActions.innerHTML = `
                <button class="btn ${isBookmarked ? "btn-danger" : "btn-outline"
      } bookmark-detail-btn">
                    <i class="${isBookmarked ? "fas" : "far"
      } fa-bookmark"></i> ${isBookmarked ? "Bookmarked" : "Bookmark"
      }
                </button>
            `;

    // Add event listener to bookmark button
    document
      .querySelector(".bookmark-detail-btn")
      .addEventListener("click", (e) => {
        e.preventDefault();
        toggleBookmark(blogId, e);
      });
  }

  // Load and display comments
  await loadComments(blogId);

  // Show detail view
  blogDetail.classList.add("active");
  document.body.style.overflow = "hidden";
}

// Load comments for a blog
async function loadComments(blogId) {
  const commentsSection = document.getElementById("comments-section");
  commentsSection.innerHTML = `
        <h3 class="comments-title">Comments</h3>
        <div id="comment-form-container"></div>
        <div class="comments-list" id="comments-list">
            <div class="loading-spinner">
                <i class="fas fa-spinner fa-spin"></i> Loading comments...
            </div>
        </div>
    `;

  // Set up comment form if user is logged in
  if (currentUser) {
    document.getElementById("comment-form-container").innerHTML = `
            <div class="comment-form">
                <textarea class="comment-input" id="comment-text" placeholder="Write your comment..."></textarea>
                <button class="btn btn-primary" id="submit-comment">Post Comment</button>
            </div>
        `;
    document
      .getElementById("submit-comment")
      .addEventListener("click", postComment);
  }

  try {
    console.log("Starting to load comments for blog:", blogId);

    // Get all comments for this blog, ordered by date
    const commentsQuery = commentsCollection
      .where("blogId", "==", blogId)
      .orderBy("createdAt", "desc");

    const querySnapshot = await commentsQuery.get();
    console.log("Found", querySnapshot.size, "comments");

    const commentsList = document.getElementById("comments-list");
    commentsList.innerHTML = "";

    if (querySnapshot.empty) {
      commentsList.innerHTML =
        "<p>No comments yet. Be the first to comment!</p>";
      return;
    }

    // Get all unique user IDs from comments
    const userIds = [
      ...new Set(querySnapshot.docs.map((doc) => doc.data().userId)),
    ];
    console.log("User IDs found in comments:", userIds);

    // Fetch user data for all comment authors with error handling
    const usersData = await Promise.all(
      userIds.map(async (userId) => {
        try {
          const userDoc = await usersCollection.doc(userId).get();
          return {
            id: userId,
            name: userDoc.exists
              ? userDoc.data().name || "Anonymous"
              : "Anonymous",
            isAdmin: userDoc.exists ? userDoc.data().isAdmin || false : false,
          };
        } catch (error) {
          console.error("Error fetching user data for", userId, error);
          return {
            id: userId,
            name: "Anonymous",
            isAdmin: false,
          };
        }
      })
    );

    const usersMap = {};
    usersData.forEach((user) => {
      usersMap[user.id] = user;
    });

    // Render each comment
    querySnapshot.docs.forEach((doc) => {
      const comment = doc.data();
      const user = usersMap[comment.userId] || {
        name: "Anonymous",
        isAdmin: false,
        email: "anonymous@example.com",
      };
      const isCurrentUser = currentUser && comment.userId === currentUser.uid;

      // Create unique user identifier (first 4 chars of UID)
      const userIdentifier = comment.userId
        ? comment.userId.substring(0, 4)
        : "anon";

      // Create avatar color based on user ID for consistency
      const avatarColor = stringToColor(comment.userId || "anonymous");

      const commentEl = document.createElement("div");
      commentEl.className = "comment";
      // In the loadComments function, replace the commentEl.innerHTML section with:
      commentEl.innerHTML = `
      <div class="comment-header">
              <span class="author-avatar" style="background-color: ${avatarColor}">
                  ${user.name ? user.name.charAt(0).toUpperCase() : 'A'}
              </span>
              ${user.name || 'Anonymous'}
              ${user.isAdmin ? '<span class="admin-badge">ADMIN</span>' : ''}
              ${isCurrentUser ? '<span class="you-badge">YOU</span>' : ''}
              <span class="user-identifier">#${userIdentifier}</span>
          </span>
          <span class="comment-date">${formatDate(comment.createdAt)}</span>
      </div>
      <div class="comment-content">${comment.text}</div>
    `;

      // Add delete button only if current user is the author of this comment
      if (isCurrentUser) {
        const deleteBtn = document.createElement("button");
        deleteBtn.className = "delete-comment";
        deleteBtn.innerHTML = '<i class="fas fa-trash"></i> Delete';
        deleteBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          deleteComment(doc.id);
        });

        const actionsDiv = document.createElement("div");
        actionsDiv.className = "comment-actions";
        actionsDiv.appendChild(deleteBtn);
        commentEl.appendChild(actionsDiv);
      }

      commentsList.appendChild(commentEl);
    });
  } catch (error) {
    console.error("Full error loading comments:", {
      error: error,
      stack: error.stack,
      blogId: blogId,
      currentUser: currentUser ? currentUser.uid : null,
    });

    const commentsList = document.getElementById("comments-list");
    commentsList.innerHTML = `
            <div class="error-message">
                <i class="fas fa-exclamation-triangle"></i>
                <h4>Error loading comments</h4>
                <p>${error.message}</p>
                <p>Please try refreshing the page.</p>
                <button class="btn btn-outline" onclick="loadComments('${blogId}')">
                    <i class="fas fa-sync-alt"></i> Retry
                </button>
            </div>
        `;
  }
}
// Helper function to generate consistent color from string
function stringToColor(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash % 360);
  return `hsl(${hue}, 70%, 60%)`;
}
// Post comment function
async function postComment() {
  const commentText = document.getElementById("comment-text").value.trim();

  if (!commentText) {
    showAlert("Please enter a comment", "error");
    return;
  }

  if (!currentUser) {
    showAlert("Please login to post a comment", "error");
    return;
  }

  const submitBtn = document.getElementById("submit-comment");
  const originalText = submitBtn.textContent;
  submitBtn.disabled = true;
  submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Posting...';

  try {
    // Add the comment to Firestore
    await commentsCollection.add({
      blogId: currentBlogId,
      userId: currentUser.uid,
      text: commentText,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    });

    // Clear the comment input
    document.getElementById("comment-text").value = "";

    // Reload comments to show the new one
    await loadComments(currentBlogId);
  } catch (error) {
    console.error("Error posting comment:", error);
    showAlert("Failed to post comment. Please try again.", "error");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = originalText;
  }
}

// Delete comment function
async function deleteComment(commentId) {
  if (confirm("Are you sure you want to delete this comment?")) {
    try {
      await commentsCollection.doc(commentId).delete();
      showAlert("Comment deleted", "success");
      // Reload comments after deletion
      await loadComments(currentBlogId);
    } catch (error) {
      console.error("Error deleting comment:", error);
      showAlert("Failed to delete comment", "error");
    }
  }
}

// Close blog detail
function closeBlogDetail() {
  blogDetail.classList.remove("active");
  document.body.style.overflow = "";
  currentBlogId = null;
}

// Load blogs from Firestore
function loadBlogs() {
  blogsCollection.orderBy("createdAt", "desc").onSnapshot(
    (querySnapshot) => {
      blogs = [];
      querySnapshot.forEach((doc) => {
        if (doc.exists) {
          const blogData = doc.data();
          // Ensure required fields exist
          if (blogData.title && blogData.content && blogData.author) {
            blogs.push({
              id: doc.id,
              ...blogData,
            });
          }
        }
      });
      renderBlogs(blogs);

      // If user is logged in, load their bookmarks
      if (currentUser) {
        loadBookmarks();
      }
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
                        <div class="blog-actions">
                            <button class="action-btn bookmark-btn" data-blog-id="${blog.id
      }">
                                <i class="far fa-bookmark"></i>
                            </button>
                        </div>
                    </div>
                </div>
            `;

    blogContainer.appendChild(blogEl);

    // Add click handler to open blog detail
    blogEl.addEventListener("click", () => {
      openBlogDetail(blog.id);
    });

    // Add bookmark button handler
    const bookmarkBtn = blogEl.querySelector(".bookmark-btn");
    bookmarkBtn.addEventListener("click", (e) => {
      toggleBookmark(blog.id, e);
    });
  });

  // Update bookmark buttons if user is logged in
  if (currentUser) {
    updateBookmarkButtons();
  }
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
      window.location.href = "landingpage.html";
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

// Switch tabs
function switchTab(e) {
  const tab = e.target.closest(".tab");
  if (!tab) return;

  // Update active tab
  tabs.forEach((t) => t.classList.remove("active"));
  tab.classList.add("active");

  // Show corresponding content
  const tabId = tab.dataset.tab;
  tabContents.forEach((content) => {
    content.classList.remove("active");
    if (content.id === `${tabId}-tab`) {
      content.classList.add("active");
    }
  });
}

// Initialize the app
init();
