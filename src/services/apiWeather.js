export async function buscarClimaAtual() {
  const url =
    'https://api.open-meteo.com/v1/forecast?latitude=-8.05&longitude=-34.90&current=temperature_2m,precipitation,weather_code&hourly=precipitation_probability&forecast_days=1&timezone=America%2FRecife';

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Falha na comunicação com o servidor de clima.');
  }

  const data = await response.json();
  const horaAtual = new Date().getHours();

  return {
    temperature: data.current.temperature_2m,
    precipitacaoMm: data.current.precipitation,
    chanceChuva: data.hourly?.precipitation_probability?.[horaAtual] ?? 0,
  };
}