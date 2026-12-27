import { registrarClic, resumenClics } from '../../servidor/clics.mjs';
export const onRequestPost = ({ request, env }) => registrarClic(request, env);
export const onRequestGet = ({ env }) => resumenClics(env);
