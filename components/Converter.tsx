'use client'

import { Input } from '@/components/ui/input'
import { formatCurrency } from '@/lib/utils'
import { ConverterProps } from '@/type'
import Image from 'next/image'
import { useState } from 'react'

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const Converter = ({ symbol, icon, priceList }: ConverterProps) => {
  const [currency, setCurrency] = useState('usd')
  const [amount, setAmount] = useState('10')

  const convertedPrice = (parseFloat(amount) || 0) * (priceList[currency] || 0)
  return (
    <div id='converter'>
      <h4>{symbol.toUpperCase()} Converter</h4>

      <div className='panel'>
        <div className='input-wrapper'>
          <Input
            type='number'
            placeholder='Amount'
            value={amount}
            onChange={e => setAmount(e.target.value)}
            className='input'
          />
          <div className='coin-info'>
            <Image src={icon} alt={symbol} width={20} height={20} />
            <p>{symbol.toUpperCase()}</p>
          </div>
        </div>
      </div>

      <div className='divider'>
        <div className='line' />
        <Image src='/converter.svg' alt='converter' className='icon' width={32} height={32} />
      </div>

      <div className='output-wrapper'>
        <p>{formatCurrency(convertedPrice, 2, currency, false)}</p>

        <Select value={currency} onValueChange={setCurrency}>
          <SelectTrigger className='select-trigger'>
            <SelectValue placeholder='Select' className='select-value'>
              {' '}
              {currency.toUpperCase()}{' '}
            </SelectValue>
          </SelectTrigger>
          <SelectContent className='select-content' data-converter>
            <SelectGroup>
              {Object.keys(priceList).map(currencyCode => (
                <SelectItem key={currencyCode} value={currencyCode}>
                  {currencyCode.toUpperCase()}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}

export default Converter
