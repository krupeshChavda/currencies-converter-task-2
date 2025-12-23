import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [amount, setAmount] = useState(1)
  const [fromCurrency, setFromCurrency] = useState('USD')
  const [toCurrency, setToCurrency] = useState('EUR')
  const [exchangeRate, setExchangeRate] = useState(null)
  const [convertedAmount, setConvertedAmount] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const currencies = [
    'USD', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'CNY', 'SEK', 'NZD',
    'MXN', 'SGD', 'HKD', 'NOK', 'TRY', 'RUB', 'INR', 'BRL', 'ZAR', 'KRW'
  ]

  const fetchExchangeRate = async () => {
    if (fromCurrency === toCurrency) {
      setExchangeRate(1)
      setConvertedAmount(amount)
      return
    }

    setLoading(true)
    setError(null)
    
    try {
      const response = await fetch(
        `https://api.exchangerate-api.com/v4/latest/${fromCurrency}`
      )
      
      if (!response.ok) {
        throw new Error('Failed to fetch exchange rates')
      }
      
      const data = await response.json()
      const rate = data.rates[toCurrency]
      
      if (!rate) {
        throw new Error('Currency not supported')
      }
      
      setExchangeRate(rate)
      setConvertedAmount((amount * rate).toFixed(2))
    } catch (err) {
      setError(err.message)
      setExchangeRate(null)
      setConvertedAmount(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchExchangeRate()
  }, [amount, fromCurrency, toCurrency])

  const swapCurrencies = () => {
    setFromCurrency(toCurrency)
    setToCurrency(fromCurrency)
  }

  return (
    <div className="app">
      <div className="container">
        <h1 className="title">Currency Converter</h1>
        <p className="subtitle">Get real-time exchange rates</p>
        
        <div className="converter-card">
          <div className="input-group">
            <label>Amount</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              min="0"
              step="0.01"
              className="amount-input"
            />
          </div>
          
          <div className="currency-row">
            <div className="currency-group">
              <label>From</label>
              <select
                value={fromCurrency}
                onChange={(e) => setFromCurrency(e.target.value)}
                className="currency-select"
              >
                {currencies.map(currency => (
                  <option key={currency} value={currency}>{currency}</option>
                ))}
              </select>
            </div>
            
            <button onClick={swapCurrencies} className="swap-btn">
              ⇄
            </button>
            
            <div className="currency-group">
              <label>To</label>
              <select
                value={toCurrency}
                onChange={(e) => setToCurrency(e.target.value)}
                className="currency-select"
              >
                {currencies.map(currency => (
                  <option key={currency} value={currency}>{currency}</option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="result-section">
            {loading && <div className="loading">Converting...</div>}
            {error && <div className="error">{error}</div>}
            {convertedAmount && !loading && !error && (
              <div className="result">
                <div className="converted-amount">
                  {amount} {fromCurrency} = {convertedAmount} {toCurrency}
                </div>
                {exchangeRate && (
                  <div className="exchange-rate">
                    1 {fromCurrency} = {exchangeRate.toFixed(4)} {toCurrency}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
