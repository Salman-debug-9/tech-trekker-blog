# Tech Trekker - Modern Tech Blog Website

Tech Trekker is a high-performance, responsive blog platform designed for tech enthusiasts. It features a sleek dark-mode aesthetic, interactive 3D elements, and a full-featured backend powered by Firebase.

## 🚀 Features

- **Dynamic Homepage**: Features a modern UI with glassmorphism cards and smooth animations.
- **Blog Section**: Users can browse articles, leave comments, and bookmark their favorite posts.
- **User Authentication**: Secure Login and Signup functionality using Firebase Authentication.
- **Admin Dashboard**: A dedicated interface for administrators to create, edit, and delete blog posts, as well as manage user activities.
- **Activity Tracking**: Real-time logging of user activities for better engagement analytics.
- **Responsive Design**: Fully optimized for desktop, tablet, and mobile devices.
- **Contact System**: Functional contact form for user inquiries.

## 🛠️ Technology Stack

- **Frontend**: HTML5, Vanilla CSS, Vanilla JavaScript
- **Backend/Database**: Firebase (Firestore, Authentication)
- **Animations**: CSS Animations, Three.js (for 3D elements)

## 📦 Setup Instructions

### 1. Firebase Console Setup
- Go to the [Firebase Console](https://console.firebase.google.com/).
- Click **Add project** and follow the setup wizard.
- Once created, click the **Web icon (</>)** to register a new web app.
- Copy the `firebaseConfig` object provided.

### 2. Enable Authentication
- In the Firebase sidebar, go to **Build > Authentication**.
- Click **Get Started**.
- Enable the **Email/Password** sign-in method.

### 3. Setup Firestore Database
- Go to **Build > Firestore Database**.
- Click **Create database**.
- Start in **Production mode** (recommended).
- Choose a location near your users.

### 4. Apply Security Rules
- Go to the **Rules** tab in Firestore.
- Copy the contents from `admin/firebase_security_code.txt` (found in this project) and paste them into the rules editor.
- Click **Publish**.

### 5. Configure Admin Access
- To grant a user admin privileges:
  1. Sign up a user through your website's interface.
  2. Go to the Firestore Console.
  3. Locate the `users` collection and find the document matching your user's ID.
  4. Add a field: `isAdmin` (type: `boolean`, value: `true`).

### 6. Update Project Config
- Open the following files and replace the `firebaseConfig` placeholder with your actual keys from Step 1:
  - `js/landingpage.js`
  - `js/blog.js`
  - `js/admin-dashboard.js`
  - `js/aboutus.js`
  - `js/contact.js`
  - `js/features.js`

3. **Deploy**:
   - You can host this project on **GitHub Pages**, **Firebase Hosting**, or any static site hosting service.

## 🔒 Security Note

The `admin/` directory contains Firebase security rules configuration. Ensure you apply these rules in your Firebase Console to protect your data.


