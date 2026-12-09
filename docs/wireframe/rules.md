# Wireframe Rules (Whimsical-Style Mid-Low Fidelity)

1. **Visual Aesthetic:** Match Whimsical's wireframe style—clean system sans-serif typography, soft slate-gray palette (`#f8fafc` background, `#ffffff` containers, `#cbd5e1` borders, `#64748b` muted text, `#0f172a` primary text), `6px` border-radius, and generous whitespace.
2. **Not Designed:** Do not apply brand colors, stock photos, gradients, drop shadows, or custom illustrations. Keep everything strictly schematic and structural.
3. **Wireframe Media Placeholders:** Render all image/media slots as framed boxes (`#f1f5f9` fill, `1px solid #cbd5e1` border) with diagonal cross-lines or a centered `[IMG]` label.
4. **Minimal Separate CSS:** Keep all styles in `wireframe.css` (or pair a single classless base like Pico CSS CDN with `wireframe.css`). Keep CSS concise and token-driven.
5. **Scope Discipline:** Build only the sections explicitly requested in the current step.
6. **Spacing and Backgrounds:**
   - `wf-section` and `wf-section-alt` are page-level bands. Each adds `72px` vertical padding and alternates a white or grey background. Use them only for full-width top-level sections.
   - Never use `wf-section` or `wf-section-alt` inside a grid, card list or side column. They double the padding and leave alternating white/grey bands in the layout. Use the local card class instead (for example `wf-innov-section`).
   - Keep to the repo spacing scale: card padding `32px` (`24px` on mobile), sibling-card gap `24px` (`20px` on mobile), heading to body `24px`, section start `48px` (`32px` on mobile).
   - Verify backgrounds and gaps with screenshots at `1440 × 900` and `390 × 844`, not with tests alone.