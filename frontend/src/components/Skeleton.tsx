import React from 'react'

// Base shimmer block
export function Skeleton({ width = '100%', height = 16, radius = 8, style }: {
  width?: string | number
  height?: string | number
  radius?: number
  style?: React.CSSProperties
}) {
  return (
    <div style={{
      width,
      height,
      borderRadius: radius,
      background: 'linear-gradient(90deg, #e8f0f2 25%, #d4e2e6 50%, #e8f0f2 75%)',
      backgroundSize: '200% 100%',
      animation: 'skeleton-shimmer 1.4s ease infinite',
      flexShrink: 0,
      ...style,
    }} />
  )
}

// Inject keyframes once
export function SkeletonStyles() {
  return (
    <style>{`
      @keyframes skeleton-shimmer {
        0%   { background-position: 200% 0; }
        100% { background-position: -200% 0; }
      }
      @media (prefers-reduced-motion: reduce) {
        @keyframes skeleton-shimmer { 0%, 100% { background-position: 0 0; } }
      }
    `}</style>
  )
}

// Product card skeleton — matches ProductCard layout
export function ProductCardSkeleton() {
  return (
    <div style={{
      background: 'var(--color-panel)',
      borderRadius: 14,
      overflow: 'hidden',
      boxShadow: '0 1px 4px rgba(7,59,76,0.06)',
    }}>
      {/* Thumb */}
      <Skeleton height={0} style={{ paddingBottom: '75%', borderRadius: 0 }} />
      {/* Body */}
      <div style={{ padding: '14px 16px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <Skeleton height={16} width="80%" />
        <Skeleton height={4} width="100%" radius={2} />
        <Skeleton height={18} width="55%" />
      </div>
    </div>
  )
}

// Table row skeleton — matches admin Orders / Products table
export function TableRowSkeleton({ cols }: { cols: number[] }) {
  return (
    <tr>
      {cols.map((w, i) => (
        <td key={i} style={{ padding: '12px 12px' }}>
          <Skeleton height={14} width={`${w}%`} />
        </td>
      ))}
    </tr>
  )
}

// Admin Orders table skeleton
export function AdminOrdersSkeleton() {
  // col widths mirror: code, customer, total, status, date, expand
  const colWidths = [70, 80, 65, 75, 60, 20]
  return (
    <tbody>
      {Array.from({ length: 5 }).map((_, i) => (
        <TableRowSkeleton key={i} cols={colWidths} />
      ))}
    </tbody>
  )
}

// Admin Products table skeleton
export function AdminProductsSkeleton() {
  // col widths mirror: name, category, grade, battery, price, stock, actions
  const colWidths = [75, 60, 30, 35, 65, 25, 50]
  return (
    <tbody>
      {Array.from({ length: 6 }).map((_, i) => (
        <TableRowSkeleton key={i} cols={colWidths} />
      ))}
    </tbody>
  )
}

// Product detail skeleton
export function ProductDetailSkeleton() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48, alignItems: 'start' }}>
      <Skeleton height={0} style={{ paddingBottom: '75%', borderRadius: 16, borderRadius: 16 }} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <Skeleton height={22} width="40%" radius={6} />
        <Skeleton height={32} width="90%" />
        <Skeleton height={28} width="45%" />
        <Skeleton height={56} radius={12} />
        <Skeleton height={16} width="70%" />
        <Skeleton height={16} width="55%" />
        <Skeleton height={16} width="62%" />
        <Skeleton height={44} radius={10} />
      </div>
    </div>
  )
}
