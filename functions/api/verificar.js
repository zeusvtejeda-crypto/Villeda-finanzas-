import { verificar } from '../../servidor/verificar.mjs';
export const onRequestPost = ({ request, env }) => verificar(request, env);
