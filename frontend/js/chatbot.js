// Chatbot Module
const Chatbot = {
  isOpen: false,
  initialized: false,

  init() {
    if (this.initialized) return;
    this.initialized = true;

    // Toggle chat window
    document.getElementById('chatbot-toggle').addEventListener('click', () => {
      this.toggle();
    });

    // Send message
    document.getElementById('chatbot-send').addEventListener('click', () => {
      this.sendMessage();
    });

    document.getElementById('chatbot-input').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this.sendMessage();
    });

    // Welcome message
    this.addBotMessage('Xin chào! 👋 Tôi là ClassicModels Bot. Tôi có thể giúp bạn truy vấn dữ liệu. Hãy thử hỏi tôi!');
    this.loadSuggestions();
  },

  toggle() {
    this.isOpen = !this.isOpen;
    const window = document.getElementById('chatbot-window');
    const toggle = document.getElementById('chatbot-toggle');

    if (this.isOpen) {
      window.classList.add('open');
      toggle.innerHTML = '<i data-lucide="x"></i>';
      lucide.createIcons({ nodes: [toggle] });
      document.getElementById('chatbot-input').focus();
    } else {
      window.classList.remove('open');
      toggle.innerHTML = '<i data-lucide="message-circle"></i>';
      lucide.createIcons({ nodes: [toggle] });
    }
  },

  async loadSuggestions() {
    try {
      const suggestions = await api.chatbot.getSuggestions();
      const suggestionsHtml = `
        <div class="chat-suggestions">
          ${suggestions.slice(0, 6).map(s => `
            <span class="chat-suggestion" onclick="Chatbot.askQuestion('${s}')">${s}</span>
          `).join('')}
        </div>
      `;
      this.addBotMessage('Một số câu hỏi gợi ý:' + suggestionsHtml, true);
    } catch (error) {
      console.error('Load suggestions error:', error);
    }
  },

  askQuestion(question) {
    document.getElementById('chatbot-input').value = question;
    this.sendMessage();
  },

  async sendMessage() {
    const input = document.getElementById('chatbot-input');
    const message = input.value.trim();
    if (!message) return;

    // Add user message
    this.addUserMessage(message);
    input.value = '';

    // Show typing indicator
    const typingId = this.addTypingIndicator();

    try {
      const response = await api.chatbot.query(message);
      this.removeTypingIndicator(typingId);

      if (response.type === 'table' && response.data && response.data.length > 0) {
        // Format as table
        const keys = Object.keys(response.data[0]);
        let tableHtml = `
          <div>${response.answer}</div>
          <table class="chat-data-table">
            <thead><tr>${keys.map(k => `<th>${this.formatKey(k)}</th>`).join('')}</tr></thead>
            <tbody>
              ${response.data.slice(0, 10).map(row => `
                <tr>${keys.map(k => `<td>${this.formatValue(k, row[k])}</td>`).join('')}</tr>
              `).join('')}
            </tbody>
          </table>
          ${response.data.length > 10 ? `<div style="font-size:11px;color:var(--text-muted);margin-top:6px">...và ${response.data.length - 10} kết quả khác</div>` : ''}
        `;
        this.addBotMessage(tableHtml, true);
      } else {
        this.addBotMessage(response.answer);
      }
    } catch (error) {
      this.removeTypingIndicator(typingId);
      this.addBotMessage('❌ Xin lỗi, có lỗi xảy ra: ' + error.message);
    }
  },

  formatKey(key) {
    const map = {
      customerName: 'Khách hàng',
      productName: 'Sản phẩm',
      totalRevenue: 'Doanh thu',
      totalSold: 'Đã bán',
      totalOrders: 'Đơn hàng',
      country: 'Quốc gia',
      status: 'Trạng thái',
      count: 'Số lượng',
      revenue: 'Doanh thu',
      period: 'Thời gian',
      year: 'Năm',
      payments: 'Thanh toán',
      totalAmount: 'Tổng tiền',
      productLine: 'Dòng SP',
      productCount: 'Số SP',
      employeeName: 'Nhân viên',
      jobTitle: 'Chức vụ',
      customers: 'Khách hàng',
      customerCount: 'Số KH',
      orderCount: 'Số đơn',
      quantityInStock: 'Tồn kho',
      buyPrice: 'Giá mua',
      shipped: 'Đã giao',
      totalQuantity: 'Số lượng'
    };
    return map[key] || key;
  },

  formatValue(key, value) {
    if (value === null || value === undefined) return '—';
    if (['totalRevenue', 'revenue', 'totalAmount', 'buyPrice', 'amount'].includes(key)) {
      return utils.formatCurrency(value);
    }
    if (typeof value === 'number') {
      return utils.formatNumber(value);
    }
    return value;
  },

  addUserMessage(text) {
    const container = document.getElementById('chatbot-messages');
    const div = document.createElement('div');
    div.className = 'chat-message user';
    div.innerHTML = `<div class="chat-bubble">${this.escapeHtml(text)}</div>`;
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
  },

  addBotMessage(html, isRaw = false) {
    const container = document.getElementById('chatbot-messages');
    const div = document.createElement('div');
    div.className = 'chat-message bot';
    div.innerHTML = `<div class="chat-bubble">${isRaw ? html : this.escapeHtml(html).replace(/\n/g, '<br>')}</div>`;
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
  },

  addTypingIndicator() {
    const container = document.getElementById('chatbot-messages');
    const id = 'typing-' + Date.now();
    const div = document.createElement('div');
    div.className = 'chat-message bot';
    div.id = id;
    div.innerHTML = `<div class="chat-bubble"><div class="spinner" style="width:20px;height:20px;border-width:2px;"></div></div>`;
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
    return id;
  },

  removeTypingIndicator(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
  },

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
};
