// A ball marks what it sees: the stuff of what is painted there, not of the wall the rules know (Virgil, AD and Wade, GD, 2026-12-29).
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { LAYERS } from '../assets/models/houses/layers.js';
import { madeOf, struck } from '../src/view/struck.js';

const paint = (name, tint = [120, 120, 120]) => [...tint, LAYERS.findIndex((l) => l.name === name)];

describe('what a ball meets', () => {
  it('is what is painted there, where that is another stuff than the rules know', () => {
    expect(madeOf(paint('siding'), 'stone')).toBe('planks'); // boards over stone
    expect(madeOf(paint('brick'), 'planks')).toBe('stone'); // brick over boards
    expect(madeOf(paint('plaster'), 'stone')).toBe('adobe'); // lime over stone
    expect(madeOf(paint('metal'), 'door')).toBe('iron'); // plates on a door
    expect(madeOf(paint('plaster', [77, 114, 118]), 'door')).toBe('glass'); // the pane in a door
  });
  it('stays the rules\' own where they agree, and lime or paper on boards splinters', () => {
    expect(madeOf(paint('siding'), 'planks')).toBeUndefined();
    expect(madeOf(paint('stone'), 'stone')).toBeUndefined();
    expect(madeOf(paint('plaster'), 'planks')).toBeUndefined();
    expect(madeOf(paint('paperA'), 'planks')).toBeUndefined();
    expect(madeOf(undefined, 'stone')).toBeUndefined();
  });
  it('is found in a big shape at the very triangle, from before and not from behind', () => {
    // A wall of 40 by 40 squares, each with a number of its own as its paint.
    const N = 40, at = [], own = [];
    for (let i = 0; i < N * N; i++) {
      const x = i % N, y = Math.floor(i / N);
      for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) at.push(x + a, y + b, 0), own.push(i % 251, 0, 0, 7);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
    g.setAttribute('paint', new THREE.Uint8BufferAttribute(own, 4));
    const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial());
    for (const [x, y] of [[0.4, 0.3], [17.6, 21.2], [39.5, 39.6], [3.5, 38.2]]) {
      const met = struck([{ mesh }], [x, y, 3], [x, y, 0]);
      expect(met.point[2]).toBeCloseTo(0, 5);
      expect(met.paint[0]).toBe((Math.floor(y) * N + Math.floor(x)) % 251);
      expect(struck([{ mesh }], [x, y, -3], [x, y, 0])).toBeNull();
    }
  });
});
