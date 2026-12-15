/** Simula la espera de la red en los mocks. Archivo aparte para no crear ciclos entre mocks. */
export const esperarRed = () => new Promise((resolve) => setTimeout(resolve, 400));
