import { useState } from 'react';
import { Share2, Check } from 'lucide-react';

export function ShareButton() {
  const [copiado, setCopiado] = useState(false);

  const handleCompartilhar = async () => {
    const url = window.location.href;
    const texto = 'Calculadora de Risco Cardiovascular (PACK Brasil Adulto):';

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Calculadora RCV - PACK Brasil Adulto',
          text: texto,
          url,
        });
        return;
      } catch (err) {
        if (err.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(`${texto} ${url}`);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      alert(`Copie o link para compartilhar:\n${url}`);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCompartilhar}
      className="focus-earth mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#009EAA] px-4 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-[#008995] active:scale-[0.99]"
    >
      {copiado ? (
        <>
          <Check className="h-4 w-4 text-white" />
          <span>Link copiado!</span>
        </>
      ) : (
        <>
          <Share2 className="h-4 w-4" />
          <span>Compartilhar calculadora</span>
        </>
      )}
    </button>
  );
}