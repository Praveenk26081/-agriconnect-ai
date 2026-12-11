/**
 * Zero-dependency catalog metadata for 320 Selenium E2E test cases (E2E-001 .. E2E-320).
 */

const PROTECTED_ROUTES = [
  'dashboard', 'farmer', 'marketplace', 'labour', 'community',
  'ai', 'govt', 'admin', 'profile', 'settings', 'id-card',
];

const REGISTER_ROLES = [
  'Farmer', 'Labourer', 'Buyer', 'Trader', 'Agro Seller',
  'Expert', 'Vet', 'Machinery', 'Logistics',
];

const DEMO_ROLES = [
  { label: 'Farmer', ctx: 'farmer', isAdmin: false },
  { label: 'Labour', ctx: 'labour', isAdmin: false },
  { label: 'Buyer', ctx: 'buyer', isAdmin: false },
  { label: 'Trader', ctx: 'trader', isAdmin: false },
  { label: 'Seller', ctx: 'seller', isAdmin: false },
  { label: 'Expert', ctx: 'agriculture expert', isAdmin: false },
  { label: 'Vet', ctx: 'veterinarian', isAdmin: false },
  { label: 'Machinery', ctx: 'equipment owner', isAdmin: false },
  { label: 'Logistics', ctx: 'transport provider', isAdmin: false },
  { label: 'Admin', ctx: 'admin', isAdmin: true },
];

const SIDEBAR_MODULES = [
  { label: 'Home Dashboard', path: '/dashboard' },
  { label: 'My Farm & Crops', path: '/farmer' },
  { label: 'AI Farm Copilot', path: '/ai' },
  { label: 'Agri Marketplace', path: '/marketplace' },
  { label: 'Labour & Machinery', path: '/labour' },
  { label: 'Government Schemes', path: '/govt' },
  { label: 'Farmer Community', path: '/community' },
  { label: 'Digital Agri ID', path: '/id-card' },
  { label: 'Admin Control', path: '/admin' },
  { label: 'Profile & Settings', path: '/profile' },
];

const VERIFY_IDS = [
  'AC-FAR-ERD-000001', 'AC-LAB-ERD-000002', 'AC-BUY-ERD-000003',
  'AC-TRD-ERD-000004', 'AC-SEL-ERD-000005', 'AC-EXP-ERD-000006',
  'AC-VET-ERD-000007', 'AC-EQP-ERD-000008', 'AC-TRP-ERD-000009',
  'AC-ADM-ERD-000010',
];

const CROP_STAGES = [
  'Seed / Sowing', 'Germination', 'Vegetative Growth',
  'Flowering', 'Fruit/Grain Development', 'Harvest Ready',
];

const MARKET_SEARCHES = ['Sharbati', 'Tomato', 'Basmati', 'Organic', 'Punjab', 'Wheat'];
const AI_TABS = ['Copilot', 'Disease Scanner', 'Crop Recommender', 'Yield Predictor', 'Voice Assistant'];
const GOVT_TABS = ['Schemes', 'Eligibility', 'PM-Kisan'];
const FARMER_CHECKS = ['Sharbati Wheat', 'Basmati Rice', 'Expense', 'Yield', 'Crop', 'Farm', 'Sowing', 'Harvest'];
const LABOUR_TABS = ['Workers', 'Jobs', 'Equipment', 'Applications'];
const COMMUNITY_TABS = ['Feed', 'Stories', 'Experts', 'Chat'];
const SETTINGS_TABS = ['Profile', 'Farm', 'Preferences', 'Security', 'Card'];
const RESPONSIVE_ROUTES = ['dashboard', 'marketplace', 'ai', 'govt', 'community'];

export function getSeleniumCatalogMetadata() {
  const meta = [];
  const add = (suite, name, file, expected) => {
    meta.push({
      id: `E2E-${String(meta.length + 1).padStart(3, '0')}`,
      suite,
      name,
      file: `e2e-tests/suites/${file}`,
      expected,
    });
  };

  // 1. Landing Page (20)
  add('LandingPage', 'Live GitHub Pages root URL returns AgriConnect AI title', '01_landing.test.js', 'Page title includes AgriConnect AI');
  add('LandingPage', 'Landing URL uses HTTPS GitHub Pages domain (never localhost)', '01_landing.test.js', 'URL host is non-localhost');
  add('LandingPage', 'Landing header brand logo and text render', '01_landing.test.js', 'AgriConnect AI brand visible');
  add('LandingPage', 'Landing header Sign In CTA is visible and clickable', '01_landing.test.js', 'Sign In link visible');
  add('LandingPage', 'Landing header Get Started Free CTA is visible and clickable', '01_landing.test.js', 'Get Started Free link visible');
  add('LandingPage', 'Hero ecosystem badge renders', '01_landing.test.js', 'Next-Gen Enterprise Agricultural Ecosystem badge visible');
  add('LandingPage', 'Hero headline renders Empowering Farmers', '01_landing.test.js', 'Hero H1 text verified');
  add('LandingPage', 'Hero subheadline describes AgriConnect platform', '01_landing.test.js', 'Hero description paragraph visible');
  add('LandingPage', 'Explore Live Dashboard CTA button renders', '01_landing.test.js', 'Explore Live Dashboard button visible');
  add('LandingPage', 'Try AI Plant Vision CTA button renders', '01_landing.test.js', 'Try AI Plant Vision button visible');
  for (const metric of ['Registered Farmers', 'AI Crop Scans', 'Trade Volume', 'Govt Schemes']) {
    add('LandingPage', `Landing metric card "${metric}" renders`, '01_landing.test.js', `${metric} KPI card visible`);
  }
  for (const role of ['Farmer', 'Buyer & Trader', 'Labourer', 'Agri Expert', 'Admin']) {
    add('LandingPage', `Stakeholder role card "${role}" renders on Landing page`, '01_landing.test.js', `${role} role card visible`);
  }
  add('LandingPage', 'Landing footer copyright text renders', '01_landing.test.js', 'Footer copyright visible');

  // 2. Auth, Redirects, Register & 10-Role RBAC (75)
  for (const route of PROTECTED_ROUTES) {
    add('AuthAndRBAC', `Unauthenticated visit to /${route} redirects to /auth/login`, '02_auth_rbac.test.js', 'ProtectedRoute redirects to /auth/login');
  }
  add('AuthAndRBAC', 'Sign In link from Landing navigates to /auth/login', '02_auth_rbac.test.js', 'URL contains /auth/login');
  add('AuthAndRBAC', 'Login page renders Google OAuth button and Email/Password inputs', '02_auth_rbac.test.js', 'Login form elements visible');
  add('AuthAndRBAC', 'Forgot Password page loads and accepts email reset input', '02_auth_rbac.test.js', 'Reset confirmation renders');
  add('AuthAndRBAC', 'Register page loads with Join AgriConnect AI heading', '02_auth_rbac.test.js', 'Register heading visible');
  add('AuthAndRBAC', 'Register page renders Full Name, Email, Phone, Password fields', '02_auth_rbac.test.js', 'Registration form inputs visible');
  for (const rRole of REGISTER_ROLES) {
    add('AuthAndRBAC', `Register role button "${rRole}" is clickable and highlights`, '02_auth_rbac.test.js', `${rRole} role button selected`);
    add('AuthAndRBAC', `Register role "${rRole}" displays role-specific form controls`, '02_auth_rbac.test.js', `${rRole} dynamic fields rendered`);
  }
  for (const dr of DEMO_ROLES) {
    add('AuthAndRBAC', `1-click Demo "${dr.label}" login authenticates to /dashboard`, '02_auth_rbac.test.js', `Redirects to /dashboard as ${dr.label}`);
    add('AuthAndRBAC', `Active role context badge shows "${dr.ctx}" for ${dr.label}`, '02_auth_rbac.test.js', `Current Context displays ${dr.ctx}`);
    add('AuthAndRBAC', `Sidebar Admin Control visibility matches RBAC for ${dr.label}`, '02_auth_rbac.test.js', dr.isAdmin ? 'Admin Control visible' : 'Admin Control hidden');
    add('AuthAndRBAC', `Direct /admin access enforcement for ${dr.label}`, '02_auth_rbac.test.js', dr.isAdmin ? 'Admin console allowed' : 'Access Restricted shown');
  }
  add('AuthAndRBAC', 'Logout clears active user session and returns to public Landing/Login', '02_auth_rbac.test.js', 'agri_active_user removed');

  // 3. Dashboard Navigation & Digital ID Verify Gateway (50)
  add('DashboardNavigation', 'Dashboard displays global search bar', '03_dashboard_nav.test.js', 'Search input visible');
  add('DashboardNavigation', 'Dashboard displays Weather Forecast Card', '03_dashboard_nav.test.js', 'Weather widget rendered');
  add('DashboardNavigation', 'Dashboard displays Digital Twin Map section', '03_dashboard_nav.test.js', 'Digital Twin component rendered');
  add('DashboardNavigation', 'Dashboard displays AI Crop Diary section', '03_dashboard_nav.test.js', 'AI Crop Diary rendered');
  add('DashboardNavigation', 'Dashboard displays Smart IoT Dashboard section', '03_dashboard_nav.test.js', 'IoT telemetry rendered');
  add('DashboardNavigation', 'Dashboard Quick Actions button opens modal', '03_dashboard_nav.test.js', 'Quick Actions modal opens');
  add('DashboardNavigation', 'Dashboard Notifications bell opens drawer', '03_dashboard_nav.test.js', 'Notifications drawer opens');
  for (const stage of CROP_STAGES) {
    add('DashboardNavigation', `Crop lifecycle stage button "${stage}" is interactive`, '03_dashboard_nav.test.js', `${stage} stage selectable`);
  }
  for (const mod of SIDEBAR_MODULES) {
    add('DashboardNavigation', `Sidebar navigation routes Admin to ${mod.label} (${mod.path})`, '03_dashboard_nav.test.js', `URL contains ${mod.path}`);
    add('DashboardNavigation', `Page ${mod.path} renders primary heading and content`, '03_dashboard_nav.test.js', `${mod.label} content visible`);
  }
  add('DashboardNavigation', 'Digital ID Card page displays QR SVG and card metadata', '03_dashboard_nav.test.js', 'QR code SVG rendered');
  add('DashboardNavigation', 'Digital ID Card flip toggle reveals back side', '03_dashboard_nav.test.js', 'Card flip state toggles');
  add('DashboardNavigation', 'Digital ID Card Copy Link button triggers copied confirmation', '03_dashboard_nav.test.js', 'Copy feedback visible');
  for (const vid of VERIFY_IDS) {
    add('DashboardNavigation', `Public QR Verification Gateway loads /verify/${vid}`, '03_dashboard_nav.test.js', `Public ID Verification Gateway renders for ${vid}`);
  }
  for (let i = 0; i < 4; i++) {
    add('DashboardNavigation', `Navbar language switcher option #${i + 1} updates UI language label`, '03_dashboard_nav.test.js', 'Language selector interactive');
  }

  // 4. Marketplace Flows (40)
  add('Marketplace', 'Agri Marketplace page loads with catalog grid', '04_marketplace.test.js', 'Marketplace catalog visible');
  add('Marketplace', 'Certified Organic Sharbati Wheat listing renders with price', '04_marketplace.test.js', 'Wheat card visible');
  add('Marketplace', 'Fresh Harvest Vine Tomatoes listing renders with price', '04_marketplace.test.js', 'Tomatoes card visible');
  add('Marketplace', 'Export Grade Pusa Basmati Rice listing renders', '04_marketplace.test.js', 'Basmati card visible');
  for (const term of MARKET_SEARCHES) {
    add('Marketplace', `Marketplace search query "${term}" updates displayed listings`, '04_marketplace.test.js', `Results filtered for ${term}`);
    add('Marketplace', `Marketplace search clear after "${term}" restores full catalog`, '04_marketplace.test.js', 'Full catalog restored');
  }
  for (let i = 1; i <= 12; i++) {
    add('Marketplace', `Marketplace interactive filter/card action check #${i}`, '04_marketplace.test.js', 'Marketplace UI state consistent');
  }
  for (const method of ['UPI', 'Card', 'COD']) {
    add('Marketplace', `Marketplace checkout payment option "${method}" selectable`, '04_marketplace.test.js', `${method} option selectable`);
  }
  for (let i = 1; i <= 9; i++) {
    add('Marketplace', `Marketplace cart, quantity & order modal flow check #${i}`, '04_marketplace.test.js', 'Order flow UI behaves as expected');
  }

  // 5. AI Copilot, Govt Schemes & Admin Console (50)
  for (const tab of AI_TABS) {
    add('AI_Govt_Admin', `AI module switches to "${tab}" tab`, '05_ai_govt_admin.test.js', `${tab} tab active`);
    add('AI_Govt_Admin', `AI "${tab}" tab renders inputs and action button`, '05_ai_govt_admin.test.js', `${tab} controls visible`);
    add('AI_Govt_Admin', `AI "${tab}" tab executes interactive preview calculation`, '05_ai_govt_admin.test.js', `${tab} outputs rendered`);
  }
  for (let i = 1; i <= 5; i++) {
    add('AI_Govt_Admin', `AI Copilot chat & scan history interaction #${i}`, '05_ai_govt_admin.test.js', 'Copilot state updated');
  }
  for (const tab of GOVT_TABS) {
    add('AI_Govt_Admin', `Govt Portal switches to "${tab}" tab`, '05_ai_govt_admin.test.js', `${tab} tab active`);
    add('AI_Govt_Admin', `Govt "${tab}" tab renders scheme details/wizard inputs`, '05_ai_govt_admin.test.js', `${tab} content rendered`);
    add('AI_Govt_Admin', `Govt "${tab}" tab interactive action produces output`, '05_ai_govt_admin.test.js', `${tab} output verified`);
  }
  for (let i = 1; i <= 6; i++) {
    add('AI_Govt_Admin', `Govt scheme filter & PM-Kisan status check #${i}`, '05_ai_govt_admin.test.js', 'Scheme filtering verified');
  }
  for (const usr of ['Rajesh Patel', 'Anita Sharma', 'Suresh Kumar', 'Dr. Ramesh Verma']) {
    add('AI_Govt_Admin', `Admin Console user directory displays "${usr}"`, '05_ai_govt_admin.test.js', `${usr} row visible`);
  }
  for (let i = 1; i <= 11; i++) {
    add('AI_Govt_Admin', `Admin metrics, user verification & broadcast alert check #${i}`, '05_ai_govt_admin.test.js', 'Admin console action succeeds');
  }

  // 6. Farmer, Labour & Community Modules (45)
  for (const fc of FARMER_CHECKS) {
    add('FarmerLabourCommunity', `Farmer module verifies "${fc}" data and controls`, '06_farmer_labour_community.test.js', `${fc} visible in /farmer`);
  }
  for (let i = 1; i <= 7; i++) {
    add('FarmerLabourCommunity', `Farmer farm/crop/expense interactive workflow #${i}`, '06_farmer_labour_community.test.js', 'Farmer state updated');
  }
  for (const lt of LABOUR_TABS) {
    add('FarmerLabourCommunity', `Labour module switches to "${lt}" tab`, '06_farmer_labour_community.test.js', `${lt} tab rendered`);
    add('FarmerLabourCommunity', `Labour "${lt}" tab displays worker/job/machinery cards`, '06_farmer_labour_community.test.js', `${lt} items visible`);
  }
  for (let i = 1; i <= 7; i++) {
    add('FarmerLabourCommunity', `Labour worker & equipment filter check #${i}`, '06_farmer_labour_community.test.js', 'Labour listings verified');
  }
  for (const ct of COMMUNITY_TABS) {
    add('FarmerLabourCommunity', `Community hub switches to "${ct}" tab`, '06_farmer_labour_community.test.js', `${ct} tab rendered`);
    add('FarmerLabourCommunity', `Community "${ct}" tab displays posts/experts/messages`, '06_farmer_labour_community.test.js', `${ct} content visible`);
  }
  for (let i = 1; i <= 7; i++) {
    add('FarmerLabourCommunity', `Community upvote, comment & expert consultation check #${i}`, '06_farmer_labour_community.test.js', 'Community interaction verified');
  }

  // 7. Settings, Responsive & Security Browser Assertions (45)
  for (const st of SETTINGS_TABS) {
    add('SettingsResponsiveSecurity', `Settings page switches to "${st}" tab`, '07_settings_responsive_security.test.js', `${st} tab active`);
    add('SettingsResponsiveSecurity', `Settings "${st}" tab renders controls and save state`, '07_settings_responsive_security.test.js', `${st} controls interactive`);
  }
  for (let i = 1; i <= 5; i++) {
    add('SettingsResponsiveSecurity', `Settings theme toggle & security modal check #${i}`, '07_settings_responsive_security.test.js', 'Modal/theme state verified');
  }
  for (const route of RESPONSIVE_ROUTES) {
    add('SettingsResponsiveSecurity', `Desktop 1440x900 layout has zero horizontal overflow on /${route}`, '07_settings_responsive_security.test.js', 'scrollWidth <= innerWidth');
    add('SettingsResponsiveSecurity', `Mobile 390x844 layout renders BottomNav and no overflow on /${route}`, '07_settings_responsive_security.test.js', 'Mobile BottomNav visible');
    add('SettingsResponsiveSecurity', `Mobile 390x844 hamburger menu toggles Sidebar on /${route}`, '07_settings_responsive_security.test.js', 'Sidebar drawer toggles');
  }
  for (let i = 1; i <= 15; i++) {
    add('SettingsResponsiveSecurity', `Browser security hygiene check #${i} (XSS escaping, no localhost leaks, zero severe console errors)`, '07_settings_responsive_security.test.js', 'Zero XSS execution, zero localhost URLs, zero severe console errors');
  }

  return meta;
}
