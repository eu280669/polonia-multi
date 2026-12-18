const SOURCE = 'https://lotostats.ro/rezultate-multi-polonia-20-80';

function decodeEntities(value = '') {
  return value
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
}

function cellText(html = '') {
  return decodeEntities(html
    .replace(/<br\s*\/?\s*>/gi, ' ')
    .replace(/<\/(p|div|li)\s*>/gi, ' ')
    .replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function parseRows(html) {
  const rows = html.match(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi) || [];
  const output = [];
  for (const row of rows) {
    const cells = row.match(/<t[dh]\b[^>]*>[\s\S]*?<\/t[dh]>/gi) || [];
    if (cells.length < 2) continue;
    const dateText = cellText(cells[0]);
    const resultText = cellText(cells[1]);
    const dateMatch = dateText.match(/(20\d{2})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2})/);
    if (!dateMatch) continue;

    // LotoStats displays the draw time/date again in the result cell,
    // followed by 20 drawn numbers and the bonus number.
    const cleaned = resultText
      .replace(/\b\d{2}:\d{2}\b/g, ' ')
      .replace(/\b20\d{2}-\d{2}-\d{2}\b/g, ' ');
    const numbers = (cleaned.match(/\b(?:[1-9]|[1-7]\d|80)\b/g) || []).map(Number);
    const main = numbers.slice(0, 20);
    if (main.length !== 20 || new Set(main).size !== 20) continue;

    output.push({
      date: `${dateMatch[1]}-${dateMatch[2]}-${dateMatch[3]}T${dateMatch[4]}:${dateMatch[5]}`,
      nums: main.sort((a, b) => a - b)
    });
  }
  return output;
}

export default async () => {
  try {
    const response = await fetch(SOURCE, {
      headers: {
        'user-agent': 'Mozilla/5.0 (compatible; PoloniaStatLab/1.0)',
        'accept': 'text/html,application/xhtml+xml'
      },
      redirect: 'follow'
    });
    if (!response.ok) {
      return new Response(JSON.stringify({ error: `LotoStats a răspuns cu HTTP ${response.status}.` }), {
        status: 502,
        headers: { 'content-type': 'application/json; charset=utf-8' }
      });
    }
    const html = await response.text();
    const draws = parseRows(html);
    if (!draws.length) {
      return new Response(JSON.stringify({ error: 'Pagina a fost accesată, dar formatul rezultatelor nu a putut fi recunoscut.' }), {
        status: 502,
        headers: { 'content-type': 'application/json; charset=utf-8' }
      });
    }
    return new Response(JSON.stringify({ source: SOURCE, count: draws.length, draws }), {
      status: 200,
      headers: {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': 'no-store'
      }
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: `Nu s-a putut contacta LotoStats: ${error.message}` }), {
      status: 502,
      headers: { 'content-type': 'application/json; charset=utf-8' }
    });
  }
};

