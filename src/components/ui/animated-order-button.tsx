'use client'

import React, { useState, useEffect } from 'react'
import { Check } from 'lucide-react'
import Image from 'next/image'

interface AnimatedOrderButtonProps {
  onComplete: () => void
  disabled?: boolean
  totalAmount?: string
  loading?: boolean
}

export default function AnimatedOrderButton({ 
  onComplete, 
  disabled = false, 
  totalAmount,
  loading = false
}: AnimatedOrderButtonProps) {
  const [isAnimating, setIsAnimating] = useState(false)

  const handleClick = () => {
    if (disabled || isAnimating || loading) return
    
    setIsAnimating(true)
    
    // Llamar onComplete después de la animación (7.5 segundos)
    setTimeout(() => {
      onComplete()
      setIsAnimating(false)
    }, 7500)
  }

  return (
    <div className="relative">
      <button
        className={`ecofor-order-button ${isAnimating ? 'animate' : ''}`}
        onClick={handleClick}
        disabled={disabled || isAnimating || loading}
      >
        <span className="default">
          {loading ? 'Procesando...' : 'Confirmar Pedido'}
        </span>
        <span className="success">
          Pedido Confirmado
          <svg viewBox="0 0 12 10">
            <polyline points="1.5 6 4.5 9 10.5 1"></polyline>
          </svg>
        </span>
        
        {/* Elementos de la animación */}
        <div className="box"></div>
          <div className="truck">
            <div className="back">
              <div className="ecofor-logo">
                <Image 
                  src="/images/logo-ecofor.png"
                  alt="ECOFOR"
                  width={55}
                  height={45}
                  priority
                />
              </div>
            </div>
            <div className="front">
              <div className="window"></div>
            </div>
            <div className="light top"></div>
            <div className="light bottom"></div>
          </div>
        <div className="lines"></div>
      </button>
      
      {totalAmount && !isAnimating && (
        <p className="text-center text-sm text-gray-600 mt-2">
          Total a pagar: <span className="font-bold text-emerald-600">{totalAmount}</span>
        </p>
      )}
    </div>
  )
}