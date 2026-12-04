import { iniciarOAuth } from '../../servidor/decap-oauth.mjs';
export const onRequestGet = ({ request, env }) => iniciarOAuth(request, env);
