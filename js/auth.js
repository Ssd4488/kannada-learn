// Auth state & UI management
const googleProvider = new firebase.auth.GoogleAuthProvider();

function initAuthUI() {
    const container = document.querySelector('.navbar');
    if (!container) return;

    const authDiv = document.createElement('div');
    authDiv.className = 'auth-controls';
    authDiv.innerHTML = `
        <button class="btn-login" onclick="signInWithGoogle()" title="Sign in with Google">
            <svg width="16" height="16" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
            Sign in
        </button>
        <div class="user-menu" style="display:none">
            <img class="user-avatar" src="" alt="avatar" onclick="toggleUserDropdown()">
            <div class="user-dropdown" style="display:none">
                <div class="user-info">
                    <span class="user-name"></span>
                    <span class="user-email"></span>
                </div>
                <hr>
                <button onclick="signOutUser()">Sign out</button>
            </div>
        </div>
    `;

    const themeBtn = container.querySelector('.theme-toggle');
    container.insertBefore(authDiv, themeBtn);

    auth.onAuthStateChanged(handleAuthChange);
}

function handleAuthChange(user) {
    const loginBtn = document.querySelector('.btn-login');
    const userMenu = document.querySelector('.user-menu');
    if (!loginBtn || !userMenu) return;

    if (user) {
        loginBtn.style.display = 'none';
        userMenu.style.display = 'flex';
        const avatarEl = userMenu.querySelector('.user-avatar');
        if (user.photoURL) {
            avatarEl.src = user.photoURL;
            avatarEl.onerror = () => { avatarEl.src = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><circle cx="20" cy="20" r="20" fill="%237C3AED"/><text x="20" y="26" text-anchor="middle" fill="white" font-size="18">' + (user.displayName || 'U')[0] + '</text></svg>')}`; };
        } else {
            avatarEl.src = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><circle cx="20" cy="20" r="20" fill="%237C3AED"/><text x="20" y="26" text-anchor="middle" fill="white" font-size="18">' + (user.displayName || 'U')[0] + '</text></svg>')}`;
        }
        userMenu.querySelector('.user-name').textContent = user.displayName || 'User';
        userMenu.querySelector('.user-email').textContent = user.email || '';
        ensureUserDoc(user);
    } else {
        loginBtn.style.display = 'inline-flex';
        userMenu.style.display = 'none';
    }
}

async function signInWithGoogle() {
    try {
        await auth.signInWithPopup(googleProvider);
    } catch (err) {
        if (err.code !== 'auth/popup-closed-by-user') {
            console.error('Sign-in error:', err);
            alert('Sign-in failed: ' + err.message);
        }
    }
}

function signOutUser() {
    auth.signOut();
    const dropdown = document.querySelector('.user-dropdown');
    if (dropdown) dropdown.style.display = 'none';
}

function toggleUserDropdown() {
    const dropdown = document.querySelector('.user-dropdown');
    if (!dropdown) return;
    dropdown.style.display = dropdown.style.display === 'none' ? 'block' : 'none';
}

// Close dropdown on outside click
document.addEventListener('click', (e) => {
    const dropdown = document.querySelector('.user-dropdown');
    const avatar = document.querySelector('.user-avatar');
    if (dropdown && !dropdown.contains(e.target) && e.target !== avatar) {
        dropdown.style.display = 'none';
    }
});

// Create/update user document in Firestore on first sign-in
async function ensureUserDoc(user) {
    const ref = db.collection('users').doc(user.uid);
    const doc = await ref.get();
    if (!doc.exists) {
        await ref.set({
            displayName: user.displayName,
            email: user.email,
            photoURL: user.photoURL,
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            lastLogin: firebase.firestore.FieldValue.serverTimestamp(),
            progress: {}
        });
    } else {
        await ref.update({
            lastLogin: firebase.firestore.FieldValue.serverTimestamp()
        });
    }
}

// Init when DOM ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAuthUI);
} else {
    initAuthUI();
}
