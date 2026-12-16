import { idx } from './state.js';

const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

export  function stepFlow(state){
    const delta = new Float64Array(state.cols * state.rows);

    for (let row = 0; row < state.rows; row++) {
        for (let col = 0; col < state.cols; col++) {

           


            const i = idx(state.cols, col, row);
            let w = state.water[i];
            let myHeight = state.elevation[i] + w;

             if (w <= 0) continue; 

            const lower = []; 
            let totalDiff = 0;

            const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
for (const dir of dirs) {
  const nc = col + dir[0]; 
  const nr = row + dir[1]; 
  if(nc < 0 || nc >= state.cols || nr < 0 || nr >= state.rows) continue;
  const ni = idx(state.cols, nc, nr);
  let diff = myHeight - (state.elevation[ni] + state.water[ni]);
  if (diff > 0) {
    lower.push({ ni: ni, diff: diff});
    totalDiff += diff;
  }
}
 if(totalDiff > 0){
    const totalOut = Math.min(w*0.5, totalDiff * 0.125);

    for(const n of lower){
        const flow = totalOut * (n.diff / totalDiff);
        delta[n.ni] += flow;
        delta[i] -= flow;
    }
 }

        }
    }
    for(let i = 0; i < state.water.length; i++){
        state.water[i] += delta[i];
    }
}