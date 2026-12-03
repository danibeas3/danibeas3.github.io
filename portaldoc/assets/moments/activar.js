import montarContador from './counter-rolls/moment.js';
import {once, still} from './lib.js';

const calculo = document.querySelector('[data-moment="counter-rolls"]');
if (calculo) montarContador(calculo, {}, {once, reduced: still});
