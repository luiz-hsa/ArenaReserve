// Coordenadas de Rio Doce / Zona Norte de Olinda - PE
const LAT_OLINDA = -7.9625;
const LON_OLINDA = -34.8430;

export async function buscarClimaAtual() {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${LAT_OLINDA}&longitude=${LON_OLINDA}&current=temperature_2m&hourly=precipitation_probability,precipitation&timezone=America%2FRecife`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Erro ao buscar dados meteorológicos');
  }

  const data = await response.json();
  const horaAtual = new Date().getHours();

  return {
    temperature: Math.round(data.current?.temperature_2m ?? 30),
    chanceChuva: data.hourly?.precipitation_probability?.[horaAtual] ?? 0,
    precipitacaoMm: data.hourly?.precipitation?.[horaAtual] ?? 0,
  };
}