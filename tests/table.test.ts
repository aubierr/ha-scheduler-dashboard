import { describe, expect, it } from 'vitest';
import { groupByRoom } from '../src/components/table';
import type { Item } from '../src/components/items';

const item = (name: string, rooms: string[]) => ({ name, rooms }) as Item;

describe('tableau par pièce', () => {
  it('trie les pièces, met les plannings sans pièce à la fin', () => {
    const groups = groupByRoom([item('b', ['Salon']), item('x', []), item('a', ['Salon']), item('c', ['Chambre', 'Salon'])], (a, b) => a.name.localeCompare(b.name));
    expect(groups.map(([room, list]) => [room, list.map((i) => i.name)])).toEqual([['Chambre', ['c']], ['Salon', ['a', 'b']], ['', ['x']]]);
  });
});
