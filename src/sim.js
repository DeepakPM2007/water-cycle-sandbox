import { idx } from './state.js';

const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

export  function stepFlow(state){
    const delta = new Float64Array(state.cols * state.rows);

    for (let row = 0; row < state.rows; row++) {
        for (let col = 0; col < state.cols; col++) {

            if (w <= 0) continue; 


            const i = idx(state.cols, col, row);
            let w = state.water[i];
            let myHeight = state.elevation[i] + w;

            const lower = []; 
            let totalDiff = 0;

            const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
for (const dir of dirs) {
  const nc = col + dir[0]; // neighbor column
  const nr = row + dir[1]; // neighbor row
}

        }
    }
}