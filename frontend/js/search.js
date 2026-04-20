// Search Module - Customer, Product, Order search
const Search = {
  initialized: { customers: false, products: false, orders: false },

  // === CUSTOMERS ===
  async initCustomers() {
    if (this.initialized.customers) return;
    
    // Load countries for filter
    try {
      const countries = await api.customers.getCountries();
      const select = document.getElementById('customer-country');
      countries.forEach(c => {
        const opt = document.createElement('option');
        opt.value = c;
        opt.textContent = c;
        select.appendChild(opt);
      });
    } catch (e) { console.error(e); }

    // Bind events
    document.getElementById('customer-search-btn').addEventListener('click', () => this.searchCustomers());
    document.getElementById('customer-search').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this.searchCustomers();
    });

    this.initialized.customers = true;
    this.searchCustomers();
  },

  async searchCustomers(page = 1) {
    const tbody = document.getElementById('customer-table-body');
    tbody.innerHTML = '<tr><td colspan="8" class="loading-overlay"><div class="spinner"></div></td></tr>';

    try {
      const params = {
        page,
        limit: 15,
        search: document.getElementById('customer-search').value,
        country: document.getElementById('customer-country').value,
        minCredit: document.getElementById('customer-min-credit').value,
        maxCredit: document.getElementById('customer-max-credit').value
      };

      const result = await api.customers.getAll(params);
      
      if (result.data.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8"><div class="empty-state">
          <div class="empty-state-icon">🔍</div>
          <h3>Không tìm thấy kết quả</h3>
          <p>Thử tìm với từ khóa khác</p>
        </div></td></tr>`;
        return;
      }

      tbody.innerHTML = result.data.map(c => `
        <tr>
          <td><strong>${c.customerNumber}</strong></td>
          <td>${c.customerName}</td>
          <td>${c.contactFirstName} ${c.contactLastName}</td>
          <td>${c.phone}</td>
          <td>${c.country}</td>
          <td class="money">${utils.formatCurrency(c.creditLimit)}</td>
          <td>${c.salesRep ? `${c.salesRep.firstName} ${c.salesRep.lastName}` : '—'}</td>
          <td><button class="btn btn-sm btn-secondary" onclick="Search.viewCustomer(${c.customerNumber})">Chi tiết</button></td>
        </tr>
      `).join('');

      this.renderPagination('customer-pagination', result.pagination, (p) => this.searchCustomers(p));
    } catch (error) {
      tbody.innerHTML = `<tr><td colspan="8"><div class="empty-state">
        <div class="empty-state-icon">⚠️</div>
        <h3>Lỗi tải dữ liệu</h3>
        <p>${error.message}</p>
      </div></td></tr>`;
    }
  },

  async viewCustomer(id) {
    try {
      const customer = await api.customers.getById(id);
      const body = document.getElementById('detail-body');
      
      let ordersHtml = '';
      if (customer.orders && customer.orders.length > 0) {
        ordersHtml = `
          <h3 style="font-size:14px;margin:20px 0 12px;color:var(--text-primary)">📋 Đơn hàng (${customer.orders.length})</h3>
          <table class="chat-data-table">
            <thead><tr><th>Mã đơn</th><th>Ngày</th><th>Trạng thái</th></tr></thead>
            <tbody>
              ${customer.orders.map(o => `
                <tr>
                  <td>#${o.orderNumber}</td>
                  <td>${utils.formatDate(o.orderDate)}</td>
                  <td>${utils.getStatusBadge(o.status)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        `;
      }

      let paymentsHtml = '';
      if (customer.payments && customer.payments.length > 0) {
        const totalPaid = customer.payments.reduce((s, p) => s + parseFloat(p.amount), 0);
        paymentsHtml = `
          <h3 style="font-size:14px;margin:20px 0 12px;color:var(--text-primary)">💳 Thanh toán (Tổng: ${utils.formatCurrency(totalPaid)})</h3>
          <table class="chat-data-table">
            <thead><tr><th>Check #</th><th>Ngày</th><th>Số tiền</th></tr></thead>
            <tbody>
              ${customer.payments.map(p => `
                <tr>
                  <td>${p.checkNumber}</td>
                  <td>${utils.formatDate(p.paymentDate)}</td>
                  <td class="money">${utils.formatCurrency(p.amount)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        `;
      }

      body.innerHTML = `
        <div class="detail-field">
          <div class="detail-field-label">Mã khách hàng</div>
          <div class="detail-field-value">#${customer.customerNumber}</div>
        </div>
        <div class="detail-field">
          <div class="detail-field-label">Tên khách hàng</div>
          <div class="detail-field-value">${customer.customerName}</div>
        </div>
        <div class="detail-field">
          <div class="detail-field-label">Liên hệ</div>
          <div class="detail-field-value">${customer.contactFirstName} ${customer.contactLastName}</div>
        </div>
        <div class="detail-field">
          <div class="detail-field-label">Điện thoại</div>
          <div class="detail-field-value">${customer.phone}</div>
        </div>
        <div class="detail-field">
          <div class="detail-field-label">Địa chỉ</div>
          <div class="detail-field-value">${customer.addressLine1}${customer.addressLine2 ? ', ' + customer.addressLine2 : ''}</div>
        </div>
        <div class="detail-field">
          <div class="detail-field-label">Thành phố / Quốc gia</div>
          <div class="detail-field-value">${customer.city}, ${customer.state || ''} ${customer.country}</div>
        </div>
        <div class="detail-field">
          <div class="detail-field-label">Credit Limit</div>
          <div class="detail-field-value money">${utils.formatCurrency(customer.creditLimit)}</div>
        </div>
        <div class="detail-field">
          <div class="detail-field-label">Nhân viên phụ trách</div>
          <div class="detail-field-value">${customer.salesRep ? `${customer.salesRep.firstName} ${customer.salesRep.lastName} (${customer.salesRep.email})` : '—'}</div>
        </div>
        ${ordersHtml}
        ${paymentsHtml}
      `;
      
      document.getElementById('detail-title').textContent = customer.customerName;
      App.openDetailPanel();
    } catch (error) {
      console.error('View customer error:', error);
    }
  },

  // === PRODUCTS ===
  async initProducts() {
    if (this.initialized.products) return;

    try {
      const lines = await api.products.getProductLines();
      const select = document.getElementById('product-line-filter');
      lines.forEach(l => {
        const opt = document.createElement('option');
        opt.value = l.productLine;
        opt.textContent = l.productLine;
        select.appendChild(opt);
      });
    } catch (e) { console.error(e); }

    document.getElementById('product-search-btn').addEventListener('click', () => this.searchProducts());
    document.getElementById('product-search').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this.searchProducts();
    });

    this.initialized.products = true;
    this.searchProducts();
  },

  async searchProducts(page = 1) {
    const tbody = document.getElementById('product-table-body');
    tbody.innerHTML = '<tr><td colspan="9" class="loading-overlay"><div class="spinner"></div></td></tr>';

    try {
      const params = {
        page,
        limit: 15,
        search: document.getElementById('product-search').value,
        productLine: document.getElementById('product-line-filter').value,
        minPrice: document.getElementById('product-min-price').value,
        maxPrice: document.getElementById('product-max-price').value
      };

      const result = await api.products.getAll(params);
      
      if (result.data.length === 0) {
        tbody.innerHTML = `<tr><td colspan="9"><div class="empty-state">
          <div class="empty-state-icon">🔍</div><h3>Không tìm thấy sản phẩm</h3>
        </div></td></tr>`;
        return;
      }

      tbody.innerHTML = result.data.map(p => `
        <tr>
          <td><strong>${p.productCode}</strong></td>
          <td>${p.productName}</td>
          <td><span class="badge badge-processing">${p.productLine}</span></td>
          <td>${p.productScale}</td>
          <td>${p.productVendor}</td>
          <td class="highlight-number">${utils.formatNumber(p.quantityInStock)}</td>
          <td class="money">${utils.formatCurrency(p.buyPrice)}</td>
          <td class="money">${utils.formatCurrency(p.MSRP)}</td>
          <td><button class="btn btn-sm btn-secondary" onclick="Search.viewProduct('${p.productCode}')">Chi tiết</button></td>
        </tr>
      `).join('');

      this.renderPagination('product-pagination', result.pagination, (p) => this.searchProducts(p));
    } catch (error) {
      tbody.innerHTML = `<tr><td colspan="9"><div class="empty-state">
        <div class="empty-state-icon">⚠️</div><h3>Lỗi: ${error.message}</h3>
      </div></td></tr>`;
    }
  },

  async viewProduct(code) {
    try {
      const product = await api.products.getByCode(code);
      const body = document.getElementById('detail-body');
      
      body.innerHTML = `
        <div class="detail-field">
          <div class="detail-field-label">Mã sản phẩm</div>
          <div class="detail-field-value">${product.productCode}</div>
        </div>
        <div class="detail-field">
          <div class="detail-field-label">Tên sản phẩm</div>
          <div class="detail-field-value">${product.productName}</div>
        </div>
        <div class="detail-field">
          <div class="detail-field-label">Dòng sản phẩm</div>
          <div class="detail-field-value"><span class="badge badge-processing">${product.productLine}</span></div>
        </div>
        <div class="detail-field">
          <div class="detail-field-label">Scale</div>
          <div class="detail-field-value">${product.productScale}</div>
        </div>
        <div class="detail-field">
          <div class="detail-field-label">Nhà cung cấp</div>
          <div class="detail-field-value">${product.productVendor}</div>
        </div>
        <div class="detail-field">
          <div class="detail-field-label">Mô tả</div>
          <div class="detail-field-value" style="font-size:12px;color:var(--text-secondary)">${product.productDescription}</div>
        </div>
        <div class="detail-field">
          <div class="detail-field-label">Tồn kho</div>
          <div class="detail-field-value highlight-number">${utils.formatNumber(product.quantityInStock)}</div>
        </div>
        <div class="detail-field">
          <div class="detail-field-label">Giá mua / MSRP</div>
          <div class="detail-field-value money">${utils.formatCurrency(product.buyPrice)} / ${utils.formatCurrency(product.MSRP)}</div>
        </div>
      `;
      
      document.getElementById('detail-title').textContent = product.productName;
      App.openDetailPanel();
    } catch (error) {
      console.error('View product error:', error);
    }
  },

  // === ORDERS ===
  async initOrders() {
    if (this.initialized.orders) return;

    try {
      const statuses = await api.orders.getStatuses();
      const select = document.getElementById('order-status-filter');
      statuses.forEach(s => {
        const opt = document.createElement('option');
        opt.value = s;
        opt.textContent = s;
        select.appendChild(opt);
      });
    } catch (e) { console.error(e); }

    document.getElementById('order-search-btn').addEventListener('click', () => this.searchOrders());

    this.initialized.orders = true;
    this.searchOrders();
  },

  async searchOrders(page = 1) {
    const tbody = document.getElementById('order-table-body');
    tbody.innerHTML = '<tr><td colspan="7" class="loading-overlay"><div class="spinner"></div></td></tr>';

    try {
      const params = {
        page,
        limit: 15,
        startDate: document.getElementById('order-start-date').value,
        endDate: document.getElementById('order-end-date').value,
        status: document.getElementById('order-status-filter').value,
        customerNumber: document.getElementById('order-customer-filter').value
      };

      const result = await api.orders.getAll(params);
      
      if (result.data.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7"><div class="empty-state">
          <div class="empty-state-icon">🔍</div><h3>Không tìm thấy đơn hàng</h3>
        </div></td></tr>`;
        return;
      }

      tbody.innerHTML = result.data.map(o => `
        <tr>
          <td><strong>#${o.orderNumber}</strong></td>
          <td>${o.customer ? o.customer.customerName : o.customerNumber}</td>
          <td>${utils.formatDate(o.orderDate)}</td>
          <td>${utils.formatDate(o.requiredDate)}</td>
          <td>${utils.formatDate(o.shippedDate)}</td>
          <td>${utils.getStatusBadge(o.status)}</td>
          <td><button class="btn btn-sm btn-secondary" onclick="Search.viewOrder(${o.orderNumber})">Chi tiết</button></td>
        </tr>
      `).join('');

      this.renderPagination('order-pagination', result.pagination, (p) => this.searchOrders(p));
    } catch (error) {
      tbody.innerHTML = `<tr><td colspan="7"><div class="empty-state">
        <div class="empty-state-icon">⚠️</div><h3>Lỗi: ${error.message}</h3>
      </div></td></tr>`;
    }
  },

  async viewOrder(id) {
    try {
      const order = await api.orders.getById(id);
      const body = document.getElementById('detail-body');
      
      let detailsHtml = '';
      if (order.orderdetails && order.orderdetails.length > 0) {
        const totalAmount = order.orderdetails.reduce((s, d) => s + d.quantityOrdered * parseFloat(d.priceEach), 0);
        detailsHtml = `
          <h3 style="font-size:14px;margin:20px 0 12px;color:var(--text-primary)">📦 Chi tiết sản phẩm (Tổng: ${utils.formatCurrency(totalAmount)})</h3>
          <table class="chat-data-table">
            <thead><tr><th>Sản phẩm</th><th>SL</th><th>Đơn giá</th><th>Thành tiền</th></tr></thead>
            <tbody>
              ${order.orderdetails.map(d => `
                <tr>
                  <td>${d.product ? d.product.productName : d.productCode}</td>
                  <td>${d.quantityOrdered}</td>
                  <td class="money">${utils.formatCurrency(d.priceEach)}</td>
                  <td class="money">${utils.formatCurrency(d.quantityOrdered * parseFloat(d.priceEach))}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        `;
      }

      body.innerHTML = `
        <div class="detail-field">
          <div class="detail-field-label">Mã đơn hàng</div>
          <div class="detail-field-value">#${order.orderNumber}</div>
        </div>
        <div class="detail-field">
          <div class="detail-field-label">Khách hàng</div>
          <div class="detail-field-value">${order.customer ? order.customer.customerName : order.customerNumber}</div>
        </div>
        <div class="detail-field">
          <div class="detail-field-label">Ngày đặt</div>
          <div class="detail-field-value">${utils.formatDate(order.orderDate)}</div>
        </div>
        <div class="detail-field">
          <div class="detail-field-label">Ngày yêu cầu</div>
          <div class="detail-field-value">${utils.formatDate(order.requiredDate)}</div>
        </div>
        <div class="detail-field">
          <div class="detail-field-label">Ngày giao</div>
          <div class="detail-field-value">${utils.formatDate(order.shippedDate)}</div>
        </div>
        <div class="detail-field">
          <div class="detail-field-label">Trạng thái</div>
          <div class="detail-field-value">${utils.getStatusBadge(order.status)}</div>
        </div>
        ${order.comments ? `
        <div class="detail-field">
          <div class="detail-field-label">Ghi chú</div>
          <div class="detail-field-value" style="font-size:12px">${order.comments}</div>
        </div>` : ''}
        ${detailsHtml}
      `;
      
      document.getElementById('detail-title').textContent = `Đơn hàng #${order.orderNumber}`;
      App.openDetailPanel();
    } catch (error) {
      console.error('View order error:', error);
    }
  },

  // === Pagination Renderer ===
  renderPagination(containerId, pagination, callback) {
    const container = document.getElementById(containerId);
    if (!pagination || pagination.totalPages <= 1) {
      container.innerHTML = `<div class="pagination-info">Hiển thị ${pagination ? pagination.total : 0} kết quả</div>`;
      return;
    }

    const { page, totalPages, total } = pagination;
    const start = (page - 1) * pagination.limit + 1;
    const end = Math.min(page * pagination.limit, total);

    let buttons = '';
    
    // Previous
    buttons += `<button class="pagination-btn" ${page <= 1 ? 'disabled' : ''} onclick="Search._paginate(${page - 1})">‹</button>`;
    
    // Page numbers
    const range = 2;
    let startPage = Math.max(1, page - range);
    let endPage = Math.min(totalPages, page + range);
    
    if (startPage > 1) {
      buttons += `<button class="pagination-btn" onclick="Search._paginate(1)">1</button>`;
      if (startPage > 2) buttons += `<button class="pagination-btn" disabled>…</button>`;
    }
    
    for (let i = startPage; i <= endPage; i++) {
      buttons += `<button class="pagination-btn ${i === page ? 'active' : ''}" onclick="Search._paginate(${i})">${i}</button>`;
    }
    
    if (endPage < totalPages) {
      if (endPage < totalPages - 1) buttons += `<button class="pagination-btn" disabled>…</button>`;
      buttons += `<button class="pagination-btn" onclick="Search._paginate(${totalPages})">${totalPages}</button>`;
    }
    
    // Next
    buttons += `<button class="pagination-btn" ${page >= totalPages ? 'disabled' : ''} onclick="Search._paginate(${page + 1})">›</button>`;

    container.innerHTML = `
      <div class="pagination-info">Hiển thị ${start}-${end} / ${total} kết quả</div>
      <div class="pagination-buttons">${buttons}</div>
    `;

    // Store callback for pagination
    Search._currentPaginateCallback = callback;
  },

  _paginate(page) {
    if (Search._currentPaginateCallback) {
      Search._currentPaginateCallback(page);
    }
  }
};
