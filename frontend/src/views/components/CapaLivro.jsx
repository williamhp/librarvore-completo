import { useState } from 'react';

const LOGO_CAPA = '/assets/img/logo-librarvore-colorida.png';
const COVER_PALETTES = [
  { fundo: '#3d4d38', detalhe: '#e5c875' },
  { fundo: '#8b3c32', detalhe: '#f0d7a2' },
  { fundo: '#35596b', detalhe: '#e6c77e' },
  { fundo: '#66513d', detalhe: '#ead7a4' },
  { fundo: '#4e4265', detalhe: '#e7cc88' },
  { fundo: '#76512d', detalhe: '#f1daa2' },
];

function linhasDeTexto(value, maxLength, maxLines) {
  const words = String(value || '').trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';

  words.forEach((word) => {
    const candidate = line ? `${line} ${word}` : word;
    if (candidate.length > maxLength && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  });
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    lines.length = maxLines;
    lines[maxLines - 1] = `${lines[maxLines - 1].slice(0, maxLength - 1)}…`;
  }
  return lines;
}

function CapaIlustrada({ livro, className }) {
  const seed = String(livro.id || livro.titulo).split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const palette = COVER_PALETTES[seed % COVER_PALETTES.length];
  const titleLines = linhasDeTexto(livro.titulo, 15, 4);
  const authorLines = linhasDeTexto(livro.autor, 22, 2);
  const titleStart = 88 - ((titleLines.length - 1) * 8);

  return <span
    className={`us-capa us-capa--gerada ${className}`.trim()}
    role="img"
    aria-label={`Capa ilustrada de ${livro.titulo}${livro.autor ? `, por ${livro.autor}` : ''}`}
  >
    <svg className="us-capa__arte" viewBox="0 0 120 180" aria-hidden="true" focusable="false">
      <rect width="120" height="180" fill={palette.fundo} />
      <rect x="6" y="6" width="108" height="168" rx="2" fill="none" stroke={palette.detalhe} strokeWidth="1.5" />
      <path d="M20 22h80M20 158h80" stroke={palette.detalhe} strokeWidth="1" opacity=".8" />
      <circle cx="60" cy="39" r="13" fill="none" stroke={palette.detalhe} strokeWidth="1.5" />
      <path d="M60 48V29m0 7c-8-1-10-6-10-10 6 0 10 3 10 10Zm0 4c8-1 10-6 10-10-6 0-10 3-10 10Z" fill="none" stroke={palette.detalhe} strokeWidth="1.5" strokeLinejoin="round" />
      <text x="60" y={titleStart} textAnchor="middle" fill="#fff9e6" fontFamily="Georgia, serif" fontSize="11" fontWeight="700">
        {titleLines.map((line, index) => <tspan key={`${line}-${index}`} x="60" dy={index === 0 ? 0 : 17}>{line}</tspan>)}
      </text>
      <path d="M45 134c5-4 10-4 15 0 5-4 10-4 15 0v12c-5-4-10-4-15 0-5-4-10-4-15 0Z" fill="none" stroke={palette.detalhe} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M60 134v12" stroke={palette.detalhe} strokeWidth="1.2" />
      <text x="60" y="163" textAnchor="middle" fill={palette.detalhe} fontFamily="Arial, sans-serif" fontSize="6">
        {authorLines.map((line, index) => <tspan key={`${line}-${index}`} x="60" dy={index === 0 ? 0 : 7}>{line}</tspan>)}
      </text>
    </svg>
  </span>;
}

export default function CapaLivro({ livro, className = '' }) {
  const capaInformada = Boolean(livro?.capaUrl?.trim());
  const [falhou, setFalhou] = useState(false);

  if ((!capaInformada || falhou) && livro?.titulo) {
    return <CapaIlustrada livro={livro} className={className} />;
  }

  const usarLogo = !capaInformada || falhou;
  function usarLogoSeCapaFalhar(event) {
    const imagem = event.currentTarget;
    if (imagem.src.endsWith(LOGO_CAPA)) {
      imagem.hidden = true;
      return;
    }
    setFalhou(true);
  }

  return (
    <span className={`us-capa ${usarLogo ? 'us-capa--logo' : ''} ${className}`.trim()}>
      <img
        className={usarLogo ? 'us-capa__imagem--logo' : undefined}
        src={usarLogo ? LOGO_CAPA : livro.capaUrl}
        alt={`Capa de ${livro?.titulo || 'livro da Librárvore'}`}
        loading="lazy"
        onError={usarLogoSeCapaFalhar}
      />
    </span>
  );
}
