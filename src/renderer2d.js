import { idx } from './state.js';

export function render2d(ctx, state, cellSize){
    for (let row = 0; row < state.rows; row++) {
        for (let col = 0; col < state.cols; col++) {
            const i = idx(state.cols, col, row);
            const h = state.elevation[i];
            const t = Math.max(0, Math.min(1, h / 10));
            const lightness = 20 + t * 60;
            ctx.fillStyle = `hsl(110, 35%, ${lightness}%)`;
            ctx.fillRect(col * cellSize, row * cellSize, cellSize, cellSize);

            const w = state.water[i];

            if (w > 0.001) {
  const alpha = Math.min(0.85, w / 3);
  ctx.fillStyle = `rgba(30, 130, 255, ${alpha})`;
  ctx.fillRect(col * cellSize, row * cellSize, cellSize, cellSize);
}
        }
    }
}