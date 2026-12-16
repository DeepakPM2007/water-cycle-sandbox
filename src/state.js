export function idx(cols, col, row){
    return row * cols + col;
}
export function createState(cols, rows){
    const elevation = new Float64Array(cols * rows);
    const water = new Float64Array(cols * rows);
    for( let row = 0; row < rows ; row++){
        for( let col = 0; col < cols ; col++){
                  const dx = col - cols / 2;
                   const dy = row - rows / 2;
                   const dist= Math.sqrt(dx * dx + dy * dy);
                   elevation[idx(cols, col, row)] = dist * 0.25;
                   const i = idx(cols, col, row);
                   if (col >= 5 && col < 15 && row >= 5 && row < 15) {
                     water[i] = 2.0;
}

        }
    }

    
    return {cols, rows, elevation, water};
    
}
export function totalWater(state){
    let total = 0;
    for (let i = 0; i < state.water.length; i++) {
        total += state.water[i];
    }
    return total;
}
   