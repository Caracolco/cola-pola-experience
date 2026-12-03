import { useEffect, useState } from 'react';
import { votes, type Tallies } from '../lib/votes';

export function useTallies(): Tallies {
  const [t, setT] = useState<Tallies>(() => votes().snapshot());
  useEffect(() => votes().subscribe(setT), []);
  return t;
}
