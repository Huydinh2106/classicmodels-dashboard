// Charts Module - Chart.js visualizations
const Charts = {
  instances: {},
  initialized: false,

  async init() {
    if (this.initialized) return;
    this.initialized = true;
    this.bindEvents();
    await this.loadRevenueByTime('month');
  },

  bindEvents() {
    // Tab switching
    document.querySelectorAll('#chart-tabs .tab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('#chart-tabs .tab-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');

        document.querySelectorAll('.chart-section').forEach(s => s.classList.remove('active'));
        const target = document.getElementById('chart-' + e.target.dataset.chart);
        if (target) {
          target.classList.add('active');
          target.style.display = 'block';
        }

        // Hide others
        document.querySelectorAll('.chart-section').forEach(s => {
          if (s !== target) s.style.display = 'none';
        });

        // Load chart data on tab switch
        const chartType = e.target.dataset.chart;
        this.loadChartForTab(chartType);
      });
    });

    // Time group buttons
    document.querySelectorAll('#chart-revenue-time .chart-controls .btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('#chart-revenue-time .chart-controls .btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        this.loadRevenueByTime(e.target.dataset.group);
      });
    });

    // Customer limit
    document.getElementById('chart-customer-limit').addEventListener('change', (e) => {
      this.loadRevenueByCustomer(parseInt(e.target.value));
    });

    // Init chart sections visibility
    document.querySelectorAll('.chart-section').forEach((s, i) => {
      s.style.display = i === 0 ? 'block' : 'none';
    });
  },

  async loadChartForTab(chartType) {
    switch (chartType) {
      case 'revenue-time':
        await this.loadRevenueByTime('month');
        break;
      case 'revenue-customer':
        await this.loadRevenueByCustomer(10);
        break;
      case 'revenue-product':
        await this.loadRevenueByProductLine();
        await this.loadTopProducts();
        break;
      case 'revenue-country':
        await this.loadRevenueByCountry();
        break;
      case 'order-status':
        await this.loadOrderStatus();
        break;
    }
  },

  destroyChart(name) {
    if (this.instances[name]) {
      this.instances[name].destroy();
      delete this.instances[name];
    }
  },

  async loadRevenueByTime(groupBy) {
    try {
      const data = await api.statistics.getRevenueByTime(groupBy);
      this.destroyChart('time');

      const ctx = document.getElementById('chart-time').getContext('2d');
      this.instances.time = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: data.map(d => d.period),
          datasets: [
            {
              label: 'Doanh thu ($)',
              data: data.map(d => parseFloat(d.totalRevenue)),
              backgroundColor: 'rgba(139, 92, 246, 0.6)',
              borderColor: 'rgba(139, 92, 246, 1)',
              borderWidth: 1,
              borderRadius: 6,
              yAxisID: 'y'
            },
            {
              label: 'Số đơn hàng',
              data: data.map(d => parseInt(d.totalOrders)),
              type: 'line',
              borderColor: 'rgba(20, 184, 166, 1)',
              backgroundColor: 'rgba(20, 184, 166, 0.1)',
              borderWidth: 2,
              pointRadius: 4,
              pointBackgroundColor: 'rgba(20, 184, 166, 1)',
              tension: 0.3,
              fill: false,
              yAxisID: 'y1'
            }
          ]
        },
        options: utils.mergeDeep(utils.chartDefaults, {
          plugins: {
            tooltip: {
              callbacks: {
                label: (ctx) => {
                  if (ctx.datasetIndex === 0) return `Doanh thu: ${utils.formatCurrency(ctx.raw)}`;
                  return `Đơn hàng: ${ctx.raw}`;
                }
              }
            }
          },
          scales: {
            y: {
              position: 'left',
              ticks: {
                callback: (v) => '$' + (v / 1000).toFixed(0) + 'K',
                color: '#64748b',
                font: { family: 'Segoe UI', size: 11 }
              },
              grid: { color: 'rgba(255,255,255,0.04)' },
              border: { color: 'rgba(255,255,255,0.08)' }
            },
            y1: {
              position: 'right',
              ticks: {
                color: 'rgba(20, 184, 166, 0.8)',
                font: { family: 'Segoe UI', size: 11 }
              },
              grid: { display: false },
              border: { color: 'rgba(255,255,255,0.08)' }
            }
          }
        })
      });
    } catch (error) {
      console.error('Revenue by time error:', error);
    }
  },

  async loadRevenueByCustomer(limit = 10) {
    try {
      const data = await api.statistics.getRevenueByCustomer(limit);
      this.destroyChart('customer');

      const ctx = document.getElementById('chart-customer').getContext('2d');
      this.instances.customer = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: data.map(d => d.customerName.length > 25 ? d.customerName.substring(0, 25) + '...' : d.customerName),
          datasets: [{
            label: 'Doanh thu ($)',
            data: data.map(d => parseFloat(d.totalRevenue)),
            backgroundColor: utils.chartColors.slice(0, data.length),
            borderColor: utils.chartColorsBorder.slice(0, data.length),
            borderWidth: 1,
            borderRadius: 6
          }]
        },
        options: utils.mergeDeep(utils.chartDefaults, {
          indexAxis: 'y',
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                title: (items) => data[items[0].dataIndex].customerName,
                afterTitle: (items) => `Quốc gia: ${data[items[0].dataIndex].country}`,
                label: (ctx) => `Doanh thu: ${utils.formatCurrency(ctx.raw)}`,
                afterLabel: (ctx) => `Đơn hàng: ${data[ctx.dataIndex].totalOrders}`
              }
            }
          },
          scales: {
            x: {
              ticks: {
                callback: (v) => '$' + (v / 1000).toFixed(0) + 'K',
                color: '#64748b', font: { family: 'Segoe UI', size: 11 }
              },
              grid: { color: 'rgba(255,255,255,0.04)' },
              border: { color: 'rgba(255,255,255,0.08)' }
            },
            y: {
              ticks: { color: '#94a3b8', font: { family: 'Segoe UI', size: 11 } },
              grid: { display: false },
              border: { color: 'rgba(255,255,255,0.08)' }
            }
          }
        })
      });
    } catch (error) {
      console.error('Revenue by customer error:', error);
    }
  },

  async loadRevenueByProductLine() {
    try {
      const data = await api.statistics.getRevenueByProduct('productLine');
      this.destroyChart('productline');

      const ctx = document.getElementById('chart-productline').getContext('2d');
      this.instances.productline = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: data.map(d => d.productLine),
          datasets: [{
            data: data.map(d => parseFloat(d.totalRevenue)),
            backgroundColor: utils.chartColors.slice(0, data.length),
            borderColor: '#0a0e17',
            borderWidth: 3,
            hoverOffset: 10
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '55%',
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                color: '#94a3b8',
                font: { family: 'Segoe UI', size: 11 },
                padding: 12,
                usePointStyle: true
              }
            },
            tooltip: {
              backgroundColor: 'rgba(17, 24, 39, 0.95)',
              titleColor: '#f1f5f9',
              bodyColor: '#94a3b8',
              borderColor: 'rgba(255,255,255,0.1)',
              borderWidth: 1,
              padding: 12,
              cornerRadius: 8,
              callbacks: {
                label: (ctx) => {
                  const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
                  const pct = ((ctx.raw / total) * 100).toFixed(1);
                  return `${utils.formatCurrency(ctx.raw)} (${pct}%)`;
                }
              }
            }
          }
        }
      });
    } catch (error) {
      console.error('Product line chart error:', error);
    }
  },

  async loadTopProducts() {
    try {
      const data = await api.statistics.getTopProducts(10, 'revenue');
      this.destroyChart('topProducts');

      const ctx = document.getElementById('chart-top-products').getContext('2d');
      this.instances.topProducts = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: data.map(d => d.productName.length > 20 ? d.productName.substring(0, 20) + '...' : d.productName),
          datasets: [{
            label: 'Doanh thu ($)',
            data: data.map(d => parseFloat(d.totalRevenue)),
            backgroundColor: 'rgba(59, 130, 246, 0.6)',
            borderColor: 'rgba(59, 130, 246, 1)',
            borderWidth: 1,
            borderRadius: 6
          }]
        },
        options: utils.mergeDeep(utils.chartDefaults, {
          indexAxis: 'y',
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                title: (items) => data[items[0].dataIndex].productName,
                label: (ctx) => `Doanh thu: ${utils.formatCurrency(ctx.raw)}`,
                afterLabel: (ctx) => `Số lượng: ${utils.formatNumber(data[ctx.dataIndex].totalQuantity)}`
              }
            }
          },
          scales: {
            x: {
              ticks: {
                callback: (v) => '$' + (v / 1000).toFixed(0) + 'K',
                color: '#64748b', font: { family: 'Segoe UI', size: 11 }
              },
              grid: { color: 'rgba(255,255,255,0.04)' },
              border: { color: 'rgba(255,255,255,0.08)' }
            },
            y: {
              ticks: { color: '#94a3b8', font: { family: 'Segoe UI', size: 10 } },
              grid: { display: false },
              border: { color: 'rgba(255,255,255,0.08)' }
            }
          }
        })
      });
    } catch (error) {
      console.error('Top products error:', error);
    }
  },

  async loadRevenueByCountry() {
    try {
      const data = await api.statistics.getRevenueByCountry();
      this.destroyChart('country');

      const top15 = data.slice(0, 15);
      const ctx = document.getElementById('chart-country').getContext('2d');
      this.instances.country = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: top15.map(d => d.country),
          datasets: [
            {
              label: 'Doanh thu ($)',
              data: top15.map(d => parseFloat(d.totalRevenue)),
              backgroundColor: 'rgba(139, 92, 246, 0.6)',
              borderColor: 'rgba(139, 92, 246, 1)',
              borderWidth: 1,
              borderRadius: 6,
              yAxisID: 'y'
            },
            {
              label: 'Số khách hàng',
              data: top15.map(d => parseInt(d.customerCount)),
              type: 'line',
              borderColor: 'rgba(245, 158, 11, 1)',
              backgroundColor: 'rgba(245, 158, 11, 0.1)',
              borderWidth: 2,
              pointRadius: 4,
              pointBackgroundColor: 'rgba(245, 158, 11, 1)',
              tension: 0.3,
              yAxisID: 'y1'
            }
          ]
        },
        options: utils.mergeDeep(utils.chartDefaults, {
          plugins: {
            tooltip: {
              callbacks: {
                label: (ctx) => {
                  if (ctx.datasetIndex === 0) return `Doanh thu: ${utils.formatCurrency(ctx.raw)}`;
                  return `Khách hàng: ${ctx.raw}`;
                }
              }
            }
          },
          scales: {
            y: {
              position: 'left',
              ticks: {
                callback: (v) => '$' + (v / 1000).toFixed(0) + 'K',
                color: '#64748b', font: { family: 'Segoe UI', size: 11 }
              },
              grid: { color: 'rgba(255,255,255,0.04)' },
              border: { color: 'rgba(255,255,255,0.08)' }
            },
            y1: {
              position: 'right',
              ticks: { color: 'rgba(245, 158, 11, 0.8)', font: { family: 'Segoe UI', size: 11 } },
              grid: { display: false },
              border: { color: 'rgba(255,255,255,0.08)' }
            }
          }
        })
      });
    } catch (error) {
      console.error('Country chart error:', error);
    }
  },

  async loadOrderStatus() {
    try {
      const data = await api.statistics.getOrderStatus();
      
      // Pie chart
      this.destroyChart('statusPie');
      const ctx1 = document.getElementById('chart-status-pie').getContext('2d');
      this.instances.statusPie = new Chart(ctx1, {
        type: 'pie',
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
          plugins: {
            legend: {
              position: 'bottom',
              labels: { color: '#94a3b8', font: { family: 'Inter', size: 11 }, padding: 12, usePointStyle: true }
            },
            tooltip: {
              backgroundColor: 'rgba(17, 24, 39, 0.95)',
              titleColor: '#f1f5f9', bodyColor: '#94a3b8',
              borderColor: 'rgba(255,255,255,0.1)', borderWidth: 1,
              padding: 12, cornerRadius: 8,
              callbacks: {
                label: (ctx) => {
                  const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
                  return `${ctx.raw} đơn (${((ctx.raw / total) * 100).toFixed(1)}%)`;
                }
              }
            }
          }
        }
      });

      // Revenue bar
      this.destroyChart('statusRevenue');
      const ctx2 = document.getElementById('chart-status-revenue').getContext('2d');
      this.instances.statusRevenue = new Chart(ctx2, {
        type: 'bar',
        data: {
          labels: data.map(d => d.status),
          datasets: [{
            label: 'Doanh thu ($)',
            data: data.map(d => parseFloat(d.totalRevenue)),
            backgroundColor: utils.chartColors.slice(0, data.length),
            borderColor: utils.chartColorsBorder.slice(0, data.length),
            borderWidth: 1,
            borderRadius: 6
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
                callback: (v) => '$' + (v / 1000).toFixed(0) + 'K',
                color: '#64748b', font: { family: 'Inter', size: 11 }
              },
              grid: { color: 'rgba(255,255,255,0.04)' },
              border: { color: 'rgba(255,255,255,0.08)' }
            }
          }
        })
      });
    } catch (error) {
      console.error('Order status chart error:', error);
    }
  }
};
