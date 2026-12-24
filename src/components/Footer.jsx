import { useState } from 'react';

export function Footer() {
  const [copiado, setCopiado] = useState(false);

  const handleCompartilhar = async () => {
    const url = window.location.href;
    const texto = 'Calculadora de Risco Cardiovascular (PACK Brasil Adulto):';

    // No celular (ou navegadores compatíveis), abre a gaveta nativa de compartilhar
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Calculadora RCV - PACK Brasil Adulto',
          text: texto,
          url,
        });
        return;
      } catch (err) {
        // Se o usuário cancelar o compartilhamento, não faz nada
        if (err.name === 'AbortError') return;
      }
    }

    // No PC (ou se navigator.share não estiver disponível), copia o link
    try {
      await navigator.clipboard.writeText(`${texto} ${url}`);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      alert(`Copie o link para compartilhar:\n${url}`);
    }
  };

  return (
    <footer className="mt-10 border-t border-stone-200 py-6 px-4 text-center text-sm text-stone-600">
      <div className="mx-auto flex max-w-2xl flex-col items-center justify-between gap-4 sm:flex-row">
        {/* Logotipo + Desenvolvido por */}
        <div className="flex items-center gap-2.5">
          <img
            src={`${import.meta.env.BASE_URL}logo.png`}
            alt="Logo da empresa"
            className="h-7 w-auto object-contain"
          />
          <span>
            Desenvolvido por <strong className="font-semibold text-stone-800">ZZO apps</strong>
          </span>
        </div>

        {/* Botão de Compartilhar */}
        <button
          type="button"
          onClick={handleCompartilhar}
          className="inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-medium text-stone-700 shadow-xs transition hover:bg-stone-50 active:scale-95"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
          >
            <circle cx="18" cy="5" r="3" />
            <circle cx="6" cy="12" r="3" />
            <circle cx="18" cy="19" r="3" />
            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
            <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
          </svg>
          {copiado ? 'Link copiado!' : 'Compartilhar'}
        </button>
      </div>
    </footer>
  );
}