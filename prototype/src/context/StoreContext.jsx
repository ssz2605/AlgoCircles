import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { initialCircles } from '../data/circles';

const StoreContext = createContext(null);
const clone = (v) => JSON.parse(JSON.stringify(v));

export function StoreProvider({ children }) {
  const [circles, setCircles] = useState(() => clone(initialCircles));
  const [modalOpen, setModalOpen] = useState(false);

  const setRequest = useCallback((circleId, memberId, status) => {
    setCircles((list) =>
      list.map((c) =>
        c.id !== circleId
          ? c
          : { ...c, requests: c.requests.map((r) => (r.id === memberId ? { ...r, status } : r)) },
      ),
    );
  }, []);

  const addCircle = useCallback((circle) => setCircles((list) => [circle, ...list]), []);
  const reset = useCallback(() => {
    setCircles(clone(initialCircles));
    setModalOpen(false);
  }, []);

  const value = useMemo(
    () => ({
      circles,
      addCircle,
      reset,
      approve: (cid, mid) => setRequest(cid, mid, 'approved'),
      decline: (cid, mid) => setRequest(cid, mid, 'declined'),
      modalOpen,
      openNewCircle: () => setModalOpen(true),
      closeNewCircle: () => setModalOpen(false),
    }),
    [circles, modalOpen, addCircle, reset, setRequest],
  );
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export const useStore = () => useContext(StoreContext);

/** Seats taken = members + approved requests. */
export const seatsTaken = (c) => c.members.length + c.requests.filter((r) => r.status === 'approved').length;
