import initialData from '../data/initialData.json';

const DEFAULT_EXPENSE_CATEGORIES = [
  'Food',
  'Rent',
  'Bills & Utilities',
  'Shopping',
  'Travel',
  'Health',
  'Education',
  'Other',
];

const STORAGE_KEYS = {
  INCOME: 'focushub_v1_income',
  EXPENSES: 'focushub_v1_expenses',
  EXPENSE_CATEGORIES: 'focushub_v1_expense_categories',
  LEARNINGS: 'focushub_v1_learnings',
  LENDS: 'focushub_v1_lends',
  USERS: 'focushub_v1_users',
  ROLES: 'focushub_v1_roles',
  ACTIVE_USER: 'focushub_v1_active_user',
  VERSION: 'focushub_v1_schema_v2',
};

/**
 * Storage service providing robust LocalStorage persistence.
 * Starts with clean empty data in Indian Rupees (₹).
 */
export const storageService = {
  init() {
    try {
      const currentVersion = localStorage.getItem(STORAGE_KEYS.VERSION);
      if (!currentVersion) {
        this.resetToDefaults();
      }
      // Ensure categories exist
      if (!localStorage.getItem(STORAGE_KEYS.EXPENSE_CATEGORIES)) {
        localStorage.setItem(
          STORAGE_KEYS.EXPENSE_CATEGORIES,
          JSON.stringify(DEFAULT_EXPENSE_CATEGORIES)
        );
      }
    } catch (e) {
      console.warn('LocalStorage not accessible', e);
    }
  },

  resetToDefaults() {
    try {
      localStorage.setItem(STORAGE_KEYS.INCOME, JSON.stringify([]));
      localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify([]));
      localStorage.setItem(
        STORAGE_KEYS.EXPENSE_CATEGORIES,
        JSON.stringify(DEFAULT_EXPENSE_CATEGORIES)
      );
      localStorage.setItem(STORAGE_KEYS.LEARNINGS, JSON.stringify([]));
      localStorage.setItem(STORAGE_KEYS.LENDS, JSON.stringify([]));
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(initialData.users));
      localStorage.setItem(STORAGE_KEYS.ROLES, JSON.stringify(initialData.roles));
      localStorage.setItem(STORAGE_KEYS.VERSION, 'v2_rupees_clean');
    } catch (e) {
      console.error('Error resetting storage', e);
    }
  },

  getItem(key, fallback = []) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (e) {
      console.error(`Error reading key ${key} from storage:`, e);
      return fallback;
    }
  },

  setItem(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error(`Error writing key ${key} to storage:`, e);
    }
  },

  // Income
  getIncome() {
    return this.getItem(STORAGE_KEYS.INCOME, []);
  },
  saveIncome(data) {
    this.setItem(STORAGE_KEYS.INCOME, data);
  },

  // Expenses
  getExpenses() {
    return this.getItem(STORAGE_KEYS.EXPENSES, []);
  },
  saveExpenses(data) {
    this.setItem(STORAGE_KEYS.EXPENSES, data);
  },

  // Expense Categories
  getExpenseCategories() {
    return this.getItem(STORAGE_KEYS.EXPENSE_CATEGORIES, DEFAULT_EXPENSE_CATEGORIES);
  },
  saveExpenseCategories(data) {
    this.setItem(STORAGE_KEYS.EXPENSE_CATEGORIES, data);
  },

  // Learnings
  getLearnings() {
    return this.getItem(STORAGE_KEYS.LEARNINGS, []);
  },
  saveLearnings(data) {
    this.setItem(STORAGE_KEYS.LEARNINGS, data);
  },

  // Lends (money lent to others)
  getLends() {
    return this.getItem(STORAGE_KEYS.LENDS, []);
  },
  saveLends(data) {
    this.setItem(STORAGE_KEYS.LENDS, data);
  },

  // Users
  getUsers() {
    return this.getItem(STORAGE_KEYS.USERS, initialData.users);
  },
  saveUsers(data) {
    this.setItem(STORAGE_KEYS.USERS, data);
  },

  // Roles
  getRoles() {
    return this.getItem(STORAGE_KEYS.ROLES, initialData.roles);
  },
  saveRoles(data) {
    this.setItem(STORAGE_KEYS.ROLES, data);
  },

  // Active User / Session
  getActiveUser() {
    // No session by default — the app opens on the Login page
    return this.getItem(STORAGE_KEYS.ACTIVE_USER, null);
  },
  setActiveUser(user) {
    this.setItem(STORAGE_KEYS.ACTIVE_USER, user);
  },
  clearActiveUser() {
    try {
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_USER);
    } catch (e) {
      console.error('Error clearing active user:', e);
    }
  },

  // -------------------------------------------------------------
  // JSON BACKUP & RESTORE (FOR MULTI-DEVICE DATA TRANSFER)
  // -------------------------------------------------------------
  exportBackup() {
    const backupData = {
      app: 'FocusHub V1',
      version: '1.0',
      exportedAt: new Date().toISOString(),
      income: this.getIncome(),
      expenses: this.getExpenses(),
      expenseCategories: this.getExpenseCategories(),
      learnings: this.getLearnings(),
      lends: this.getLends(),
      users: this.getUsers(),
      roles: this.getRoles(),
    };
    const jsonBlob = new Blob([JSON.stringify(backupData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(jsonBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `focushub_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    return backupData;
  },

  importBackup(backupData) {
    if (!backupData || typeof backupData !== 'object') {
      throw new Error('Invalid JSON file. Please provide a valid FocusHub backup.');
    }
    if (Array.isArray(backupData.income)) this.saveIncome(backupData.income);
    if (Array.isArray(backupData.expenses)) this.saveExpenses(backupData.expenses);
    if (Array.isArray(backupData.expenseCategories))
      this.saveExpenseCategories(backupData.expenseCategories);
    if (Array.isArray(backupData.learnings)) this.saveLearnings(backupData.learnings);
    if (Array.isArray(backupData.lends)) this.saveLends(backupData.lends);
    if (Array.isArray(backupData.users)) this.saveUsers(backupData.users);
    if (Array.isArray(backupData.roles)) this.saveRoles(backupData.roles);
    return true;
  },
};

// Initialize
storageService.init();
