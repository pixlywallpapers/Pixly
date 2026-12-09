import { supabase } from './supabase.js';

// =============================================
// PIXLY - INITIALIZATION
// =============================================

const refreshIcons = () => {
    if (window.lucide) {
        lucide.createIcons();
    }
};

refreshIcons();


// =============================================
// PIXLY - THEME SYSTEM
// =============================================

const themeToggle = document.getElementById("themeToggle");
const settingsTheme = document.getElementById("settingsTheme");

function updateTheme(theme) {

    document.body.classList.toggle(
        "light",
        theme === "light"
    );

    localStorage.setItem("pixly-theme", theme);

    const themeIcon = document.getElementById("themeIcon");

    themeIcon.setAttribute(
        "data-lucide",
        theme === "light" ? "moon" : "sun"
    );

    refreshIcons();
}

const storedTheme = localStorage.getItem("pixly-theme") || "dark";

updateTheme(storedTheme);

function toggleTheme() {

    const currentTheme = document.body.classList.contains("light")
        ? "light"
        : "dark";

    updateTheme(currentTheme === "light" ? "dark" : "light");
}

themeToggle.addEventListener("click", toggleTheme);

settingsTheme.addEventListener("click", toggleTheme);


// =============================================
// PIXLY - PAGE NAVIGATION
// =============================================

const navigationItems = document.querySelectorAll(
    ".side-link, .mobile-nav-item"
);

const pages = document.querySelectorAll(".page");

function navigateTo(pageId) {

    const targetPage = document.getElementById(pageId);

    if (!targetPage) return;

    pages.forEach(page => {
        page.classList.remove("active");
    });

    targetPage.classList.add("active");

    navigationItems.forEach(item => {

        item.classList.toggle(
            "active",
            item.dataset.page === pageId
        );

    });

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

navigationItems.forEach(item => {

    item.addEventListener("click", () => {

        navigateTo(item.dataset.page);

    });

});


// =============================================
// PIXLY - HEADER QUICK NAVIGATION
// =============================================

document.querySelectorAll("[data-goto]").forEach(button => {

    button.addEventListener("click", () => {

        navigateTo(button.dataset.goto);

    });

});


// =============================================
// PIXLY - WALLPAPER DATA
// =============================================

const wallpaperGrid = document.getElementById("wallpaperGrid");

const originalCards = [
    ...wallpaperGrid.querySelectorAll(".wallpaper-card")
];

const searchInput = document.getElementById("searchInput");

const emptyState = document.getElementById("emptyState");

const categoryButtons = document.querySelectorAll(".category");

let activeCategory = "All";


// =============================================
// PIXLY - SEARCH AND CATEGORY FILTERS
// =============================================

function filterWallpapers() {

    const searchTerm = searchInput.value
        .trim()
        .toLowerCase();

    let visibleCount = 0;

    originalCards.forEach(card => {

        const title = card.querySelector("h3")
            .textContent.toLowerCase();

        const category = card.dataset.category.toLowerCase();

        const matchesSearch =
            title.includes(searchTerm) ||
            category.includes(searchTerm);

        const matchesCategory =
            activeCategory === "All" ||
            card.dataset.category === activeCategory;

        const isVisible = matchesSearch && matchesCategory;

        card.style.display = isVisible ? "" : "none";

        if (isVisible) {
            visibleCount++;
        }

    });

    emptyState.hidden = visibleCount !== 0;
}

searchInput.addEventListener("input", filterWallpapers);


categoryButtons.forEach(button => {

    button.addEventListener("click", () => {

        categoryButtons.forEach(category => {
            category.classList.remove("active");
        });

        button.classList.add("active");

        activeCategory = button.dataset.category;

        filterWallpapers();

    });

});


// =============================================
// PIXLY - COLLECTION SHORTCUTS
// =============================================

document.querySelectorAll("[data-collection]").forEach(button => {

    button.addEventListener("click", () => {

        activeCategory = button.dataset.collection;

        searchInput.value = "";

        categoryButtons.forEach(category => {

            category.classList.toggle(
                "active",
                category.dataset.category === activeCategory
            );

        });

        filterWallpapers();

        navigateTo("homePage");

    });

});


// =============================================
// PIXLY - SAVED WALLPAPERS
// =============================================

function loadStoredSet(key) {

    try {

        const data = JSON.parse(
            localStorage.getItem(key) || "[]"
        );

        return new Set(
            Array.isArray(data) ? data : []
        );

    } catch (error) {

        return new Set();

    }
}

const savedWallpapers = loadStoredSet("pixly-saved");

const favouriteWallpapers = loadStoredSet("pixly-favourites");


function saveWallpaperData() {

    localStorage.setItem(
        "pixly-saved",
        JSON.stringify([...savedWallpapers])
    );

    localStorage.setItem(
        "pixly-favourites",
        JSON.stringify([...favouriteWallpapers])
    );

}


// =============================================
// PIXLY - WALLPAPER COLLECTION RENDERING
// =============================================

function renderPersonalWallpapers() {

    document.querySelector(".saved-empty").hidden =
    savedWallpapers.size !== 0;

    document.querySelector(".favourite-empty").hidden =
    favouriteWallpapers.size !== 0;

    const savedGrid = document.querySelector(".saved-grid");

    const favouriteGrid = document.querySelector(".favourite-grid");

    savedGrid.innerHTML = "";

    favouriteGrid.innerHTML = "";


    originalCards.forEach(originalCard => {

        const title = originalCard.querySelector("h3").textContent;

        // SAVED WALLPAPERS

        if (savedWallpapers.has(title)) {

            const savedCard = originalCard.cloneNode(true);

            savedCard.style.display = "";

            savedGrid.appendChild(savedCard);

        }


        // FAVOURITE WALLPAPERS

        if (favouriteWallpapers.has(title)) {

            const favouriteCard = originalCard.cloneNode(true);

            favouriteCard.style.display = "";

            favouriteGrid.appendChild(favouriteCard);

        }

    });


    document.querySelector(".saved-empty").hidden =
        savedWallpapers.size !== 0;

    document.querySelector(".favourite-empty").hidden =
        favouriteWallpapers.size !== 0;


    updateCardButtons();

}


// =============================================
// PIXLY - UPDATE BOOKMARK AND HEART ICONS
// =============================================

function updateCardButtons() {

    document.querySelectorAll(".wallpaper-card").forEach(card => {

        const title = card.querySelector("h3").textContent;

        const saveButton = card.querySelector(
            '[data-action="save"]'
        );

        const favouriteButton = card.querySelector(
            '[data-action="favourite"]'
        );


        if (saveButton) {

            const isSaved = savedWallpapers.has(title);

            saveButton.classList.toggle("selected", isSaved);

            saveButton.innerHTML = isSaved
                ? '<i data-lucide="bookmark-check"></i>'
                : '<i data-lucide="bookmark"></i>';

        }


        if (favouriteButton) {

            const isFavourite = favouriteWallpapers.has(title);

            favouriteButton.classList.toggle("selected", isFavourite);

            favouriteButton.innerHTML = isFavourite
                ? '<i data-lucide="heart" fill="currentColor"></i>'
                : '<i data-lucide="heart"></i>';

        }

    });

    refreshIcons();

}


// =============================================
// PIXLY - SAVE AND FAVOURITE INTERACTIONS
// =============================================

document.addEventListener("click", event => {

    const button = event.target.closest(".card-action");

    if (!button) return;

    const card = button.closest(".wallpaper-card");

    if (!card) return;

    const title = card.querySelector("h3").textContent;

    const action = button.dataset.action;

    const targetSet = action === "save"
        ? savedWallpapers
        : favouriteWallpapers;


    if (targetSet.has(title)) {

        targetSet.delete(title);

    } else {

        targetSet.add(title);

    }


    saveWallpaperData();

    renderPersonalWallpapers();

});


// =============================================
// PIXLY - SIDEBAR RESIZING
// =============================================

const sidebar = document.getElementById("sidebar");

const resizeHandle = document.getElementById(
    "sidebarResizeHandle"
);

const MIN_SIDEBAR_WIDTH = 210;

const MAX_SIDEBAR_WIDTH = 330;

const DEFAULT_SIDEBAR_WIDTH = 255;

let isResizing = false;

let activePointerId = null;


// Calculate available maximum width.
// This leaves at least 420px for the main content.

function getMaximumSidebarWidth() {

    return Math.min(
        MAX_SIDEBAR_WIDTH,
        window.innerWidth - 420
    );

}


// Apply sidebar width

function setSidebarWidth(width, save = true) {

    const availableMaximum = getMaximumSidebarWidth();

    const maximum = Math.max(
        MIN_SIDEBAR_WIDTH,
        availableMaximum
    );

    const safeWidth = Math.min(
        maximum,
        Math.max(MIN_SIDEBAR_WIDTH, width)
    );

    document.documentElement.style.setProperty(
        "--sidebar-width",
        `${safeWidth}px`
    );

    if (save) {

        localStorage.setItem(
            "pixly-sidebar-width",
            safeWidth
        );

    }

}


// Restore sidebar width

const storedSidebarWidth = Number(
    localStorage.getItem("pixly-sidebar-width")
);

setSidebarWidth(
    storedSidebarWidth || DEFAULT_SIDEBAR_WIDTH,
    false
);


// Start dragging

resizeHandle.addEventListener("pointerdown", event => {

    if (window.innerWidth < 900) return;

    isResizing = true;

    activePointerId = event.pointerId;

    resizeHandle.classList.add("dragging");

    resizeHandle.setPointerCapture(event.pointerId);

    document.body.style.cursor = "col-resize";

    document.body.style.userSelect = "none";

    event.preventDefault();

});


// Move sidebar

resizeHandle.addEventListener("pointermove", event => {

    if (!isResizing || event.pointerId !== activePointerId) {
        return;
    }

    setSidebarWidth(event.clientX);

});


// Stop dragging

function stopSidebarResizing(event) {

    if (!isResizing) return;

    if (event && event.pointerId !== activePointerId) {
        return;
    }

    isResizing = false;

    activePointerId = null;

    resizeHandle.classList.remove("dragging");

    document.body.style.cursor = "";

    document.body.style.userSelect = "";

}

resizeHandle.addEventListener("pointerup", stopSidebarResizing);

resizeHandle.addEventListener("pointercancel", stopSidebarResizing);


// Reset sidebar if viewport becomes smaller

window.addEventListener("resize", () => {

    if (window.innerWidth >= 900) {

        const currentWidth = parseFloat(
            getComputedStyle(document.documentElement)
                .getPropertyValue("--sidebar-width")
        );

        setSidebarWidth(currentWidth);

    }

});


// =============================================
// PIXLY - INITIAL PAGE RENDERING
// =============================================

renderPersonalWallpapers();

filterWallpapers();

refreshIcons();


// =============================================
// PIXLY - TEST SUPERBASE CONNECTION
// =============================================

async function testSupabaseConnection() {
    const { data, error } = await supabase
        .from('wallpapers')
        .select('id')
        .limit(1);

    if (error) {
        console.error('Supabase connection failed:', error.message);
    } else {
        console.log('Pixly connected to Supabase successfully!');
        console.log('Wallpaper records:', data);
    }
}

testSupabaseConnection();


// =============================================
// PIXLY - AUTHENTICATION SYSTEM
// =============================================

const authContainer = document.getElementById("authContainer");
const appContainer = document.getElementById("appContainer");

const authScreens = document.querySelectorAll(".auth-screen");

function showAuthScreen(screenId) {

    authScreens.forEach(screen => {
        screen.hidden = screen.id !== screenId;
    });

    authContainer.hidden = false;
    appContainer.hidden = true;

    window.scrollTo(0, 0);
}

function showPixlyDashboard() {

    authContainer.hidden = true;
    appContainer.hidden = false;

    window.scrollTo(0, 0);

}


// =============================================
// PIXLY - AUTHENTICATION SCREEN NAVIGATION
// =============================================

document.getElementById("showSignup").addEventListener("click", () => {
    showAuthScreen("signupScreen");
});

document.getElementById("showLogin").addEventListener("click", () => {
    showAuthScreen("loginScreen");
});

document.getElementById("backToLogin").addEventListener("click", () => {
    showAuthScreen("loginScreen");
});

document.getElementById("loginToSignup").addEventListener("click", () => {
    showAuthScreen("signupScreen");
});

document.getElementById("signupBack").addEventListener("click", () => {
    showAuthScreen("welcomeScreen");
});

document.getElementById("loginBack").addEventListener("click", () => {
    showAuthScreen("welcomeScreen");
});

document.getElementById("showForgotPassword").addEventListener("click", () => {
    showAuthScreen("forgotPasswordScreen");
});

document.getElementById("forgotBack").addEventListener("click", () => {
    showAuthScreen("loginScreen");
});


// =============================================
// PIXLY - AUTHENTICATION MESSAGES
// =============================================

function setAuthMessage(elementId, message, isError = false) {

    const element = document.getElementById(elementId);

    element.textContent = message;

    element.style.color = isError
        ? "#ef4444"
        : "#a78bfa";

}


// =============================================
// PIXLY - USER REGISTRATION
// =============================================

const signupForm = document.getElementById("signupForm");

signupForm.addEventListener("submit", async event => {

    event.preventDefault();

    const username = document.getElementById("signupUsername")
        .value.trim().toLowerCase();

    const displayName = document.getElementById("signupDisplayName")
        .value.trim();

    const email = document.getElementById("signupEmail")
        .value.trim();

    const password = document.getElementById("signupPassword")
        .value;

    const submitButton = signupForm.querySelector(
        'button[type="submit"]'
    );

    if (!/^[a-z0-9_]{3,30}$/.test(username)) {

        setAuthMessage(
            "signupMessage",
            "Username must be 3–30 characters and contain only letters, numbers or underscores.",
            true
        );

        return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Creating account...";

    setAuthMessage("signupMessage", "");

    try {

        const { data, error } = await supabase.auth.signUp({

            email,
            password,

            options: {
                emailRedirectTo: window.location.origin + window.location.pathname,

                data: {
                    username,
                    display_name: displayName
                }
            }

        });

        if (error) throw error;

        if (data.session) {

            showPixlyDashboard();

        } else {

            setAuthMessage(
                "signupMessage",
                "Your account has been created! Please check your email and confirm your address before signing in."
            );

        }

    } catch (error) {

        console.error("Pixly registration error:", error);

        setAuthMessage(
            "signupMessage",
            error.message,
            true
        );

    } finally {

        submitButton.disabled = false;
        submitButton.textContent = "Create account";

    }

});


// =============================================
// PIXLY - USER LOGIN
// =============================================

const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", async event => {

    event.preventDefault();

    const email = document.getElementById("loginEmail")
        .value.trim();

    const password = document.getElementById("loginPassword")
        .value;

    const submitButton = loginForm.querySelector(
        'button[type="submit"]'
    );

    submitButton.disabled = true;
    submitButton.textContent = "Signing in...";

    setAuthMessage("loginMessage", "");

    try {

        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
        });

        if (error) throw error;

        if (data.session) {
            showPixlyDashboard();
        }

    } catch (error) {

        console.error("Pixly login error:", error);

        setAuthMessage(
            "loginMessage",
            error.message,
            true
        );

    } finally {

        submitButton.disabled = false;
        submitButton.textContent = "Sign in";

    }

});


// =============================================
// PIXLY - FORGOT PASSWORD EMAIL
// =============================================

const forgotPasswordForm = document.getElementById("forgotPasswordForm");

forgotPasswordForm.addEventListener("submit", async event => {

    event.preventDefault();

    const email = document.getElementById("resetEmail")
        .value.trim();

    const submitButton = forgotPasswordForm.querySelector(
        'button[type="submit"]'
    );

    submitButton.disabled = true;
    submitButton.textContent = "Sending...";

    setAuthMessage("resetMessage", "");

    try {

        const { error } = await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: window.location.origin + window.location.pathname
        });

        if (error) throw error;

        setAuthMessage(
            "resetMessage",
            "If an account exists for that email, a password reset link will be sent."
        );

    } catch (error) {

        console.error("Pixly password reset error:", error);

        setAuthMessage(
            "resetMessage",
            error.message,
            true
        );

    } finally {

        submitButton.disabled = false;
        submitButton.textContent = "Send reset link";

    }

});


// =============================================
// PIXLY - CHECK LOGIN SESSION
// =============================================

async function initializePixlyAuthentication() {

    const { data, error } = await supabase.auth.getSession();

    if (error) {

        console.error("Could not check login session:", error.message);

        showAuthScreen("welcomeScreen");

        return;
    }

    if (data.session) {

        showPixlyDashboard();

    } else {

        showAuthScreen("welcomeScreen");

    }

}


// =============================================
// PIXLY - LISTEN FOR LOGIN CHANGES
// =============================================

supabase.auth.onAuthStateChange((event, session) => {

    if (session) {

        showPixlyDashboard();

    } else {

        showAuthScreen("welcomeScreen");

    }

});


// Start authentication

initializePixlyAuthentication();
