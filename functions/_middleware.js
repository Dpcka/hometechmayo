// Public content negotiation only; API and Access-protected paths pass through.
export {handleMarkdown as onRequest} from '../server/markdown/negotiation.mjs';
