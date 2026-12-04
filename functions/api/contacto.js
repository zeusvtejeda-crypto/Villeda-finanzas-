import { recibirContacto } from '../../servidor/contactos.mjs';
export const onRequestPost = ({ request, env }) => recibirContacto(request, env);
