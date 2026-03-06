import { useState, useEffect } from 'react'
import ReactECharts from 'echarts-for-react'

interface Stats {
  totalSales: number
  orderCount: number
  conversionRate: number
  avgOrderValue: number
  salesChange: number
  orderChange: number
  conversionChange: number
  avgOrderChange: number
}

interface TrendData {
  dates: string[]
  sales: number[]
  orders: number[]
}

function formatNumber(num: number): string {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + '万'
  }
  return num.toLocaleString()
}

function formatCurrency(num: number): string {
  return '¥' + num.toLocaleString()
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [trend, setTrend] = useState<TrendData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([
      fetch('/api/dashboard/stats').then(r => r.json()),
      fetch('/api/dashboard/trend').then(r => r.json())
    ])
      .then(([statsData, trendData]) => {
        setStats(statsData)
        setTrend(trendData)
      })
      .catch(err => {
        console.error(err)
        setError('加载数据失败，请确保后端服务已启动')
      })
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="loading">加载中...</div>
  if (error) return <div className="error">{error}</div>
  if (!stats || !trend) return null

  const chartOption = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['销售额', '订单数'],
      bottom: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: trend.dates
    },
    yAxis: [
      {
        type: 'value',
        name: '销售额',
        axisLabel: {
          formatter: (value: number) => '¥' + (value / 1000).toFixed(0) + 'k'
        }
      },
      {
        type: 'value',
        name: '订单数',
        axisLabel: {
          formatter: (value: number) => value.toString()
        }
      }
    ],
    series: [
      {
        name: '销售额',
        type: 'line',
        smooth: true,
        data: trend.sales,
        itemStyle: { color: '#2563EB' },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(37, 99, 235, 0.3)' },
              { offset: 1, color: 'rgba(37, 99, 235, 0.05)' }
            ]
          }
        }
      },
      {
        name: '订单数',
        type: 'line',
        smooth: true,
        yAxisIndex: 1,
        data: trend.orders,
        itemStyle: { color: '#10B981' }
      }
    ]
  }

  return (
    <div>
      <h1 className="page-title">仪表盘</h1>
      
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-icon blue">💰</div>
            <span className="stat-label">总销售额</span>
          </div>
          <div className="stat-value">{formatCurrency(stats.totalSales)}</div>
          <div className={`stat-change ${stats.salesChange >= 0 ? 'positive' : 'negative'}`}>
            {stats.salesChange >= 0 ? '↑' : '↓'} {Math.abs(stats.salesChange)}%
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-icon green">📦</div>
            <span className="stat-label">订单数</span>
          </div>
          <div className="stat-value">{formatNumber(stats.orderCount)}</div>
          <div className={`stat-change ${stats.orderChange >= 0 ? 'positive' : 'negative'}`}>
            {stats.orderChange >= 0 ? '↑' : '↓'} {Math.abs(stats.orderChange)}%
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-icon orange">📈</div>
            <span className="stat-label">转化率</span>
          </div>
          <div className="stat-value">{stats.conversionRate}%</div>
          <div className={`stat-change ${stats.conversionChange >= 0 ? 'positive' : 'negative'}`}>
            {stats.conversionChange >= 0 ? '↑' : '↓'} {Math.abs(stats.conversionChange)}%
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-icon purple">👤</div>
            <span className="stat-label">平均客单价</span>
          </div>
          <div className="stat-value">{formatCurrency(stats.avgOrderValue)}</div>
          <div className={`stat-change ${stats.avgOrderChange >= 0 ? 'positive' : 'negative'}`}>
            {stats.avgOrderChange >= 0 ? '↑' : '↓'} {Math.abs(stats.avgOrderChange)}%
          </div>
        </div>
      </div>

      <div className="chart-card">
        <h2 className="chart-title">销售趋势（最近7天）</h2>
        <div className="chart-container">
          <ReactECharts option={chartOption} style={{ height: '100%' }} />
        </div>
      </div>
    </div>
  )
}
