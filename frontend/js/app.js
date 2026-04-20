// App Module - Main application controller
const App = {
  currentPage: 'dashboard',

  init() {
    this.bindNavigation();
    this.bindDetailPanel();
    Chatbot.init();
    Dashboard.init();
  },

  bindNavigation() {
    document.querySelectorAll('.nav-item[data-page]').forEach(item => {
      item.addEventListener('click', (e) => {
        const page = e.currentTarget.dataset.page;
        this.navigateTo(page);
      });
    });
  },

  navigateTo(page) {
    if (this.currentPage === page) return;
    this.currentPage = page;

    // Update nav active state
    document.querySelectorAll('.nav-item').forEach(item => {
      item.classList.toggle('active', item.dataset.page === page);
    });

    // Show/hide sections
    document.querySelectorAll('.section').forEach(section => {
      section.classList.remove('active');
    });

    const target = document.getElementById('page-' + page);
    if (target) {
      target.classList.add('active');
    }

    // Initialize page content
    switch (page) {
      case 'dashboard':
        Dashboard.init();
        break;
      case 'search-customers':
        Search.initCustomers();
        break;
      case 'search-products':
        Search.initProducts();
        break;
      case 'search-orders':
        Search.initOrders();
        break;
      case 'charts':
        Charts.init();
        break;
      case 'pivot':
        Pivot.init();
        break;
    }

    // Scroll to top
    window.scrollTo(0, 0);
  },

  // Detail Panel
  bindDetailPanel() {
    document.getElementById('detail-close').addEventListener('click', () => this.closeDetailPanel());
    document.getElementById('detail-overlay').addEventListener('click', () => this.closeDetailPanel());
    
    // ESC key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.closeDetailPanel();
    });
  },

  openDetailPanel() {
    document.getElementById('detail-panel').classList.add('open');
    document.getElementById('detail-overlay').classList.add('open');
    document.body.style.overflow = 'hidden';
  },

  closeDetailPanel() {
    document.getElementById('detail-panel').classList.remove('open');
    document.getElementById('detail-overlay').classList.remove('open');
    document.body.style.overflow = '';
  }
};

// Start application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
