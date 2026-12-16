import { createState, idx, totalWater } from './state.js';
import { render2d } from './renderer2d.js';

const COLS = 60, ROWS = 40, CELL_SIZE = 10
const state = createState(COLS, ROWS);

const canvas = document.getElementById('simCanvas'); // match your <canvas> id in index.html
const ctx = canvas.getContext('2d');

canvas.width = COLS * CELL_SIZE 
canvas.height = ROWS * CELL_SIZE


console.log(state.elevation[idx(COLS, 0, 0)]);
console.log(state.elevation[idx(COLS, 30, 20)]);
console.log(render2d(ctx, state, CELL_SIZE));
console.log('Total water:', totalWater(state));