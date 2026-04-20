// Pivot Table Module
const Pivot = {
  initialized: false,
  data: null,

  async init() {
    if (this.initialized && this.data) {
      this.render();
      return;
    }

    document.getElementById('pivot-output').innerHTML = '<div class="loading-overlay"><div class="spinner"></div></div>';

    try {
      this.data = await api.statistics.getPivotData();
      this.initialized = true;
      this.render();

      // Reset button
      document.getElementById('pivot-reset').addEventListener('click', () => this.render());
    } catch (error) {
      document.getElementById('pivot-output').innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">⚠️</div>
          <h3>Lỗi tải dữ liệu Pivot</h3>
          <p>${error.message}</p>
        </div>
      `;
    }
  },

  render() {
    const container = document.getElementById('pivot-output');
    container.innerHTML = '';

    if (!this.data || this.data.length === 0) {
      container.innerHTML = '<div class="empty-state"><h3>Không có dữ liệu</h3></div>';
      return;
    }

    // Use jQuery PivotTable.js
    $(container).pivotUI(this.data, {
      rows: ['productLine'],
      cols: ['orderYear'],
      vals: ['revenue'],
      aggregatorName: 'Sum',
      rendererName: 'Table',
      renderers: $.extend(
        $.pivotUtilities.renderers
      ),
      // Available fields
      hiddenAttributes: [],
      menuLimit: 500,
      unusedAttrsVertical: true,
      showUI: true
    }, true);

    // Style adjustments for dark theme
    setTimeout(() => {
      this.applyDarkTheme();
    }, 100);
  },

  applyDarkTheme() {
    const container = document.getElementById('pivot-output');
    
    // Style all pivot elements
    container.querySelectorAll('select').forEach(sel => {
      sel.style.background = 'var(--bg-input)';
      sel.style.color = 'var(--text-primary)';
      sel.style.border = '1px solid var(--border-color)';
      sel.style.borderRadius = '4px';
      sel.style.padding = '4px 8px';
      sel.style.fontSize = '12px';
    });

    container.querySelectorAll('input').forEach(inp => {
      inp.style.background = 'var(--bg-input)';
      inp.style.color = 'var(--text-primary)';
      inp.style.border = '1px solid var(--border-color)';
      inp.style.borderRadius = '4px';
      inp.style.padding = '4px 8px';
    });

    container.querySelectorAll('.pvtAxisContainer').forEach(el => {
      el.style.background = 'rgba(255,255,255,0.02)';
      el.style.border = '1px solid var(--border-color)';
    });

    container.querySelectorAll('.pvtFilterBox').forEach(el => {
      el.style.background = 'var(--bg-secondary)';
      el.style.border = '1px solid var(--border-color)';
      el.style.color = 'var(--text-primary)';
    });

    container.querySelectorAll('li span.pvtAttr').forEach(el => {
      el.style.background = 'rgba(139, 92, 246, 0.15)';
      el.style.color = 'var(--accent-purple)';
      el.style.border = '1px solid rgba(139, 92, 246, 0.3)';
      el.style.borderRadius = '4px';
      el.style.fontSize = '11px';
      el.style.padding = '3px 8px';
    });
  }
};
