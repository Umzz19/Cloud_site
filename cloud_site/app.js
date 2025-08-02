// app.js
// Single-file frontend "cloud site" with navigation, login, contact, about, services, dark mode.

const APP = (() => {
  // Dummy user
  const DUMMY_USER = {
    email: "user@example.com",
    password: "Password123",
    name: "Jane Doe"
  };

  // Utilities
  const qs = (s) => document.querySelector(s);
  const ce = (t) => document.createElement(t);

  // Session
  const isLoggedIn = () => !!localStorage.getItem("session");
  const login = (email, password) => {
    if (email === DUMMY_USER.email && password === DUMMY_USER.password) {
      localStorage.setItem("session", JSON.stringify({ email }));
      return true;
    }
    return false;
  };
  const logout = () => {
    localStorage.removeItem("session");
  };
  const getSession = () => {
    try {
      return JSON.parse(localStorage.getItem("session"));
    } catch { return null; }
  };

  // Inject CSS
  const injectStyles = () => {
    const style = ce("style");
    style.textContent = `
      :root {
        --bg:#f0f8ff;
        --card:#ffffff;
        --text:#222;
        --radius:16px;
        --shadow:0 12px 28px rgba(0,0,0,0.08);
        --accent:#6366f1;
        --muted:#6b7280;
        --transition:.35s cubic-bezier(.4,.2,.2,1);
      }
      [data-theme="dark"] {
        --bg:#0f111a;
        --card:#1f2338;
        --text:#e6e8ff;
        --muted:#8f92b2;
      }
      *{box-sizing:border-box;}
      body{margin:0;font-family:system-ui,-apple-system,BlinkMacSystemFont,sans-serif;background:var(--bg);color:var(--text);min-height:100vh;transition:background var(--transition),color var(--transition);}
      .container{max-width:1120px;margin:0 auto;padding:1rem;}
      .navbar{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;padding:0.75rem 1rem;background:rgba(255,255,255,0.85);backdrop-filter:blur(12px);border-radius:12px;margin-bottom:1rem;box-shadow:var(--shadow);}
      [data-theme="dark"] .navbar{background:rgba(31,35,56,0.85);}
      .nav-brand{font-weight:700;font-size:1.25rem;display:flex;align-items:center;gap:6px;}
      .nav-links{display:flex;gap:12px;flex-wrap:wrap;}
      .nav-link{position:relative;padding:6px 10px;border-radius:8px;text-decoration:none;font-weight:500;cursor:pointer;transition:background var(--transition);}
      .nav-link.active, .nav-link:hover{background:rgba(99,102,241,0.1);}
      .btn{padding:8px 14px;border:none;cursor:pointer;border-radius:10px;font-weight:600;display:inline-flex;align-items:center;gap:6px;transition:var(--transition);background:var(--accent);color:#fff;box-shadow:0 12px 20px -10px rgba(99,102,241,0.5);}
      .btn-outline{background:transparent;color:var(--accent);border:2px solid var(--accent);}
      .card{background:var(--card);border-radius:var(--radius);padding:1rem;box-shadow:var(--shadow);position:relative;overflow:hidden;transition:transform var(--transition);}
      .grid{display:grid;gap:1rem;}
      .badge{background:var(--accent);color:#fff;padding:4px 10px;border-radius:999px;font-size:0.6rem;display:inline-block;margin-right:6px;}
      .small{font-size:0.85rem;color:var(--muted);}
      .input{width:100%;padding:10px 14px;border-radius:8px;border:1px solid #d1d5db;font-size:1rem;outline:none;transition:box-shadow .2s;}
      .input:focus{box-shadow:0 0 0 3px rgba(99,102,241,0.35);}
      .services-filter{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:16px;}
      .service-card{display:flex;flex-direction:column;gap:8px;}
      .footer{margin-top:3rem;text-align:center;padding:2rem 1rem;font-size:0.9rem;color:var(--muted);}
      .pill{background:rgba(99,102,241,0.1);padding:4px 12px;border-radius:999px;font-size:0.65rem;display:inline-block;margin-right:4px;}
      .switch{position:relative;display:inline-block;width:50px;height:26px;}
      .switch input{opacity:0;width:0;height:0;}
      .slider{position:absolute;cursor:pointer;top:0;left:0;right:0;bottom:0;background:#ccc;transition:.4s;border-radius:34px;}
      .slider:before{position:absolute;content:'';height:20px;width:20px;left:4px;bottom:3px;background:white;transition:.4s;border-radius:50%;}
      input:checked + .slider{background:var(--accent);}
      input:checked + .slider:before{transform:translateX(24px);}
      .toast{position:fixed;top:16px;right:16px;background:#222;color:#fff;padding:12px 18px;border-radius:10px;box-shadow:0 16px 40px -10px rgba(0,0,0,0.4);z-index:999;font-size:0.9rem;display:flex;gap:10px;align-items:center;}
      @media (min-width: 768px){
        .grid-2{grid-template-columns:repeat(2,1fr);}
        .grid-3{grid-template-columns:repeat(3,1fr);}
      }
    `;
    document.head.appendChild(style);
  };

  // Toast
  const showToast = (msg, duration = 2500) => {
    const t = ce("div");
    t.className = "toast";
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => {
      t.style.opacity = "0";
    }, duration - 300);
    setTimeout(() => {
      t.remove();
    }, duration);
  };

  // Navigation rendering
  const renderNavbar = () => {
    const nav = ce("div");
    nav.className = "navbar";
    const brand = ce("div");
    brand.className = "nav-brand";
    brand.innerHTML = `<span class="badge">Cloud</span>CloudSite`;
    nav.appendChild(brand);

    const links = ce("div");
    links.className = "nav-links";

    const items = [
      { name: "Home", id: "home" },
      { name: "About", id: "about" },
      { name: "Services", id: "services" },
      { name: "Contact", id: "contact" },
    ];

    items.forEach((it) => {
      const a = ce("div");
      a.className = "nav-link";
      a.textContent = it.name;
      a.dataset.target = it.id;
      if (state.current === it.id) a.classList.add("active");
      a.addEventListener("click", () => {
        state.current = it.id;
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
      links.appendChild(a);
    });

    // Spacer
    nav.appendChild(links);

    // Right side
    const right = ce("div");
    right.style.display = "flex";
    right.style.alignItems = "center";
    right.style.gap = "12px";

    // Dark mode toggle
    const dmLabel = ce("label");
    dmLabel.className = "switch";
    dmLabel.title = "Toggle Dark Mode";
    const dmInput = ce("input");
    dmInput.type = "checkbox";
    dmInput.checked = document.documentElement.getAttribute("data-theme") === "dark";
    dmInput.addEventListener("change", () => {
      if (dmInput.checked) {
        document.documentElement.setAttribute("data-theme", "dark");
      } else {
        document.documentElement.removeAttribute("data-theme");
      }
    });
    const slider = ce("span");
    slider.className = "slider";
    dmLabel.appendChild(dmInput);
    dmLabel.appendChild(slider);
    right.appendChild(dmLabel);

    // Login / user
    if (isLoggedIn()) {
      const session = getSession();
      const userBtn = ce("div");
      userBtn.className = "nav-link";
      userBtn.style.display = "flex";
      userBtn.style.alignItems = "center";
      userBtn.textContent = `Hi, ${DUMMY_USER.name.split(" ")[0]}`;
      right.appendChild(userBtn);

      const logoutBtn = ce("button");
      logoutBtn.className = "btn";
      logoutBtn.textContent = "Logout";
      logoutBtn.style.fontSize = "0.85rem";
      logoutBtn.addEventListener("click", () => {
        logout();
        showToast("Logged out.");
        render();
      });
      right.appendChild(logoutBtn);
    } else {
      const loginBtn = ce("button");
      loginBtn.className = "btn";
      loginBtn.textContent = "Login";
      loginBtn.addEventListener("click", () => {
        state.current = "login";
        render();
      });
      right.appendChild(loginBtn);
    }

    nav.appendChild(right);
    return nav;
  };

  // Home
  const renderHome = () => {
    const root = ce("div");
    root.className = "container";
    // Hero
    const hero = ce("div");
    hero.className = "card";
    hero.style.marginBottom = "1rem";
    hero.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;gap:18px;align-items:center;">
        <div style="flex:1;min-width:280px;">
          <h1 style="margin:0;font-size:2rem;">CloudSite Platform</h1>
          <p class="small">All-in-one frontend cloud-style demo portal. Explore services, contact us, and get started with a sample login. No backend required—everything runs in your browser.</p>
          <div style="margin-top:12px;display:flex;gap:10px;flex-wrap:wrap;">
            <button class="btn" data-action="explore-services">Explore Services</button>
            <button class="btn btn-outline" data-action="learn-more">Learn More</button>
          </div>
        </div>
        <div style="flex:1;min-width:220px;display:flex;justify-content:center;">
          <div style="background:linear-gradient(135deg,var(--accent) 0%,#a5b4fc 70%);border-radius:14px;padding:14px;position:relative;width:220px;height:220px;display:flex;align-items:center;justify-content:center;color:#fff;box-shadow:0 30px 60px -10px rgba(99,102,241,0.5);">
            <div style="text-align:center;">
              <div style="font-size:3rem;">☁️</div>
              <div style="margin-top:6px;">Your Cloud Hub</div>
            </div>
          </div>
        </div>
      </div>
    `;
    root.appendChild(hero);

    // Features
    const features = ce("div");
    features.className = "grid grid-3";
    features.style.marginTop = "16px";
    ["Fast", "Secure", "Scalable", "Responsive", "No Backend", "Customizable"].forEach((f) => {
      const c = ce("div");
      c.className = "card";
      c.innerHTML = `
        <div class="badge">Feature</div>
        <h3 style="margin:6px 0;">${f}</h3>
        <p class="small">${{
          Fast: "Instant client-side interactions with zero server latency.",
          Secure: "All data stays in your browser; no external backend required.",
          Scalable: "Works on mobile, tablet, desktop; layout adapts.",
          Responsive: "Designed to look good on any screen.",
          "No Backend": "Simulated login/session stored locally.",
          Customizable: "Modify the JS to tailor branding and services."
        }[f]}</p>
      `;
      features.appendChild(c);
    });
    root.appendChild(features);

    // Quick peek of services
    const preview = ce("div");
    preview.className = "card";
    preview.style.marginTop = "24px";
    preview.innerHTML = `
      <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;">
        <div>
          <h2 style="margin:0;">Our Services</h2>
          <p class="small" style="margin:4px 0;">Some of the cloud-style offerings we simulate.</p>
        </div>
        <button class="btn" data-action="see-all-services">See All Services</button>
      </div>
      <div class="grid" style="margin-top:14px;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;">
        ${[
          { title: "File Storage", desc: "Upload, organize, view your files (simulated)." },
          { title: "Analytics", desc: "Realtime insights with visual summaries." },
          { title: "User Management", desc: "Add/remove simulated users." },
        ]
          .slice(0, 3)
          .map(
            (s) => `
          <div class="card service-card">
            <div><strong>${s.title}</strong></div>
            <div class="small">${s.desc}</div>
            <div style="margin-top:auto;"><span class="pill">Beta</span></div>
          </div>`
          )
          .join("")}
      </div>
    `;
    root.appendChild(preview);

    return root;
  };

  // About
  const renderAbout = () => {
    const root = ce("div");
    root.className = "container";
    const hero = ce("div");
    hero.className = "card";
    hero.innerHTML = `
      <h2>About Us</h2>
      <p>CloudSite is a frontend-only demo platform to showcase navigation, login, contact forms, and service listings using only HTML, CSS, and JavaScript. There is no real backend—all state is kept in the browser (localStorage) so you can prototype quickly or scaffold a real app.</p>
      <p class="small">Built to be easily customizable: change the dummy user, add real API hooks, or integrate with your own cloud functions later.</p>
      <div style="display:flex;gap:14px;flex-wrap:wrap;margin-top:12px;">
        <div class="card" style="flex:1;min-width:220px;">
          <h4>Mission</h4>
          <p class="small">Empower front-end developers to simulate full-stack experiences without needing a backend initially.</p>
        </div>
        <div class="card" style="flex:1;min-width:220px;">
          <h4>Vision</h4>
          <p class="small">Make prototyping cloud-style dashboards fast, accessible, and dependency-light.</p>
        </div>
        <div class="card" style="flex:1;min-width:220px;">
          <h4>Values</h4>
          <p class="small">Simplicity, transparency, and adaptability. You own your data (in your browser) and your design.</p>
        </div>
      </div>
    `;
    root.appendChild(hero);
    return root;
  };

  // Services
  const SERVICES = [
    { title: "File Storage", category: "Cloud", desc: "Store and retrieve files with simulated versioning." },
    { title: "User Analytics", category: "Data", desc: "Get user behavior insights in real time." },
    { title: "Authentication", category: "Security", desc: "Login/signup flow with session persistence." },
    { title: "API Gateway", category: "Integration", desc: "Route simulated API calls securely." },
    { title: "Email Notifications", category: "Communications", desc: "Send alerts and updates (mock)." },
    { title: "Backup & Restore", category: "Cloud", desc: "Snapshot and recover your state." },
    { title: "Dashboard", category: "Visualization", desc: "Aggregate metrics into a central view." },
    { title: "Team Collaboration", category: "Productivity", desc: "Invite team members and share dashboards." },
  ];

  const renderServices = () => {
    const root = ce("div");
    root.className = "container";
    const header = ce("div");
    header.style.display = "flex";
    header.style.justifyContent = "space-between";
    header.style.flexWrap = "wrap";
    header.style.gap = "12px";
    header.innerHTML = `
      <div>
        <h2 style="margin:0;">Services</h2>
        <p class="small" style="margin:4px 0;">Explore our simulated cloud offerings. Filter and search them below.</p>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <input placeholder="Search services..." id="service-search" class="input" style="min-width:180px;" />
        <select id="category-filter" class="input" style="max-width:160px;">
          <option value="">All Categories</option>
          ${[...new Set(SERVICES.map((s) => s.category))]
            .map((c) => `<option value="${c}">${c}</option>`)
            .join("")}
        </select>
      </div>
    `;
    root.appendChild(header);

    const list = ce("div");
    list.id = "services-list";
    list.className = "grid";
    list.style.gridTemplateColumns = "repeat(auto-fit,minmax(220px,1fr))";
    list.style.marginTop = "16px";

    const buildCards = (filterText = "", category = "") => {
      const filtered = SERVICES.filter((s) => {
        const matchText =
          s.title.toLowerCase().includes(filterText.toLowerCase()) ||
          s.desc.toLowerCase().includes(filterText.toLowerCase());
        const matchCat = category ? s.category === category : true;
        return matchText && matchCat;
      });
      if (filtered.length === 0) {
        list.innerHTML = `<div class="card" style="grid-column:1/-1;"><em>No services match your criteria.</em></div>`;
        return;
      }
      list.innerHTML = filtered
        .map(
          (s) => `
        <div class="card service-card">
          <div style="display:flex;justify-content:space-between;align-items:start;">
            <div><strong>${s.title}</strong></div>
            <div class="pill">${s.category}</div>
          </div>
          <div class="small">${s.desc}</div>
          <div style="margin-top:auto;display:flex;gap:8px;">
            <button class="btn" data-service="${s.title}">Use</button>
            <button class="btn btn-outline" data-info="${s.title}" style="font-weight:500;">Info</button>
          </div>
        </div>`
        )
        .join("");
    };

    buildCards();

    root.appendChild(list);

    // Filters
    setTimeout(() => {
      const search = qs("#service-search");
      const cat = qs("#category-filter");
      const apply = () => buildCards(search.value.trim(), cat.value);
      search.addEventListener("input", apply);
      cat.addEventListener("change", apply);

      // Info / Use buttons
      list.addEventListener("click", (e) => {
        const service = e.target.dataset.service;
        const info = e.target.dataset.info;
        if (service) {
          showToast(`Launching "${service}" (simulated).`);
        }
        if (info) {
          alert(`Information for ${info}:\n\n${SERVICES.find((s) => s.title === info)?.desc || ""}`);
        }
      });
    }, 50);

    return root;
  };

  // Contact
  const renderContact = () => {
    const root = ce("div");
    root.className = "container";
    const card = ce("div");
    card.className = "card";
    card.innerHTML = `
      <h2>Contact Us</h2>
      <p class="small">Have questions or want to collaborate? Fill the form below and we'll simulate a reply.</p>
      <div style="display:grid;gap:16px;max-width:700px;">
        <div style="display:flex;gap:16px;flex-wrap:wrap;">
          <div style="flex:1;min-width:220px;">
            <label>Name</label><br/>
            <input type="text" id="contact-name" class="input" placeholder="Your full name" />
          </div>
          <div style="flex:1;min-width:220px;">
            <label>Email</label><br/>
            <input type="email" id="contact-email" class="input" placeholder="you@example.com" />
          </div>
        </div>
        <div>
          <label>Message</label><br/>
          <textarea id="contact-message" class="input" rows="5" placeholder="What would you like to talk about?"></textarea>
        </div>
        <div>
          <button class="btn" id="contact-submit">Send Message</button>
        </div>
      </div>
    `;
    root.appendChild(card);

    // Handler
    setTimeout(() => {
      qs("#contact-submit").addEventListener("click", () => {
        const name = qs("#contact-name").value.trim();
        const email = qs("#contact-email").value.trim();
        const msg = qs("#contact-message").value.trim();
        if (!name || !email || !msg) {
          showToast("Please fill all fields.");
          return;
        }
        if (!/^\S+@\S+\.\S+$/.test(email)) {
          showToast("Email looks invalid.");
          return;
        }
        // Simulated submission
        showToast("Message sent! We'll pretend to reply soon.");
        qs("#contact-name").value = "";
        qs("#contact-email").value = "";
        qs("#contact-message").value = "";
      });
    }, 50);

    return root;
  };

  // Login
  const renderLogin = () => {
    const root = ce("div");
    root.className = "container";
    const card = ce("div");
    card.className = "card";
    card.style.maxWidth = "480px";
    card.style.margin = "0 auto";
    card.innerHTML = `
      <h2 style="margin-top:0;">Login</h2>
      <p class="small">Use the sample credentials to sign in.</p>
      <div style="display:grid;gap:14px;">
        <div>
          <label>Email</label><br/>
          <input type="email" id="login-email" class="input" placeholder="user@example.com" value="user@example.com" />
        </div>
        <div>
          <label>Password</label><br/>
          <input type="password" id="login-password" class="input" placeholder="Password123" value="Password123" />
        </div>
        <div>
          <button class="btn" id="do-login">Sign In</button>
        </div>
        <div class="small">
          <div><strong>Demo credentials:</strong> user@example.com / Password123</div>
          <div>If you want to extend, replace dummy logic in <code>app.js</code> with real API calls.</div>
        </div>
      </div>
    `;
    root.appendChild(card);

    setTimeout(() => {
      qs("#do-login").addEventListener("click", () => {
        const email = qs("#login-email").value.trim();
        const pw = qs("#login-password").value;
        if (!email || !pw) {
          showToast("Fill both fields.");
          return;
        }
        if (login(email, pw)) {
          showToast("Login successful.");
          state.current = "home";
          render();
        } else {
          showToast("Invalid credentials.");
        }
      });
    }, 50);

    return root;
  };

  // Footer
  const renderFooter = () => {
    const f = ce("div");
    f.className = "footer";
    f.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:14px;max-width:1000px;margin:0 auto;">
        <div style="flex:1;min-width:220px;">
          <div style="font-weight:700;font-size:1.1rem;">CloudSite</div>
          <div class="small">Frontend-first demo portal. No backend, easy to extend.</div>
        </div>
        <div style="flex:1;min-width:220px;">
          <div><strong>Quick Links</strong></div>
          <div class="small" style="display:flex;flex-direction:column;gap:4px;">
            <span style="cursor:pointer;" data-link="home">Home</span>
            <span style="cursor:pointer;" data-link="services">Services</span>
            <span style="cursor:pointer;" data-link="about">About</span>
            <span style="cursor:pointer;" data-link="contact">Contact</span>
          </div>
        </div>
        <div style="flex:1;min-width:220px;">
          <div><strong>Contact</strong></div>
          <div class="small">support@cloudsite.demo</div>
          <div class="small">+1 (555) 123-4567</div>
        </div>
      </div>
      <div style="margin-top:18px;">&copy; ${new Date().getFullYear()} CloudSite Demo. All rights simulated.</div>
    `;
    // link handlers
    setTimeout(() => {
      f.querySelectorAll("[data-link]").forEach((el) => {
        el.addEventListener("click", () => {
          state.current = el.dataset.link;
          render();
          window.scrollTo({ top: 0, behavior: "smooth" });
        });
      });
    }, 10);
    return f;
  };

  // Global state
  const state = {
    current: "home" // home, about, services, contact, login
  };

  // Main render
  const render = () => {
    const app = qs("#app");
    app.innerHTML = "";
    app.appendChild(renderNavbar());

    let content;
    switch (state.current) {
      case "about":
        content = renderAbout();
        break;
      case "services":
        content = renderServices();
        break;
      case "contact":
        content = renderContact();
        break;
      case "login":
        content = renderLogin();
        break;
      default:
        content = renderHome();
    }
    app.appendChild(content);
    app.appendChild(renderFooter());

    // Hook some quick actions
    setTimeout(() => {
      app.querySelectorAll("[data-action]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          const act = e.currentTarget.dataset.action;
          if (act === "explore-services" || act === "see-all-services") {
            state.current = "services";
            render();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }
          if (act === "learn-more") {
            state.current = "about";
            render();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }
        });
      });
    }, 50);
  };

  // Initial boot
  const boot = () => {
    injectStyles();
    // If user was browsing while logged in, preserve theme
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    if (prefersDark && !document.documentElement.getAttribute("data-theme")) {
      document.documentElement.setAttribute("data-theme", "dark");
    }
    render();
  };

  return { boot };
})();

document.addEventListener("DOMContentLoaded", () => {
  APP.boot();
});
