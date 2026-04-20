// Dashboard Module
const Dashboard = {
  charts: {},

  async init() {
    await this.loadOverview();
    await Promise.all([
      this.loadRevenueChart(),
      this.loadStatusChart()
    ]);
  },

  async loadOverview() {
    try {
      const data = await api.statistics.getOverview();
      
      document.getElementById('stat-customers').textContent = utils.formatNumber(data.totalCustomers);
      document.getElementById('stat-orders').textContent = utils.formatNumber(data.totalOrders);
      document.getElementById('stat-products').textContent = utils.formatNumber(data.totalProducts);
      document.getElementById('stat-revenue').textContent = utils.formatCurrency(data.totalRevenue);

      // Recent orders
      const tbody = document.getElementById('dashboard-recent-orders');
      if (data.recentOrders && data.recentOrders.length > 0) {
        tbody.innerHTML = data.recentOrders.map(order => `
          <tr>
            <td><strong>#${order.orderNumber}</strong></td>
            <td>${order.customer ? order.customer.customerName : 'N/A'}</td>
            <td>${utils.formatDate(order.orderDate)}</td>
            <td>${utils.getStatusBadge(order.status)}</td>
          </tr>
        `).join('');
      } else {
        tbody.innerHTML = '<tr><td colspan="4" class="empty-state"><p>Không có dữ liệu</p></td></tr>';
      }
    } catch (error) {
      console.error('Dashboard overview error:', error);
      document.getElementById('stat-customers').textContent = '—';
      document.getElementById('stat-orders').textContent = '—';
      document.getElementById('stat-products').textContent = '—';
      document.getElementById('stat-revenue').textContent = '—';
    }
  },

  async loadRevenueChart() {
    try {
      const data = await api.statistics.getRevenueByTime('month');
      
      if (this.charts.revenue) this.charts.revenue.destroy();

      const ctx = document.getElementById('dashboard-revenue-chart').getContext('2d');
      this.charts.revenue = new Chart(ctx, {
        type: 'line',
        data: {
          labels: data.map(d => d.period),
          datasets: [{
            label: 'Doanh thu ($)',
            data: data.map(d => parseFloat(d.totalRevenue)),
            borderColor: 'rgba(139, 92, 246, 1)',
            backgroundColor: 'rgba(139, 92, 246, 0.1)',
            borderWidth: 2,
            fill: true,
            tension: 0.4,
            pointBackgroundColor: 'rgba(139, 92, 246, 1)',
            pointBorderColor: '#0a0e17',
            pointBorderWidth: 2,
            pointRadius: 3,
            pointHoverRadius: 6
          }]
        },
        options: utils.mergeDeep(utils.chartDefaults, {
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: (ctx) => `Doanh thu: ${utils.formatCurrency(ctx.raw)}`
              }
            }
          },
          scales: {
            y: {
              ticks: {
                callback: (v) => '$' + (v / 1000).toFixed(0) + 'K'
              }
            }
          }
        })
      });
    } catch (error) {
      console.error('Revenue chart error:', error);
    }
  },

  async loadStatusChart() {
    try {
      const data = await api.statistics.getOrderStatus();
      
      if (this.charts.status) this.charts.status.destroy();

      const ctx = document.getElementById('dashboard-status-chart').getContext('2d');
      this.charts.status = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: data.map(d => d.status),
          datasets: [{
            data: data.map(d => parseInt(d.count)),
            backgroundColor: utils.chartColors.slice(0, data.length),
            borderColor: '#0a0e17',
            borderWidth: 2,
            hoverOffset: 8
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '60%',
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                color: '#94a3b8',
                font: { family: 'Inter', size: 11 },
                padding: 12,
                usePointStyle: true,
                pointStyleWidth: 8
              }
            },
            tooltip: {
              backgroundColor: 'rgba(17, 24, 39, 0.95)',
              titleColor: '#f1f5f9',
              bodyColor: '#94a3b8',
              borderColor: 'rgba(255,255,255,0.1)',
              borderWidth: 1,
              padding: 12,
              cornerRadius: 8
            }
          }
        }
      });
    } catch (error) {
      console.error('Status chart error:', error);
    }
  }
};
