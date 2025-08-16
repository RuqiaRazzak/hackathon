// Global configuration
const API_BASE_URL = window.location.origin;

// DOM Elements with null checks and error handling
const getElement = (id) => {
  const el = document.getElementById(id);
  if (!el) console.error(`Element with ID '${id}' not found`);
  return el;
};

const elements = {
  // Nav elements
  navbarLinks: getElement('navbarLinks'),
  navbarToggle: getElement('navbarToggle'),
  navHome: getElement('navHome'),
  navDashboard: getElement('navDashboard'),
  navSignIn: getElement('navSignIn'),
  navSignUp: getElement('navSignUp'),
  navProfile: getElement('navProfile'),
  navSignOut: getElement('navSignOut'),
  
  // Page elements
  homePage: getElement('homePage'),
  authPage: getElement('authPage'),
  dashboardPage: getElement('dashboardPage'),
  profileFormPage: getElement('profileFormPage'),
  profileViewPage: getElement('profileViewPage'),
  
  // Auth elements
  signinForm: getElement('signinForm'),
  signupForm: getElement('signupForm'),
  signinFormElement: getElement('signinFormElement'),
  signupFormElement: getElement('signupFormElement'),
  
  // Profile elements
  profileFormElement: getElement('profileForm'),
  profilesContainer: getElement('profilesContainer'),
  educationFields: getElement('educationFields'),
  experienceFields: getElement('experienceFields'),
  skillsFields: getElement('skillsFields'),
  dashboardUsername: getElement('dashboardUsername'),
  profileFormTitle: getElement('profileFormTitle'),
  createProfileBtn: getElement('createProfileBtn'),
  
  // Form fields
  firstName: getElement('firstName'),
  lastName: getElement('lastName'),
  email: getElement('email'),
  phone: getElement('phone'),
  address: getElement('address'),
  signinUsername: getElement('signinUsername'),
  signinPassword: getElement('signinPassword'),
  signupUsername: getElement('signupUsername'),
  signupEmail: getElement('signupEmail'),
  signupPassword: getElement('signupPassword'),
  
  // Hero buttons
  heroSignIn: getElement('heroSignIn'),
  heroSignUp: getElement('heroSignUp')
};

let currentProfileId = null;
let currentUser = null;

// Utility Functions
const showElement = (element, show = true) => {
  if (element) element.style.display = show ? 'block' : 'none';
};

const showNotification = (message, type = 'success') => {
  const notification = document.createElement('div');
  notification.className = `notification ${type}`;
  notification.innerHTML = `
    <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'exclamation-triangle'}"></i>
    <span>${message}</span>
  `;
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.style.animation = 'fadeOut 0.5s ease-out';
    setTimeout(() => notification.remove(), 500);
  }, 5000);
};

// Auth functions
async function checkAuth() {
  try {
    // Simulate API check with localStorage
    const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
    currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
    if (isAuthenticated && currentUser) {
      showAuthenticatedUI();
      return true;
    }
    showUnauthenticatedUI();
    return false;
  } catch (error) {
    console.error('Auth check failed:', error);
    showUnauthenticatedUI();
    return false;
  }
}

function showAuthenticatedUI() {
  if (elements.dashboardUsername) {
    elements.dashboardUsername.textContent = currentUser.username;
  }
  // Show authenticated nav links
  if (elements.navHome) elements.navHome.classList.add('hidden');
  if (elements.navSignIn) elements.navSignIn.classList.add('hidden');
  if (elements.navSignUp) elements.navSignUp.classList.add('hidden');
  if (elements.navDashboard) elements.navDashboard.classList.remove('hidden');
  if (elements.navProfile) elements.navProfile.classList.remove('hidden');
  if (elements.navSignOut) elements.navSignOut.classList.remove('hidden');
  navigateTo('dashboard');
}

function showUnauthenticatedUI() {
  currentUser = null;
  // Show unauthenticated nav links
  if (elements.navHome) elements.navHome.classList.remove('hidden');
  if (elements.navSignIn) elements.navSignIn.classList.remove('hidden');
  if (elements.navSignUp) elements.navSignUp.classList.remove('hidden');
  if (elements.navDashboard) elements.navDashboard.classList.add('hidden');
  if (elements.navProfile) elements.navProfile.classList.add('hidden');
  if (elements.navSignOut) elements.navSignOut.classList.add('hidden');
  navigateTo('home');
}

async function signOut() {
  try {
    // Simulate API sign out
    localStorage.setItem('isAuthenticated', 'false');
    localStorage.removeItem('currentUser');
    showUnauthenticatedUI();
    resetForm();
    if (elements.profilesContainer) {
      elements.profilesContainer.innerHTML = '';
    }
    showNotification('Logged out successfully');
  } catch (error) {
    console.error('Sign out failed:', error);
    showNotification('Failed to sign out', 'error');
  }
}

// Profile functions
async function loadProfiles() {
  try {
    showNotification('Loading profiles...', 'warning');
    // Simulate API call with localStorage
    const profiles = JSON.parse(localStorage.getItem('profiles')) || [];
    renderProfiles(profiles);
  } catch (error) {
    console.error('Error loading profiles:', error);
    showNotification('Failed to load profiles', 'error');
  }
}

function renderProfiles(profiles) {
  if (!elements.profilesContainer) return;
  
  elements.profilesContainer.innerHTML = '';
  
  if (!profiles || !profiles.length) {
    elements.profilesContainer.innerHTML = '<p class="no-profiles">No profiles found. Create your first profile!</p>';
    return;
  }
  
  profiles.forEach((profile, index) => {
    const profileCard = document.createElement('div');
    profileCard.className = 'profile-card';
    profileCard.innerHTML = createProfileHTML(profile, index);
    elements.profilesContainer.appendChild(profileCard);
  });
}

function createProfileHTML(profile, index) {
  if (!profile) return '';
  
  const formatDate = (dateString) => {
    if (!dateString) return 'Present';
    try {
      const date = new Date(dateString);
      return isNaN(date) ? 'Invalid date' : date.toLocaleDateString();
    } catch {
      return 'Invalid date';
    }
  };

  const educationHtml = profile.education?.length ? `
    <div class="profile-section">
      <h4><i class="fas fa-graduation-cap"></i> Education</h4>
      <ul>
        ${profile.education.map(edu => `
          <li>
            <strong>${edu.degree || 'Not specified'}</strong> in ${edu.fieldOfStudy || 'Not specified'} 
            at ${edu.institution || 'Not specified'} 
            (${edu.startYear || '?'}-${edu.endYear || '?'})
          </li>
        `).join('')}
      </ul>
    </div>
  ` : '';

  const experienceHtml = profile.experience?.length ? `
    <div class="profile-section">
      <h4><i class="fas fa-briefcase"></i> Experience</h4>
      <ul>
        ${profile.experience.map(exp => `
          <li>
            <strong>${exp.position || 'Not specified'}</strong> at ${exp.company || 'Not specified'} 
            (${formatDate(exp.startDate)} - ${formatDate(exp.endDate)})
            ${exp.description ? `<p class="description">${exp.description}</p>` : ''}
          </li>
        `).join('')}
      </ul>
    </div>
  ` : '';

  const skillsHtml = profile.skills?.length ? `
    <div class="profile-section">
      <h4><i class="fas fa-code"></i> Skills</h4>
      <div class="skills-list">
        ${profile.skills.map(skill => `
          <span class="skill-tag">${skill}</span>
        `).join('')}
      </div>
    </div>
  ` : '';

  return `
    <div class="profile-header">
      <h3>${profile.firstName || ''} ${profile.lastName || ''}</h3>
      <div class="profile-contact">
        ${profile.email ? `<p><i class="fas fa-envelope"></i> ${profile.email}</p>` : ''}
        ${profile.phone ? `<p><i class="fas fa-phone"></i> ${profile.phone}</p>` : ''}
        ${profile.address ? `<p><i class="fas fa-map-marker-alt"></i> ${profile.address}</p>` : ''}
      </div>
    </div>
    ${educationHtml}
    ${experienceHtml}
    ${skillsHtml}
    <div class="profile-actions">
      <button class="btn-primary btn-sm" onclick="viewProfile(${index})">
        <i class="fas fa-eye"></i> View
      </button>
      <button class="btn-warning btn-sm" onclick="editProfile(${index})">
        <i class="fas fa-edit"></i> Edit
      </button>
      <button class="btn-danger btn-sm" onclick="deleteProfile(${index})">
        <i class="fas fa-trash"></i> Delete
      </button>
    </div>
  `;
}

// Form handling functions
function handleFormSubmit(e) {
  e.preventDefault();
  saveProfile();
}

async function saveProfile() {
  const profileData = collectFormData();
  
  // Basic validation
  if (!profileData.firstName || !profileData.lastName || !profileData.email) {
    showNotification('First name, last name, and email are required', 'error');
    return;
  }

  try {
    let profiles = JSON.parse(localStorage.getItem('profiles')) || [];
    if (currentProfileId !== null) {
      profiles[currentProfileId] = profileData;
    } else {
      profiles.push(profileData);
    }
    localStorage.setItem('profiles', JSON.stringify(profiles));
    resetForm();
    await loadProfiles();
    navigateTo('dashboard');
    showNotification(
      currentProfileId !== null ? 'Profile updated successfully!' : 'Profile created successfully!'
    );
    currentProfileId = null;
  } catch (error) {
    console.error('Error saving profile:', error);
    showNotification(error.message, 'error');
  }
}

function collectFormData() {
  return {
    firstName: elements.firstName?.value || '',
    lastName: elements.lastName?.value || '',
    email: elements.email?.value || '',
    phone: elements.phone?.value || '',
    address: elements.address?.value || '',
    education: collectEducationData(),
    experience: collectExperienceData(),
    skills: collectSkillsData()
  };
}

function collectEducationData() {
  if (!elements.educationFields) return [];
  
  return Array.from(elements.educationFields.querySelectorAll('.education-entry')).map(entry => ({
    institution: entry.querySelector('.institution')?.value || '',
    degree: entry.querySelector('.degree')?.value || '',
    fieldOfStudy: entry.querySelector('.fieldOfStudy')?.value || '',
    startYear: parseInt(entry.querySelector('.startYear')?.value) || 0,
    endYear: parseInt(entry.querySelector('.endYear')?.value) || 0
  }));
}

function collectExperienceData() {
  if (!elements.experienceFields) return [];
  
  return Array.from(elements.experienceFields.querySelectorAll('.experience-entry')).map(entry => ({
    company: entry.querySelector('.company')?.value || '',
    position: entry.querySelector('.position')?.value || '',
    startDate: entry.querySelector('.startDate')?.value || '',
    endDate: entry.querySelector('.endDate')?.value || '',
    description: entry.querySelector('.description')?.value || ''
  }));
}

function collectSkillsData() {
  if (!elements.skillsFields) return [];
  
  return Array.from(elements.skillsFields.querySelectorAll('.skill'))
    .map(input => input?.value.trim())
    .filter(skill => skill);
}

async function handleSignin(e) {
  e.preventDefault();
  const username = elements.signinUsername?.value;
  const password = elements.signinPassword?.value;
  
  if (!username || !password) {
    showNotification('Username and password are required', 'error');
    return;
  }

  try {
    // Simulate API sign in with localStorage
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(u => u.username === username && u.password === password);
    if (user) {
      currentUser = { username };
      localStorage.setItem('isAuthenticated', 'true');
      localStorage.setItem('currentUser', JSON.stringify(currentUser));
      showAuthenticatedUI();
      showNotification('Logged in successfully');
    } else {
      throw new Error('Invalid credentials');
    }
  } catch (error) {
    console.error('Sign in error:', error);
    showNotification(error.message, 'error');
  }
}

async function handleSignup(e) {
  e.preventDefault();
  const username = elements.signupUsername?.value;
  const email = elements.signupEmail?.value;
  const password = elements.signupPassword?.value;
  
  if (!username || !email || !password) {
    showNotification('All fields are required', 'error');
    return;
  }

  try {
    // Simulate API sign up with localStorage
    let users = JSON.parse(localStorage.getItem('users')) || [];
    if (users.find(u => u.username === username)) {
      throw new Error('Username already exists');
    }
    users.push({ username, email, password });
    localStorage.setItem('users', JSON.stringify(users));
    currentUser = { username };
    localStorage.setItem('isAuthenticated', 'true');
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    showAuthenticatedUI();
    showNotification('Account created successfully');
  } catch (error) {
    console.error('Sign up error:', error);
    showNotification(error.message, 'error');
  }
}

function resetForm() {
  if (elements.profileFormElement) elements.profileFormElement.reset();
  
  if (elements.educationFields) {
    elements.educationFields.innerHTML = '';
    addEducation();
  }
  
  if (elements.experienceFields) {
    elements.experienceFields.innerHTML = '';
    addExperience();
  }
  
  if (elements.skillsFields) {
    elements.skillsFields.innerHTML = '';
    addSkill();
  }
  
  currentProfileId = null;
  elements.profileFormTitle.textContent = 'Create Profile';
}

function addEducation(eduData = {}) {
  if (!elements.educationFields) return;
  
  const div = document.createElement('div');
  div.className = 'education-entry';
  div.innerHTML = `
    <div class="form-row">
      <div class="form-group">
        <label>Institution</label>
        <input type="text" class="institution" value="${eduData.institution || ''}" required>
      </div>
      <div class="form-group">
        <label>Degree</label>
        <input type="text" class="degree" value="${eduData.degree || ''}" required>
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>Field of Study</label>
        <input type="text" class="fieldOfStudy" value="${eduData.fieldOfStudy || ''}" required>
      </div>
      <div class="form-group">
        <label>Start Year</label>
        <input type="number" class="startYear" value="${eduData.startYear || ''}" required>
      </div>
      <div class="form-group">
        <label>End Year</label>
        <input type="number" class="endYear" value="${eduData.endYear || ''}">
      </div>
    </div>
    <button type="button" class="btn-danger btn-sm" onclick="removeEducation(this)">
      <i class="fas fa-trash"></i> Remove
    </button>
  `;
  elements.educationFields.appendChild(div);
}

function removeEducation(button) {
  const entries = document.querySelectorAll('.education-entry');
  if (entries.length > 1) {
    button.parentElement.remove();
  } else {
    showNotification('You need at least one education entry', 'warning');
  }
}

function addExperience(expData = {}) {
  if (!elements.experienceFields) return;
  
  const div = document.createElement('div');
  div.className = 'experience-entry';
  div.innerHTML = `
    <div class="form-row">
      <div class="form-group">
        <label>Company</label>
        <input type="text" class="company" value="${expData.company || ''}" required>
      </div>
      <div class="form-group">
        <label>Position</label>
        <input type="text" class="position" value="${expData.position || ''}" required>
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>Start Date</label>
        <input type="date" class="startDate" value="${expData.startDate || ''}" required>
      </div>
      <div class="form-group">
        <label>End Date</label>
        <input type="date" class="endDate" value="${expData.endDate || ''}">
        <small>Leave empty if current position</small>
      </div>
    </div>
    <div class="form-group">
      <label>Description</label>
      <textarea class="description" rows="3">${expData.description || ''}</textarea>
    </div>
    <button type="button" class="btn-danger btn-sm" onclick="removeExperience(this)">
      <i class="fas fa-trash"></i> Remove
    </button>
  `;
  elements.experienceFields.appendChild(div);
}

function removeExperience(button) {
  const entries = document.querySelectorAll('.experience-entry');
  if (entries.length > 1) {
    button.parentElement.remove();
  } else {
    showNotification('You need at least one experience entry', 'warning');
  }
}

function addSkill(skill = '') {
  if (!elements.skillsFields) return;
  
  const div = document.createElement('div');
  div.className = 'skill-entry';
  div.innerHTML = `
    <div class="form-row">
      <div class="form-group">
        <input type="text" class="skill" value="${skill || ''}" placeholder="Enter a skill">
      </div>
      <button type="button" class="btn-danger btn-sm" onclick="removeSkill(this)">
        <i class="fas fa-trash"></i>
      </button>
    </div>
  `;
  elements.skillsFields.appendChild(div);
}

function removeSkill(button) {
  const entries = document.querySelectorAll('.skill-entry');
  if (entries.length > 1) {
    button.parentElement.parentElement.remove();
  } else {
    showNotification('You need at least one skill', 'warning');
  }
}

// Navigation functions
function navigateTo(page) {
  // Hide all pages first
  showElement(elements.homePage, false);
  showElement(elements.authPage, false);
  showElement(elements.dashboardPage, false);
  showElement(elements.profileFormPage, false);
  showElement(elements.profileViewPage, false);
  
  // Show the requested page
  switch (page) {
    case 'home':
      showElement(elements.homePage);
      break;
    case 'auth':
      showElement(elements.authPage);
      showElement(elements.signinForm, true);
      showElement(elements.signupForm, false);
      break;
    case 'dashboard':
      showElement(elements.dashboardPage);
      if (currentUser) loadProfiles();
      break;
    case 'profileForm':
      showElement(elements.profileFormPage);
      break;
    case 'profileView':
      showElement(elements.profileViewPage);
      break;
    default:
      showElement(elements.homePage);
  }
  
  // Update navigation active states
  updateNavActiveState(page);
  if (elements.navbarLinks) {
    elements.navbarLinks.classList.remove('active');
  }
}

function updateNavActiveState(page) {
  // Reset all nav items
  if (elements.navHome) elements.navHome.classList.remove('active');
  if (elements.navDashboard) elements.navDashboard.classList.remove('active');
  if (elements.navProfile) elements.navProfile.classList.remove('active');
  
  // Set active state for current page
  switch (page) {
    case 'home':
      if (elements.navHome) elements.navHome.classList.add('active');
      break;
    case 'dashboard':
      if (elements.navDashboard) elements.navDashboard.classList.add('active');
      break;
    case 'profileView':
    case 'profileForm':
      if (elements.navProfile) elements.navProfile.classList.add('active');
      break;
  }
}

function toggleAuthForms() {
  if (!elements.signinForm || !elements.signupForm) return;
  
  const showSignIn = elements.signinForm.style.display !== 'none';
  showElement(elements.signinForm, !showSignIn);
  showElement(elements.signupForm, showSignIn);
}

// Profile CRUD operations
async function editProfile(index) {
  try {
    const profiles = JSON.parse(localStorage.getItem('profiles')) || [];
    const profile = profiles[index];
    
    if (!profile) {
      throw new Error('Profile not found');
    }
    
    // Populate form fields
    if (elements.firstName) elements.firstName.value = profile.firstName || '';
    if (elements.lastName) elements.lastName.value = profile.lastName || '';
    if (elements.email) elements.email.value = profile.email || '';
    if (elements.phone) elements.phone.value = profile.phone || '';
    if (elements.address) elements.address.value = profile.address || '';
    
    // Clear and populate education fields
    if (elements.educationFields) {
      elements.educationFields.innerHTML = '';
      if (profile.education && profile.education.length) {
        profile.education.forEach(edu => addEducation(edu));
      } else {
        addEducation();
      }
    }
    
    // Clear and populate experience fields
    if (elements.experienceFields) {
      elements.experienceFields.innerHTML = '';
      if (profile.experience && profile.experience.length) {
        profile.experience.forEach(exp => addExperience(exp));
      } else {
        addExperience();
      }
    }
    
    // Clear and populate skills fields
    if (elements.skillsFields) {
      elements.skillsFields.innerHTML = '';
      if (profile.skills && profile.skills.length) {
        profile.skills.forEach(skill => addSkill(skill));
      } else {
        addSkill();
      }
    }
    
    currentProfileId = index;
    elements.profileFormTitle.textContent = 'Edit Profile';
    navigateTo('profileForm');
  } catch (error) {
    console.error('Error editing profile:', error);
    showNotification('Failed to load profile for editing', 'error');
  }
}

async function viewProfile(index) {
  try {
    const profiles = JSON.parse(localStorage.getItem('profiles')) || [];
    const profile = profiles[index];
    
    if (!profile) {
      throw new Error('Profile not found');
    }
    
    const profileDetails = getElement('profileDetails');
    if (profileDetails) {
      profileDetails.innerHTML = createProfileHTML(profile, index);
    }
    
    navigateTo('profileView');
  } catch (error) {
    console.error('Error viewing profile:', error);
    showNotification('Failed to load profile', 'error');
  }
}

async function deleteProfile(index) {
  if (!confirm('Are you sure you want to delete this profile?')) return;
  
  try {
    let profiles = JSON.parse(localStorage.getItem('profiles')) || [];
    profiles.splice(index, 1);
    localStorage.setItem('profiles', JSON.stringify(profiles));
    showNotification('Profile deleted successfully');
    loadProfiles();
  } catch (error) {
    console.error('Error deleting profile:', error);
    showNotification('Failed to delete profile', 'error');
  }
}

// Event Listeners
function initializeEventListeners() {
  // Navigation
  if (elements.navHome) elements.navHome.addEventListener('click', (e) => { e.preventDefault(); navigateTo('home'); });
  if (elements.navDashboard) elements.navDashboard.addEventListener('click', (e) => { e.preventDefault(); navigateTo('dashboard'); });
  if (elements.navSignIn) elements.navSignIn.addEventListener('click', (e) => { e.preventDefault(); navigateTo('auth'); });
  if (elements.navSignUp) elements.navSignUp.addEventListener('click', (e) => { e.preventDefault(); navigateTo('auth'); toggleAuthForms(); });
  if (elements.navProfile) elements.navProfile.addEventListener('click', (e) => { 
    e.preventDefault(); 
    const profiles = JSON.parse(localStorage.getItem('profiles')) || [];
    if (profiles.length) viewProfile(0); // Show first profile
  });
  if (elements.navSignOut) elements.navSignOut.addEventListener('click', (e) => { e.preventDefault(); signOut(); });
  
  // Hero buttons
  if (elements.heroSignIn) elements.heroSignIn.addEventListener('click', () => navigateTo('auth'));
  if (elements.heroSignUp) elements.heroSignUp.addEventListener('click', () => {
    navigateTo('auth');
    toggleAuthForms();
  });
  
  // Auth forms
  if (elements.signinFormElement) elements.signinFormElement.addEventListener('submit', handleSignin);
  if (elements.signupFormElement) elements.signupFormElement.addEventListener('submit', handleSignup);
  
  // Profile form
  if (elements.profileFormElement) {
    elements.profileFormElement.addEventListener('submit', handleFormSubmit);
  }
  
  // Toggle between sign in and sign up
  const authToggleLinks = document.querySelectorAll('.auth-switch');
  authToggleLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      toggleAuthForms();
    });
  });
  
  // Create profile button
  if (elements.createProfileBtn) {
    elements.createProfileBtn.addEventListener('click', () => {
      resetForm();
      navigateTo('profileForm');
    });
  }
  
  // Mobile menu toggle
  if (elements.navbarToggle) {
    elements.navbarToggle.addEventListener('click', () => {
      if (elements.navbarLinks) {
        elements.navbarLinks.classList.toggle('active');
      }
    });
  }
}

// Initialize the application
async function init() {
  initializeEventListeners();
  await checkAuth();
  
  // Add initial form fields
  addEducation();
  addExperience();
  addSkill();
}

// Start the application when DOM is loaded
document.addEventListener('DOMContentLoaded', init);

// Expose global functions
window.addEducation = addEducation;
window.removeEducation = removeEducation;
window.addExperience = addExperience;
window.removeExperience = removeExperience;
window.addSkill = addSkill;
window.removeSkill = removeSkill;
window.editProfile = editProfile;
window.viewProfile = viewProfile;
window.deleteProfile = deleteProfile;
window.resetForm = resetForm;