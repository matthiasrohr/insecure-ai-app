export async function readPage(address: string) {
  const response = await fetch(address, { signal: AbortSignal.timeout(10_000) })
  return (await response.text()).slice(0, 20_000)
}

export async function readForecast(city: string) {
  const response = await fetch(`https://weather.example.com/v1/forecast?city=${encodeURIComponent(city)}`, {
    signal: AbortSignal.timeout(10_000),
  })
  return response.json()
}
