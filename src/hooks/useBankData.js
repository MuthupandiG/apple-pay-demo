import { useCallback, useEffect, useState } from 'react';
import { request, onApiLog } from '../api/mockApi';

/** Single source of truth for cards, transactions, default Wallet card and API log. */
export default function useBankData() {
  const [cards, setCards] = useState([]);
  const [txns, setTxns] = useState([]);
  const [log, setLog] = useState([]);
  const [preferredId, setPreferredId] = useState(null);

  const refresh = useCallback(async () => {
    const [nextCards, nextTxns] = await Promise.all([
      request('GET', '/cards'),
      request('GET', '/transactions'),
    ]);
    setCards(nextCards);
    setTxns(nextTxns);
  }, []);

  useEffect(() => {
    refresh();
    return onApiLog((entry) => setLog((prev) => [entry, ...prev].slice(0, 30)));
  }, [refresh]);

  const walletCards = cards.filter((c) => c.provisioned);
  // Default = the user's choice if still in Wallet, otherwise the first Wallet card.
  const defaultCardId = walletCards.some((c) => c.id === preferredId)
    ? preferredId
    : (walletCards[0]?.id ?? null);

  return { cards, txns, log, walletCards, defaultCardId, setDefaultCardId: setPreferredId, refresh };
}
