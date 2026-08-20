export function parseOAuthBody(body: string): Record<string, string> {
  const jsonStr =
    '{ "' + body.replace(/&/g, '", "').replace(/=/g, '": "') + '"}';
  return JSON.parse(jsonStr) as Record<string, string>;
}
