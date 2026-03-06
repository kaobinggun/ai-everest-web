import { useState, useEffect } from 'react'

interface Order {
  id: number
  productName: string
  amount: number
  status: string
  createdAt: string
}

interface OrdersResponse {
  content: Order[]
  totalElements: number
  totalPages: number
  number: number
  size: number
}

function formatCurrency(amount: number): string {
  return '¥' + amount.toFixed(2)
}

function getStatusClass(status: string): string {
  switch (status) {
    case '已完成': return 'completed'
    case '处理中': return 'processing'
    case '已取消': return 'cancelled'
    default: return ''
  }
}

export default function Orders() {
  const [data, setData] = useState<OrdersResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [page, setPage] = useState(0)
  const [size] = useState(10)

  useEffect(() => {
    setLoading(true)
    fetch(`/api/orders?page=${page}&size=${size}`)
      .then(res => res.json())
      .then(setData)
      .catch(err => {
        console.error(err)
        setError('加载数据失败，请确保后端服务已启动')
      })
      .finally(() => setLoading(false))
  }, [page, size])

  if (loading) return <div className="loading">加载中...</div>
  if (error) return <div className="error">{error}</div>
  if (!data) return null

  const { content, totalElements, totalPages, number } = data

  return (
    <div>
      <h1 className="page-title">订单列表</h1>
      
      <div className="table-card">
        <table className="table">
          <thead>
            <tr>
              <th>订单ID</th>
              <th>商品名称</th>
              <th>金额</th>
              <th>状态</th>
              <th>创建时间</th>
            </tr>
          </thead>
          <tbody>
            {content.map(order => (
              <tr key={order.id}>
                <td>#{order.id}</td>
                <td>{order.productName}</td>
                <td>{formatCurrency(order.amount)}</td>
                <td>
                  <span className={`status-badge ${getStatusClass(order.status)}`}>
                    {order.status}
                  </span>
                </td>
                <td>{order.createdAt}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="pagination">
          <div className="pagination-info">
            共 {totalElements} 条记录，第 {number + 1}/{totalPages} 页
          </div>
          <div className="pagination-buttons">
            <button 
              className="pagination-btn"
              disabled={number === 0}
              onClick={() => setPage(p => p - 1)}
            >
              上一页
            </button>
            <button 
              className="pagination-btn"
              disabled={number >= totalPages - 1}
              onClick={() => setPage(p => p + 1)}
            >
              下一页
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
