// "Pridať do zostavy" + "Porovnať" on a product page.
import { useState } from 'preact/hooks';
import { CAT, SLOT, type CategoryKey } from '@/lib/catalog/categories';
import { addToCurrent, currentBuild } from './buildStore';
import { addCompare, MAX_COMPARE } from './compareStore';
import { I } from './ui';

export default function ProductActions({ id, cat }: { id: string; cat: CategoryKey }) {
  const [msg, setMsg] = useState('');
  const slot = CAT[cat].slot;
  const add = () => {
    addToCurrent({ slot, id, qty: 1 }, SLOT[slot].multi);
    setMsg(`Pridané do zostavy „${currentBuild().name}“.`);
  };
  const cmp = () => {
    const c = addCompare(cat, id);
    setMsg(`V porovnaní: ${c.ids.length} z ${MAX_COMPARE}.`);
  };
  return (
    <div>
      <div class="flex flex-wrap gap-2">
        <button type="button" class="btn btn-primary" onClick={add}>
          <I n="plus" size={16} />
          Pridať do zostavy
        </button>
        <button type="button" class="btn" onClick={cmp}>
          <I n="scale" size={16} />
          Porovnať
        </button>
      </div>
      <p class="mt-2 min-h-[20px] text-[13px] text-ink-2" role="status" aria-live="polite">
        {msg && (
          <>
            {msg}{' '}
            <a class="link" href={msg.startsWith('V porovnaní') ? `/porovnanie/` : '/konfigurator/'}>
              {msg.startsWith('V porovnaní') ? 'Otvoriť porovnanie' : 'Otvoriť konfigurátor'}
            </a>
          </>
        )}
      </p>
    </div>
  );
}
