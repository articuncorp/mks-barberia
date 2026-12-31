import { crearApp } from './app';
import { config } from './comun/config';
import { registro } from './comun/registro';

const app = crearApp();

app.listen(config.PORT, () => {
  registro.info(`API escuchando en http://localhost:${config.PORT}`);
});