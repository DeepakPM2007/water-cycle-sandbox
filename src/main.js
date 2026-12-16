import { createState, idx, totalWater } from './state.js';
import { render2d } from './renderer2d.js';
import { stepFlow } from './sim.js';

const COLS = 60, ROWS = 40, CELL_SIZE = 10
const state = createState(COLS, ROWS);

const canvas = document.getElementById('simCanvas'); // match your <canvas> id in index.html
const ctx = canvas.getContext('2d');

canvas.width = COLS * CELL_SIZE 
canvas.height = ROWS * CELL_SIZE

const initialWater = totalWater(state);
let tick = 0;

function loop(){
    tick++;
    stepFlow(state);
    render2d(ctx, state, CELL_SIZE);
    if(tick % 60 === 0){
        const current = totalWater(state);
        const drift = Math.abs(current - initialWater);
        console.log('Current water:', current.toFixed(6));
        console.log('Drift:', drift.toExponential(2));
    }
       requestAnimationFrame(loop);
}
requestAnimationFrame(loop);