import { completarOAuth } from '../../servidor/decap-oauth.mjs';
export const onRequestGet = ({ request, env }) => completarOAuth(request, env);
