/**
 * Pure SVG Architectural Drafting Engine (MDH-01 Dream House Blueprint).
 * Generates crisp cyanotype CAD-style drawings for all 6 sheets:
 *   L01 Site & Foundation · L02 Ground Floor · L03 Upper Floor
 *   L04 Roof & Solar · Cross Section A-A · West Elevation
 * Zero external dependencies. All layers toggleable via parent class names.
 */

function fmtLen(meters, useImperial) {
  if (useImperial) {
    const ft = meters * 3.28084;
    const whole = Math.floor(ft);
    const inches = Math.round((ft - whole) * 12);
    return inches === 12 ? `${whole + 1}'-0"` : `${whole}'-${inches}"`;
  }
  return `${meters.toFixed(2)} m`;
}

function defsBlock(prefix) {
  return `
    <defs>
      <pattern id="${prefix}-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="8" stroke="rgba(246,241,232,0.22)" stroke-width="1"/>
      </pattern>
      <pattern id="${prefix}-stone" width="14" height="10" patternUnits="userSpaceOnUse">
        <path d="M0 5H14M7 0V5M0 5V10M14 5V10" stroke="rgba(246,241,232,0.2)" stroke-width="0.7" fill="none"/>
      </pattern>
      <pattern id="${prefix}-grid-s" width="20" height="20" patternUnits="userSpaceOnUse">
        <path d="M20 0H0V20" fill="none" stroke="rgba(246,241,232,0.05)" stroke-width="0.6"/>
      </pattern>
      <pattern id="${prefix}-cantilever" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
        <line x1="0" y1="0" x2="0" y2="10" stroke="rgba(201,153,104,0.28)" stroke-width="1.2"/>
      </pattern>
      <pattern id="${prefix}-earth" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="16" stroke="rgba(201,153,104,0.14)" stroke-width="0.9"/>
        <line x1="4" y1="0" x2="4" y2="16" stroke="rgba(246,241,232,0.06)" stroke-width="0.9"/>
      </pattern>
      <marker id="${prefix}-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M0 1L10 5L0 9z" fill="#8AD1A4"/>
      </marker>
      <marker id="${prefix}-arrow-warm" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M0 1L10 5L0 9z" fill="#C99968"/>
      </marker>
    </defs>`;
}

function dimH(x1, x2, y, label, extY = null) {
  const mx = (x1 + x2) / 2;
  const ext = extY !== null
    ? `<line x1="${x1}" y1="${extY}" x2="${x1}" y2="${y + 5}" class="bp-dim-ext"/><line x1="${x2}" y1="${extY}" x2="${x2}" y2="${y + 5}" class="bp-dim-ext"/>`
    : "";
  return `
    <g class="bp-dim">
      ${ext}
      <line x1="${x1 - 4}" y1="${y}" x2="${x2 + 4}" y2="${y}" class="bp-dim-line"/>
      <line x1="${x1 - 4}" y1="${y + 4}" x2="${x1 + 4}" y2="${y - 4}" class="bp-dim-tick"/>
      <line x1="${x2 - 4}" y1="${y + 4}" x2="${x2 + 4}" y2="${y - 4}" class="bp-dim-tick"/>
      <rect x="${mx - 26}" y="${y - 12}" width="52" height="12" fill="rgba(21,19,16,0.9)" rx="1"/>
      <text x="${mx}" y="${y - 3}" text-anchor="middle" class="bp-dim-txt">${label}</text>
    </g>`;
}

function dimV(y1, y2, x, label, extX = null) {
  const my = (y1 + y2) / 2;
  const ext = extX !== null
    ? `<line x1="${extX}" y1="${y1}" x2="${x - 5}" y2="${y1}" class="bp-dim-ext"/><line x1="${extX}" y1="${y2}" x2="${x - 5}" y2="${y2}" class="bp-dim-ext"/>`
    : "";
  return `
    <g class="bp-dim">
      ${ext}
      <line x1="${x}" y1="${y1 - 4}" x2="${x}" y2="${y2 + 4}" class="bp-dim-line"/>
      <line x1="${x - 4}" y1="${y1 + 4}" x2="${x + 4}" y2="${y1 - 4}" class="bp-dim-tick"/>
      <line x1="${x - 4}" y1="${y2 + 4}" x2="${x + 4}" y2="${y2 - 4}" class="bp-dim-tick"/>
      <rect x="${x - 7}" y="${my - 26}" width="14" height="52" fill="rgba(21,19,16,0.9)" rx="1"/>
      <text x="${x + 3}" y="${my}" text-anchor="middle" class="bp-dim-txt" transform="rotate(-90 ${x} ${my})">${label}</text>
    </g>`;
}

function gridBubble(x, y, label) {
  return `
    <g>
      <circle cx="${x}" cy="${y}" r="11" fill="rgba(21,19,16,0.9)" stroke="#88C5DA" stroke-width="1.2"/>
      <text x="${x}" y="${y + 3.5}" text-anchor="middle" class="bp-grid-label">${label}</text>
    </g>`;
}

function northArrow(x, y) {
  return `
    <g transform="translate(${x} ${y})" class="bp-north">
      <circle cx="0" cy="0" r="18" fill="rgba(21,19,16,0.78)" stroke="#CFC6B8" stroke-width="1"/>
      <path d="M0 -13 L6 6 L0 2 L-6 6 Z" fill="#F6F1E8"/>
      <text x="0" y="-21" text-anchor="middle" class="bp-dim-txt">N</text>
    </g>`;
}

function scaleBar(x, y, useImp) {
  const ticks = useImp ? ["0", "6'", "12'", "18'"] : ["0", "2m", "4m", "6m"];
  return `
    <g transform="translate(${x} ${y})" class="bp-scalebar">
      <rect x="0" y="0" width="40" height="5" fill="#F6F1E8"/>
      <rect x="40" y="0" width="40" height="5" fill="none" stroke="#F6F1E8" stroke-width="1"/>
      <rect x="80" y="0" width="40" height="5" fill="#F6F1E8"/>
      <text x="0" y="15" class="bp-micro">${ticks[0]}</text>
      <text x="40" y="15" text-anchor="middle" class="bp-micro">${ticks[1]}</text>
      <text x="80" y="15" text-anchor="middle" class="bp-micro">${ticks[2]}</text>
      <text x="120" y="15" text-anchor="end" class="bp-micro">${ticks[3]}</text>
    </g>`;
}

function planGridAxes(originX, originY, w, h) {
  const xs = [originX, originX + w * 0.28, originX + w * 0.56, originX + w * 0.78, originX + w];
  const xLabels = ["A", "B", "C", "D", "E"];
  const ys = [originY, originY + h * 0.52, originY + h];
  const yLabels = ["1", "2", "3"];
  return `
    <g class="bp-layer-grid">
      ${xs
        .map(
          (x, i) => `
        <line x1="${x}" y1="${originY - 32}" x2="${x}" y2="${originY + h + 28}" class="bp-axis"/>
        ${gridBubble(x, originY - 42, xLabels[i])}`
        )
        .join("")}
      ${ys
        .map(
          (y, i) => `
        <line x1="${originX - 32}" y1="${y}" x2="${originX + w + 28}" y2="${y}" class="bp-axis"/>
        ${gridBubble(originX - 42, y, yLabels[i])}`
        )
        .join("")}
    </g>`;
}

/* =====================================================================
 * SHEET A-101.1 — L01 SITE & FOUNDATION PLAN
 * ===================================================================== */
function svgL01(useImp) {
  const ox = 150, oy = 148, fw = 580, fh = 310;
  const colsX = [ox, ox + fw * 0.28, ox + fw * 0.56, ox + fw * 0.78, ox + fw];
  const colsY = [oy, oy + fh * 0.52, oy + fh];

  const footings = [];
  colsX.forEach((cx) => {
    colsY.forEach((cy) => {
      const sz = cx === ox || cy === oy + fh ? 40 : 34;
      footings.push(`
        <rect x="${cx - sz / 2}" y="${cy - sz / 2}" width="${sz}" height="${sz}" fill="url(#l01-hatch)" stroke="#F6F1E8" stroke-width="1.3"/>
        <rect x="${cx - 6}" y="${cy - 6}" width="12" height="12" fill="#F6F1E8"/>
      `);
    });
  });

  return `
    <svg class="bp-svg" viewBox="0 0 920 628" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Sheet A-101.1 Foundation and Site Plan">
      ${defsBlock("l01")}
      <rect x="12" y="12" width="896" height="604" fill="url(#l01-grid-s)" stroke="rgba(201,153,104,0.34)" stroke-width="1.2"/>
      <rect x="18" y="18" width="884" height="592" fill="none" stroke="rgba(246,241,232,0.12)" stroke-width="0.8"/>

      <text x="34" y="42" class="bp-sheet-heading">SHEET A-101.1 · SITE, FOUNDATION &amp; FOOTING PLAN</text>
      <text x="34" y="57" class="bp-sheet-sub">SCALE 1:100 · EL -1.20m TO ±0.00m · 12× RC FOOTINGS (F1/F2) + TIE BEAMS + CISTERN</text>

      <!-- Topographic Ridge Contour Lines -->
      <g opacity="0.45">
        <path d="M28 525 Q210 475 430 505 T890 462" fill="none" stroke="#CFC6B8" stroke-width="0.9" stroke-dasharray="6 4"/>
        <path d="M28 560 Q260 515 500 540 T890 505" fill="none" stroke="#CFC6B8" stroke-width="0.9" stroke-dasharray="6 4"/>
        <path d="M28 134 Q240 100 490 124 T890 104" fill="none" stroke="#CFC6B8" stroke-width="0.7" stroke-dasharray="4 6"/>
        <text x="48" y="516" class="bp-micro">CONTOUR -2.0m (LAKE RIDGE DROP)</text>
      </g>

      ${planGridAxes(ox, oy, fw, fh)}

      <!-- Perimeter French Drain & Retaining Wall (clickable) -->
      <g class="bp-hotspot" data-hotspot="french_drain" tabindex="0" role="button" aria-label="Perimeter French Drain and Retaining Wall">
        <rect x="${ox - 28}" y="${oy - 24}" width="${fw + 56}" height="${fh + 54}" rx="4" fill="none" stroke="#88C5DA" stroke-width="2" stroke-dasharray="8 5"/>
        <text x="${ox + fw / 2}" y="${oy + fh + 44}" text-anchor="middle" class="bp-micro" fill="#88C5DA">PERIMETER FRENCH DRAIN · 100mm PERFORATED PVC · 2% SLOPE</text>
      </g>

      <!-- Tie Beams & Slab Edge -->
      <g class="bp-layer-structure">
        <rect x="${ox}" y="${oy}" width="${fw}" height="${fh}" fill="rgba(28,25,21,0.34)" stroke="#F6F1E8" stroke-width="2.4"/>
        <line x1="${ox}" y1="${oy + fh * 0.52}" x2="${ox + fw}" y2="${oy + fh * 0.52}" stroke="#F6F1E8" stroke-width="4" opacity="0.5"/>
        <line x1="${ox + fw * 0.28}" y1="${oy}" x2="${ox + fw * 0.28}" y2="${oy + fh}" stroke="#F6F1E8" stroke-width="4" opacity="0.5"/>
        <line x1="${ox + fw * 0.56}" y1="${oy}" x2="${ox + fw * 0.56}" y2="${oy + fh}" stroke="#F6F1E8" stroke-width="4" opacity="0.5"/>
        <line x1="${ox + fw * 0.78}" y1="${oy}" x2="${ox + fw * 0.78}" y2="${oy + fh}" stroke="#F6F1E8" stroke-width="4" opacity="0.5"/>

        <!-- Hearth Mat Foundation -->
        <rect x="${ox + 185}" y="${oy + 24}" width="84" height="106" fill="url(#l01-stone)" stroke="#C99968" stroke-width="1.6"/>
        <text x="${ox + 227}" y="${oy + 73}" text-anchor="middle" class="bp-room-sub">CHIMNEY</text>
        <text x="${ox + 227}" y="${oy + 86}" text-anchor="middle" class="bp-micro">MAT FDN</text>

        <!-- 12 RC Footings (clickable) -->
        <g class="bp-hotspot" data-hotspot="footing_grid" tabindex="0" role="button" aria-label="12 Reinforced Concrete Footings F1 and F2">
          ${footings.join("")}
          <text x="${ox + 34}" y="${oy + 36}" class="bp-micro" fill="#C99968">F1 (1.6×1.6m)</text>
          <text x="${ox + fw * 0.56 - 24}" y="${oy + fh * 0.52 + 30}" class="bp-micro" fill="#C99968">F2 TYP.</text>
        </g>
      </g>

      <!-- Rainwater Cistern (clickable) -->
      <g class="bp-hotspot bp-layer-mep" data-hotspot="cistern" tabindex="0" role="button" aria-label="5000 Liter Rainwater Cistern">
        <rect x="${ox + fw - 122}" y="${oy + 24}" width="96" height="68" rx="3" fill="rgba(136,197,218,0.18)" stroke="#88C5DA" stroke-width="1.8"/>
        <circle cx="${ox + fw - 74}" cy="${oy + 58}" r="14" fill="none" stroke="#88C5DA" stroke-width="1" stroke-dasharray="3 2"/>
        <text x="${ox + fw - 74}" y="${oy + 56}" text-anchor="middle" class="bp-room-sub" fill="#88C5DA">5,000L</text>
        <text x="${ox + fw - 74}" y="${oy + 69}" text-anchor="middle" class="bp-micro" fill="#88C5DA">CISTERN</text>
      </g>

      <!-- Septic / STP Tank -->
      <g class="bp-layer-mep">
        <rect x="${ox + fw + 46}" y="${oy + 60}" width="78" height="106" rx="3" fill="rgba(138,209,164,0.1)" stroke="#8AD1A4" stroke-width="1.4" stroke-dasharray="5 3"/>
        <line x1="${ox + fw}" y1="${oy + 96}" x2="${ox + fw + 46}" y2="${oy + 96}" stroke="#8AD1A4" stroke-width="1.6" stroke-dasharray="4 3"/>
        <text x="${ox + fw + 85}" y="${oy + 109}" text-anchor="middle" class="bp-room-sub" fill="#8AD1A4">STP</text>
        <text x="${ox + fw + 85}" y="${oy + 122}" text-anchor="middle" class="bp-micro" fill="#8AD1A4">3-CHAMBER</text>
      </g>

      <!-- Entry Stone Steps (East/South side) -->
      <g class="bp-layer-furniture">
        <path d="M${ox - 68} ${oy + 132} H${ox} V${oy + 210} H${ox - 68} Z" fill="url(#l01-stone)" stroke="#CFC6B8" stroke-width="1.1"/>
        <line x1="${ox - 54}" y1="${oy + 132}" x2="${ox - 54}" y2="${oy + 210}" stroke="#CFC6B8" stroke-width="0.9"/>
        <line x1="${ox - 40}" y1="${oy + 132}" x2="${ox - 40}" y2="${oy + 210}" stroke="#CFC6B8" stroke-width="0.9"/>
        <line x1="${ox - 26}" y1="${oy + 132}" x2="${ox - 26}" y2="${oy + 210}" stroke="#CFC6B8" stroke-width="0.9"/>
        <line x1="${ox - 12}" y1="${oy + 132}" x2="${ox - 12}" y2="${oy + 210}" stroke="#CFC6B8" stroke-width="0.9"/>
        <text x="${ox - 34}" y="${oy + 224}" text-anchor="middle" class="bp-micro">STONE STAIR</text>
      </g>

      <!-- Prevailing Breeze & Sun Arc -->
      <g class="bp-layer-airflow">
        <path d="M84 360 Q145 340 205 320" fill="none" stroke="#8AD1A4" stroke-width="2" marker-end="url(#l01-arrow)"/>
        <path d="M775 280 Q825 268 860 250" fill="none" stroke="#8AD1A4" stroke-width="2" marker-end="url(#l01-arrow)"/>
        <text x="64" y="382" class="bp-micro" fill="#8AD1A4">PREVAILING / LAKE BREEZE</text>
        <path d="M820 120 Q850 185 832 248" fill="none" stroke="#C99968" stroke-width="1.5" stroke-dasharray="5 3" marker-end="url(#l01-arrow-warm)"/>
        <text x="772" y="106" class="bp-micro" fill="#C99968">SUN PATH (E → W)</text>
      </g>

      <!-- Dimensions -->
      <g class="bp-layer-dimensions">
        ${dimH(ox, ox + fw, oy + fh + 66, fmtLen(14.5, useImp), oy + fh + 2)}
        ${dimV(oy, oy + fh, ox - 74, fmtLen(9.2, useImp), ox - 2)}
        ${dimH(ox, ox + fw * 0.28, oy - 64, fmtLen(4.06, useImp), oy - 24)}
        ${dimH(ox + fw * 0.28, ox + fw * 0.56, oy - 64, fmtLen(4.06, useImp), oy - 24)}
        ${dimH(ox + fw * 0.56, ox + fw * 0.78, oy - 64, fmtLen(3.19, useImp), oy - 24)}
        ${dimH(ox + fw * 0.78, ox + fw, oy - 64, fmtLen(3.19, useImp), oy - 24)}
      </g>

      ${northArrow(858, 62)}
      ${scaleBar(750, 578, useImp)}
    </svg>`;
}

/* =====================================================================
 * SHEET A-101.2 — L02 GROUND FLOOR PLAN (MAIN LIVING LEVEL)
 * ===================================================================== */
function svgL02(useImp) {
  const ox = 150, oy = 148, fw = 580, fh = 286;
  return `
    <svg class="bp-svg" viewBox="0 0 920 628" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Sheet A-101.2 Ground Floor Plan">
      ${defsBlock("l02")}
      <rect x="12" y="12" width="896" height="604" fill="url(#l02-grid-s)" stroke="rgba(201,153,104,0.34)" stroke-width="1.2"/>
      <rect x="18" y="18" width="884" height="592" fill="none" stroke="rgba(246,241,232,0.12)" stroke-width="0.8"/>

      <text x="34" y="42" class="bp-sheet-heading">SHEET A-101.2 · GROUND FLOOR PLAN (LEVEL 02)</text>
      <text x="34" y="57" class="bp-sheet-sub">SCALE 1:75 · EL ±0.00m → +3.40m (5.80m DOUBLE-HEIGHT GREAT ROOM) · 109 m² + DECK &amp; POOL</text>

      ${planGridAxes(ox, oy, fw, fh)}

      <!-- Exterior Cedar Deck & Infinity Pool (clickable) -->
      <g class="bp-hotspot" data-hotspot="deck_pool" tabindex="0" role="button" aria-label="Weathered Cedar Deck and Infinity Pool">
        <rect x="${ox - 20}" y="${oy + fh}" width="${fw + 40}" height="106" fill="rgba(28,25,21,0.32)" stroke="#C99968" stroke-width="1.6"/>
        <path d="M${ox - 20} ${oy + fh + 22} H${ox + fw + 20} M${ox - 20} ${oy + fh + 44} H${ox + fw + 20} M${ox - 20} ${oy + fh + 66} H${ox + fw + 20} M${ox - 20} ${oy + fh + 88} H${ox + fw + 20}" stroke="rgba(201,153,104,0.18)" stroke-width="0.8"/>
        <!-- Infinity Pool Basin -->
        <rect x="${ox + 260}" y="${oy + fh + 14}" width="320" height="78" rx="2" fill="rgba(136,197,218,0.22)" stroke="#88C5DA" stroke-width="2"/>
        <path d="M${ox + 282} ${oy + fh + 38} H${ox + 558} M${ox + 298} ${oy + fh + 58} H${ox + 542}" stroke="rgba(246,241,232,0.35)" stroke-width="1" stroke-dasharray="10 6"/>
        <text x="${ox + 420}" y="${oy + fh + 52}" text-anchor="middle" class="bp-room-title" fill="#F6F1E8">INFINITY POOL</text>
        <text x="${ox + 420}" y="${oy + fh + 67}" text-anchor="middle" class="bp-micro" fill="#88C5DA">6.2m × 2.3m · HEATED BASIN · GLASS EDGE</text>
        <text x="${ox + 120}" y="${oy + fh + 55}" text-anchor="middle" class="bp-room-sub" fill="#C99968">CEDAR DECK</text>
        <text x="${ox + 120}" y="${oy + fh + 70}" text-anchor="middle" class="bp-micro">2% SLOPE OUTWARD</text>
      </g>

      <!-- Main House Interior Zone Click Targets -->
      <!-- ENTRY & STAIR -->
      <g class="bp-hotspot" data-hotspot="entry" tabindex="0" role="button" aria-label="Entry Foyer and Stone Stair Core">
        <rect x="${ox}" y="${oy}" width="162" height="${fh}" fill="rgba(38,34,28,0.3)"/>
        <text x="${ox + 81}" y="${oy + 215}" text-anchor="middle" class="bp-room-title">ENTRY</text>
        <text x="${ox + 81}" y="${oy + 231}" text-anchor="middle" class="bp-micro">4.00m × 4.05m · 16.2 m²</text>
        <!-- Staircase UP -->
        <g class="bp-layer-furniture">
          <rect x="${ox + 26}" y="${oy + 26}" width="108" height="126" fill="none" stroke="#F6F1E8" stroke-width="1.2"/>
          ${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<line x1="${ox + 26}" y1="${oy + 26 + i * 14}" x2="${ox + 134}" y2="${oy + 26 + i * 14}" stroke="#CFC6B8" stroke-width="0.9"/>`).join("")}
          <line x1="${ox + 80}" y1="${oy + 144}" x2="${ox + 80}" y2="${oy + 38}" stroke="#C99968" stroke-width="1.4" marker-end="url(#l02-arrow-warm)"/>
          <text x="${ox + 80}" y="${oy + 166}" text-anchor="middle" class="bp-micro" fill="#C99968">UP TO L03</text>
        </g>
        <!-- Pivot Door Swing -->
        <line x1="${ox}" y1="${oy + 180}" x2="${ox + 42}" y2="${oy + 180}" stroke="#F6F1E8" stroke-width="2.2"/>
        <path d="M${ox + 42} ${oy + 180} A42 42 0 0 1 ${ox} ${oy + 222}" fill="none" stroke="#88C5DA" stroke-width="1" stroke-dasharray="3 2"/>
      </g>

      <!-- GREAT ROOM & HEARTH -->
      <g class="bp-hotspot" data-hotspot="living" tabindex="0" role="button" aria-label="Great Room and Double-Height Fieldstone Hearth">
        <rect x="${ox + 162}" y="${oy}" width="256" height="${fh}" fill="rgba(38,34,28,0.2)"/>
        <text x="${ox + 292}" y="${oy + 252}" text-anchor="middle" class="bp-room-title">GREAT ROOM</text>
        <text x="${ox + 292}" y="${oy + 267}" text-anchor="middle" class="bp-micro">6.40m × 7.00m · 44.6 m² (H: 5.8m)</text>
        <!-- Fieldstone Fireplace Core -->
        <rect x="${ox + 190}" y="${oy + 2}" width="78" height="84" fill="url(#l02-stone)" stroke="#C99968" stroke-width="2"/>
        <circle cx="${ox + 229}" cy="${oy + 52}" r="11" fill="rgba(201,153,104,0.22)" stroke="#C99968" stroke-width="1.4"/>
        <text x="${ox + 229}" y="${oy + 28}" text-anchor="middle" class="bp-micro" fill="#C99968">HEARTH</text>
        <!-- Furniture -->
        <g class="bp-layer-furniture">
          <!-- Woven Rug -->
          <rect x="${ox + 192}" y="${oy + 108}" width="186" height="122" fill="none" stroke="rgba(207,198,184,0.35)" stroke-dasharray="4 3"/>
          <!-- L-Sectional Sofa -->
          <path d="M${ox + 224} ${oy + 188} H${ox + 322} V${oy + 132} H${ox + 358} V${oy + 222} H${ox + 224} Z" fill="rgba(246,241,232,0.14)" stroke="#F6F1E8" stroke-width="1.3"/>
          <rect x="${ox + 240}" y="${oy + 128}" width="64" height="36" rx="2" fill="rgba(201,153,104,0.16)" stroke="#C99968" stroke-width="1.1"/>
          <!-- 2 Lounge Armchairs -->
          <rect x="${ox + 196}" y="${oy + 132}" width="28" height="28" rx="3" fill="rgba(246,241,232,0.12)" stroke="#F6F1E8" stroke-width="1.1"/>
          <rect x="${ox + 196}" y="${oy + 168}" width="28" height="28" rx="3" fill="rgba(246,241,232,0.12)" stroke="#F6F1E8" stroke-width="1.1"/>
          <text x="${ox + 272}" y="${oy + 149}" text-anchor="middle" class="bp-micro">TBL</text>
        </g>
      </g>

      <!-- KITCHEN & WATERFALL ISLAND -->
      <g class="bp-hotspot" data-hotspot="kitchen" tabindex="0" role="button" aria-label="Kitchen and Calacatta Waterfall Island">
        <rect x="${ox + 418}" y="${oy}" width="162" height="${fh}" fill="rgba(38,34,28,0.34)"/>
        <text x="${ox + 498}" y="${oy + 252}" text-anchor="middle" class="bp-room-title">KITCHEN</text>
        <text x="${ox + 498}" y="${oy + 267}" text-anchor="middle" class="bp-micro">4.10m × 7.00m · 28.8 m²</text>
        <g class="bp-layer-furniture">
          <!-- Tall smoked-oak cabinet wall (north/right) -->
          <rect x="${ox + 426}" y="${oy + 12}" width="144" height="36" fill="rgba(201,153,104,0.16)" stroke="#F6F1E8" stroke-width="1.2"/>
          <rect x="${ox + 536}" y="${oy + 12}" width="34" height="36" fill="rgba(136,197,218,0.22)" stroke="#88C5DA" stroke-width="1"/>
          <text x="${ox + 553}" y="${oy + 33}" text-anchor="middle" class="bp-micro">REF</text>
          <rect x="${ox + 474}" y="${oy + 16}" width="38" height="24" fill="none" stroke="#F6F1E8" stroke-width="1"/>
          <text x="${ox + 493}" y="${oy + 31}" text-anchor="middle" class="bp-micro">IND</text>
          <!-- Waterfall Island -->
          <rect x="${ox + 436}" y="${oy + 114}" width="128" height="52" rx="1" fill="rgba(246,241,232,0.16)" stroke="#F6F1E8" stroke-width="1.8"/>
          <rect x="${ox + 462}" y="${oy + 128}" width="34" height="22" fill="rgba(136,197,218,0.25)" stroke="#88C5DA" stroke-width="1"/>
          <text x="${ox + 479}" y="${oy + 142}" text-anchor="middle" class="bp-micro">SINK</text>
          <!-- 3 Barstools -->
          <circle cx="${ox + 458}" cy="${oy + 180}" r="8" fill="none" stroke="#C99968" stroke-width="1.1"/>
          <circle cx="${ox + 498}" cy="${oy + 180}" r="8" fill="none" stroke="#C99968" stroke-width="1.1"/>
          <circle cx="${ox + 538}" cy="${oy + 180}" r="8" fill="none" stroke="#C99968" stroke-width="1.1"/>
          <!-- Work Triangle dashed line -->
          <path d="M${ox + 553} ${oy + 48} L${ox + 493} ${oy + 40} L${ox + 479} ${oy + 128} Z" fill="none" stroke="#8AD1A4" stroke-width="1" stroke-dasharray="3 3"/>
        </g>
      </g>

      <!-- Exterior Structural Walls + West Floor-to-Ceiling Glazing -->
      <g class="bp-layer-structure">
        <path d="M${ox} ${oy} H${ox + fw} V${oy + fh} M${ox} ${oy + fh} V${oy}" fill="none" stroke="#F6F1E8" stroke-width="6"/>
        <line x1="${ox}" y1="${oy + fh}" x2="${ox + 162}" y2="${oy + fh}" stroke="#F6F1E8" stroke-width="6"/>
        <!-- West Window Curtain Wall -->
        <line x1="${ox + 162}" y1="${oy + fh}" x2="${ox + fw}" y2="${oy + fh}" stroke="#88C5DA" stroke-width="5"/>
        <line x1="${ox + 162}" y1="${oy + fh}" x2="${ox + fw}" y2="${oy + fh}" stroke="rgba(21,19,16,0.9)" stroke-width="1.2" stroke-dasharray="34 2"/>
        <!-- Interior Divider Walls -->
        <line x1="${ox + 162}" y1="${oy}" x2="${ox + 162}" y2="${oy + 190}" stroke="#F6F1E8" stroke-width="3.2"/>
        <line x1="${ox + 418}" y1="${oy}" x2="${ox + 418}" y2="${oy + 64}" stroke="#F6F1E8" stroke-width="3.2" stroke-dasharray="6 3"/>
        <!-- RC Column Squares -->
        <rect x="${ox - 6}" y="${oy - 6}" width="12" height="12" fill="#C99968"/>
        <rect x="${ox + 156}" y="${oy - 6}" width="12" height="12" fill="#C99968"/>
        <rect x="${ox + 412}" y="${oy - 6}" width="12" height="12" fill="#C99968"/>
        <rect x="${ox + fw - 6}" y="${oy - 6}" width="12" height="12" fill="#C99968"/>
        <rect x="${ox - 6}" y="${oy + fh - 6}" width="12" height="12" fill="#C99968"/>
        <rect x="${ox + fw - 6}" y="${oy + fh - 6}" width="12" height="12" fill="#C99968"/>
      </g>

      <!-- MEP Layer: Lights, Outlets, Plumbing, AC -->
      <g class="bp-layer-mep">
        <circle cx="${ox + 220}" cy="${oy + 170}" r="5" fill="none" stroke="#C99968" stroke-width="1.2"/>
        <circle cx="${ox + 300}" cy="${oy + 145}" r="5" fill="none" stroke="#C99968" stroke-width="1.2"/>
        <circle cx="${ox + 350}" cy="${oy + 195}" r="5" fill="none" stroke="#C99968" stroke-width="1.2"/>
        <circle cx="${ox + 462}" cy="${oy + 140}" r="4.5" fill="none" stroke="#C99968" stroke-width="1.2"/>
        <circle cx="${ox + 498}" cy="${oy + 140}" r="4.5" fill="none" stroke="#C99968" stroke-width="1.2"/>
        <circle cx="${ox + 534}" cy="${oy + 140}" r="4.5" fill="none" stroke="#C99968" stroke-width="1.2"/>
        <path d="M${ox + 479} ${oy + 128} V${oy + 88} H${ox + 580}" fill="none" stroke="#88C5DA" stroke-width="1.4" stroke-dasharray="4 2"/>
        <rect x="${ox + 20}" y="${oy + 240}" width="24" height="16" fill="none" stroke="#8AD1A4" stroke-width="1.2"/>
        <text x="${ox + 32}" y="${oy + 251}" text-anchor="middle" class="bp-micro" fill="#8AD1A4">DB</text>
      </g>

      <!-- Airflow & Cross-Breeze -->
      <g class="bp-layer-airflow">
        <path d="M${ox + 300} ${oy + fh + 115} V${oy + fh - 45}" fill="none" stroke="#8AD1A4" stroke-width="2" marker-end="url(#l02-arrow)"/>
        <path d="M${ox + 485} ${oy + fh + 115} V${oy + fh - 35}" fill="none" stroke="#8AD1A4" stroke-width="2" marker-end="url(#l02-arrow)"/>
        <text x="${ox + 300}" y="${oy + fh + 128}" text-anchor="middle" class="bp-micro" fill="#8AD1A4">LAKE BREEZE IN</text>
      </g>

      <!-- Dimensions -->
      <g class="bp-layer-dimensions">
        ${dimH(ox, ox + 162, oy - 64, fmtLen(4.0, useImp), oy - 6)}
        ${dimH(ox + 162, ox + 418, oy - 64, fmtLen(6.4, useImp), oy - 6)}
        ${dimH(ox + 418, ox + fw, oy - 64, fmtLen(4.1, useImp), oy - 6)}
        ${dimH(ox, ox + fw, oy + fh + 148, fmtLen(14.5, useImp), oy + fh + 106)}
        ${dimV(oy, oy + fh, ox - 74, fmtLen(7.0, useImp), ox - 6)}
        ${dimV(oy + fh, oy + fh + 106, ox - 74, fmtLen(2.8, useImp), ox - 20)}
      </g>

      ${northArrow(858, 62)}
      ${scaleBar(750, 578, useImp)}
    </svg>`;
}

/* =====================================================================
 * SHEET A-101.3 — L03 UPPER FLOOR PLAN (CANTILEVER SUITE & STUDIO)
 * ===================================================================== */
function svgL03(useImp) {
  const ox = 150, oy = 115, fw = 580, fh = 290;
  return `
    <svg class="bp-svg" viewBox="0 0 920 590" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Sheet A-101.3 Upper Floor Plan">
      ${defsBlock("l03")}
      <rect x="12" y="12" width="896" height="566" fill="url(#l03-grid-s)" stroke="rgba(201,153,104,0.34)" stroke-width="1.2"/>
      <rect x="18" y="18" width="884" height="554" fill="none" stroke="rgba(246,241,232,0.12)" stroke-width="0.8"/>

      <text x="34" y="42" class="bp-sheet-heading">SHEET A-101.3 · UPPER FLOOR PLAN (LEVEL 03)</text>
      <text x="34" y="57" class="bp-sheet-sub">SCALE 1:75 · EL +3.40m → +6.40m · 3.20m STEEL CANTILEVER · SUITE, BATH, ATRIUM &amp; STUDIO</text>

      ${planGridAxes(ox, oy, fw, fh)}

      <!-- Cantilevered Projection Zone (clickable) -->
      <g class="bp-hotspot" data-hotspot="cantilever" tabindex="0" role="button" aria-label="3.20m Steel Cantilever Framing">
        <rect x="${ox + fw}" y="${oy}" width="84" height="${fh}" fill="url(#l03-cantilever)" stroke="#C99968" stroke-width="1.6" stroke-dasharray="6 3"/>
        <text x="${ox + fw + 42}" y="${oy + fh / 2}" text-anchor="middle" class="bp-micro" fill="#C99968" transform="rotate(-90 ${ox + fw + 42} ${oy + fh / 2})">3.20m STEEL CANTILEVER</text>
      </g>

      <!-- View Balcony Strip -->
      <rect x="${ox + 162}" y="${oy + fh}" width="${fw - 162 + 84}" height="62" fill="rgba(136,197,218,0.12)" stroke="#88C5DA" stroke-width="1.6"/>
      <text x="${ox + 455}" y="${oy + fh + 35}" text-anchor="middle" class="bp-micro" fill="#88C5DA">VIEW BALCONY · 12mm LAMINATED FRAMELESS GLASS GUARD (1.05m H)</text>

      <!-- STUDIO (clickable) -->
      <g class="bp-hotspot" data-hotspot="studio" tabindex="0" role="button" aria-label="Deep-Work Focus Studio">
        <rect x="${ox}" y="${oy}" width="162" height="${fh}" fill="rgba(38,34,28,0.3)"/>
        <text x="${ox + 81}" y="${oy + 215}" text-anchor="middle" class="bp-room-title">STUDIO</text>
        <text x="${ox + 81}" y="${oy + 231}" text-anchor="middle" class="bp-micro">3.90m × 5.45m · 21.3 m²</text>
        <g class="bp-layer-furniture">
          <rect x="${ox + 26}" y="${oy + 42}" width="72" height="34" rx="1" fill="rgba(201,153,104,0.18)" stroke="#F6F1E8" stroke-width="1.3"/>
          <text x="${ox + 62}" y="${oy + 63}" text-anchor="middle" class="bp-micro">OAK DESK</text>
          <circle cx="${ox + 62}" cy="${oy + 94}" r="11" fill="none" stroke="#CFC6B8" stroke-width="1"/>
          <rect x="${ox + 12}" y="${oy + 120}" width="18" height="106" fill="rgba(246,241,232,0.14)" stroke="#CFC6B8" stroke-width="1"/>
        </g>
      </g>

      <!-- ATRIUM VOID (clickable) -->
      <g class="bp-hotspot" data-hotspot="atrium" tabindex="0" role="button" aria-label="Double-Height Atrium Void">
        <rect x="${ox + 162}" y="${oy}" width="194" height="210" fill="rgba(21,19,16,0.62)" stroke="#CFC6B8" stroke-width="1.2" stroke-dasharray="6 4"/>
        <line x1="${ox + 162}" y1="${oy}" x2="${ox + 356}" y2="${oy + 210}" stroke="rgba(207,198,184,0.45)" stroke-width="1"/>
        <line x1="${ox + 356}" y1="${oy}" x2="${ox + 162}" y2="${oy + 210}" stroke="rgba(207,198,184,0.45)" stroke-width="1"/>
        <rect x="${ox + 206}" y="${oy + 88}" width="106" height="34" fill="rgba(21,19,16,0.9)" rx="2"/>
        <text x="${ox + 259}" y="${oy + 103}" text-anchor="middle" class="bp-room-sub">ATRIUM VOID</text>
        <text x="${ox + 259}" y="${oy + 116}" text-anchor="middle" class="bp-micro">OPEN TO BELOW</text>
        <!-- Bridge hallway -->
        <rect x="${ox + 162}" y="${oy + 210}" width="194" height="80" fill="rgba(38,34,28,0.32)"/>
        <text x="${ox + 259}" y="${oy + 254}" text-anchor="middle" class="bp-micro">HALLWAY BRIDGE (1.20m W)</text>
      </g>

      <!-- PRIMARY SUITE (clickable) -->
      <g class="bp-hotspot" data-hotspot="primary_suite" tabindex="0" role="button" aria-label="Primary Suite and View Balcony">
        <rect x="${ox + 356}" y="${oy + 112}" width="224" height="178" fill="rgba(38,34,28,0.24)"/>
        <text x="${ox + 468}" y="${oy + 266}" text-anchor="middle" class="bp-room-title">PRIMARY SUITE</text>
        <text x="${ox + 468}" y="${oy + 281}" text-anchor="middle" class="bp-micro">5.20m × 6.20m · 32.2 m²</text>
        <g class="bp-layer-furniture">
          <!-- King Bed -->
          <rect x="${ox + 422}" y="${oy + 132}" width="92" height="96" rx="3" fill="rgba(246,241,232,0.16)" stroke="#F6F1E8" stroke-width="1.5"/>
          <rect x="${ox + 428}" y="${oy + 138}" width="36" height="20" rx="2" fill="rgba(246,241,232,0.22)"/>
          <rect x="${ox + 472}" y="${oy + 138}" width="36" height="20" rx="2" fill="rgba(246,241,232,0.22)"/>
          <!-- Nightstands -->
          <rect x="${ox + 394}" y="${oy + 134}" width="22" height="22" stroke="#C99968" stroke-width="1" fill="none"/>
          <rect x="${ox + 520}" y="${oy + 134}" width="22" height="22" stroke="#C99968" stroke-width="1" fill="none"/>
          <!-- Bed-end Bench -->
          <rect x="${ox + 432}" y="${oy + 234}" width="72" height="14" stroke="#C99968" stroke-width="1" fill="rgba(201,153,104,0.12)"/>
        </g>
      </g>

      <!-- ENSUITE BATHROOM (clickable) -->
      <g class="bp-hotspot" data-hotspot="ensuite_bath" tabindex="0" role="button" aria-label="Primary Ensuite Bathroom">
        <rect x="${ox + 356}" y="${oy}" width="224" height="112" fill="rgba(136,197,218,0.14)"/>
        <text x="${ox + 468}" y="${oy + 98}" text-anchor="middle" class="bp-room-sub" fill="#88C5DA">ENSUITE BATH · 10.6 m²</text>
        <g class="bp-layer-furniture">
          <!-- Walk-in Shower -->
          <rect x="${ox + 362}" y="${oy + 8}" width="78" height="72" fill="rgba(136,197,218,0.18)" stroke="#88C5DA" stroke-width="1.2"/>
          <line x1="${ox + 362}" y1="${oy + 8}" x2="${ox + 440}" y2="${oy + 80}" stroke="rgba(136,197,218,0.4)" stroke-width="0.9"/>
          <text x="${ox + 401}" y="${oy + 48}" text-anchor="middle" class="bp-micro">SHOWER</text>
          <!-- Vanity -->
          <rect x="${ox + 454}" y="${oy + 8}" width="78" height="30" fill="rgba(246,241,232,0.14)" stroke="#F6F1E8" stroke-width="1"/>
          <text x="${ox + 493}" y="${oy + 26}" text-anchor="middle" class="bp-micro">VANITY</text>
          <!-- WC -->
          <rect x="${ox + 544}" y="${oy + 12}" width="26" height="38" rx="6" fill="rgba(246,241,232,0.14)" stroke="#F6F1E8" stroke-width="1"/>
          <text x="${ox + 557}" y="${oy + 35}" text-anchor="middle" class="bp-micro">WC</text>
        </g>
      </g>

      <!-- Structural Walls & Steel Cantilever Beams -->
      <g class="bp-layer-structure">
        <rect x="${ox}" y="${oy}" width="${fw}" height="${fh}" fill="none" stroke="#F6F1E8" stroke-width="5.5"/>
        <line x1="${ox + 162}" y1="${oy}" x2="${ox + 162}" y2="${oy + fh}" stroke="#F6F1E8" stroke-width="3.2"/>
        <line x1="${ox + 356}" y1="${oy}" x2="${ox + 356}" y2="${oy + fh}" stroke="#F6F1E8" stroke-width="3.2"/>
        <line x1="${ox + 356}" y1="${oy + 112}" x2="${ox + fw}" y2="${oy + 112}" stroke="#F6F1E8" stroke-width="2.4"/>
        <!-- W310x79 Cantilever Steel Beams -->
        <line x1="${ox + 162}" y1="${oy + 8}" x2="${ox + fw + 84}" y2="${oy + 8}" stroke="#C99968" stroke-width="3" stroke-dasharray="10 4"/>
        <line x1="${ox + 162}" y1="${oy + fh - 8}" x2="${ox + fw + 84}" y2="${oy + fh - 8}" stroke="#C99968" stroke-width="3" stroke-dasharray="10 4"/>
        <!-- Sheer linen sliding window -->
        <line x1="${ox + 356}" y1="${oy + fh}" x2="${ox + fw}" y2="${oy + fh}" stroke="#88C5DA" stroke-width="5"/>
      </g>

      <!-- Dimensions -->
      <g class="bp-layer-dimensions">
        ${dimH(ox, ox + fw, oy + fh + 92, fmtLen(14.5, useImp), oy + fh + 62)}
        ${dimH(ox + fw, ox + fw + 84, oy + fh + 92, fmtLen(3.2, useImp), oy + fh + 62)}
        ${dimV(oy, oy + fh, ox - 74, fmtLen(7.0, useImp), ox - 6)}
      </g>

      ${northArrow(858, 62)}
      ${scaleBar(750, 540, useImp)}
    </svg>`;
}

/* =====================================================================
 * SHEET A-101.4 — L04 ROOF & FLUSH SOLAR PLAN
 * ===================================================================== */
function svgL04(useImp) {
  const ox = 135, oy = 110, rw = 650, rh = 340;
  const ribs = [];
  for (let x = ox + 36; x < ox + rw; x += 36) {
    ribs.push(`<line x1="${x}" y1="${oy}" x2="${x}" y2="${oy + rh}" stroke="rgba(246,241,232,0.14)" stroke-width="0.9"/>`);
  }
  const panels = [];
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 7; col++) {
      panels.push(`
        <rect x="${ox + 354 + col * 38}" y="${oy + 44 + row * 68}" width="33" height="60" rx="1" fill="rgba(138,209,164,0.18)" stroke="#8AD1A4" stroke-width="1.2"/>
        <line x1="${ox + 354 + col * 38}" y1="${oy + 74 + row * 68}" x2="${ox + 387 + col * 38}" y2="${oy + 74 + row * 68}" stroke="rgba(138,209,164,0.35)" stroke-width="0.7"/>
      `);
    }
  }

  return `
    <svg class="bp-svg" viewBox="0 0 920 590" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Sheet A-101.4 Roof and Solar Plan">
      ${defsBlock("l04")}
      <rect x="12" y="12" width="896" height="566" fill="url(#l04-grid-s)" stroke="rgba(201,153,104,0.34)" stroke-width="1.2"/>
      <rect x="18" y="18" width="884" height="554" fill="none" stroke="rgba(246,241,232,0.12)" stroke-width="0.8"/>

      <text x="34" y="42" class="bp-sheet-heading">SHEET A-101.4 · ROOF CANOPY &amp; 8.4 kW SOLAR PLAN</text>
      <text x="34" y="57" class="bp-sheet-sub">SCALE 1:100 · EL +6.40m → +7.60m · STANDING-SEAM PVDF ROOF · 1.40m CEDAR OVERHANG · ZERO ROOF PENETRATIONS</text>

      <!-- Main Roof Envelope -->
      <rect x="${ox}" y="${oy}" width="${rw}" height="${rh}" fill="rgba(28,25,21,0.34)" stroke="#F6F1E8" stroke-width="2.4"/>
      ${ribs.join("")}
      <!-- Dashed Footprint Below -->
      <rect x="${ox + 42}" y="${oy + 38}" width="${rw - 84}" height="${rh - 76}" fill="none" stroke="#C99968" stroke-width="1.3" stroke-dasharray="7 5"/>
      <text x="${ox + 56}" y="${oy + rh - 16}" class="bp-micro" fill="#C99968">1.40m DEEP PASSIVE SHADE OVERHANG (CEDAR SOFFIT BELOW)</text>

      <!-- 14-Panel Flush Solar Array (clickable) -->
      <g class="bp-hotspot bp-layer-mep" data-hotspot="solar_roof" tabindex="0" role="button" aria-label="8.4 kW Flush Solar Array">
        <rect x="${ox + 346}" y="${oy + 36}" width="278" height="146" rx="2" fill="none" stroke="#8AD1A4" stroke-width="1.4" stroke-dasharray="4 3"/>
        ${panels.join("")}
        <text x="${ox + 485}" y="${oy + 200}" text-anchor="middle" class="bp-room-sub" fill="#8AD1A4">8.4 kW FLUSH SOLAR ARRAY (14 × 600W)</text>
        <text x="${ox + 485}" y="${oy + 214}" text-anchor="middle" class="bp-micro" fill="#8AD1A4">NON-PENETRATING STANDING-SEAM CLAMPS</text>
      </g>

      <!-- Triple-Pane Skylight (clickable) -->
      <g class="bp-hotspot" data-hotspot="skylight" tabindex="0" role="button" aria-label="Triple-Pane Acoustic Skylight">
        <rect x="${ox + 150}" y="${oy + 70}" width="150" height="106" rx="2" fill="rgba(136,197,218,0.22)" stroke="#F6F1E8" stroke-width="2"/>
        <line x1="${ox + 150}" y1="${oy + 123}" x2="${ox + 300}" y2="${oy + 123}" stroke="#F6F1E8" stroke-width="1.2"/>
        <line x1="${ox + 225}" y1="${oy + 70}" x2="${ox + 225}" y2="${oy + 176}" stroke="#F6F1E8" stroke-width="1.2"/>
        <text x="${ox + 225}" y="${oy + 196}" text-anchor="middle" class="bp-room-sub" fill="#88C5DA">SKYLIGHT · 3.1m × 2.1m</text>
        <text x="${ox + 225}" y="${oy + 210}" text-anchor="middle" class="bp-micro">RAISED 150mm CURB + LOW-E</text>
      </g>

      <!-- Fieldstone Chimney Cap -->
      <rect x="${ox + 165}" y="${oy + 224}" width="66" height="58" fill="url(#l04-stone)" stroke="#C99968" stroke-width="2"/>
      <text x="${ox + 198}" y="${oy + 256}" text-anchor="middle" class="bp-micro" fill="#C99968">FLUE CAP</text>

      <!-- Slope Drainage Arrows -->
      <g class="bp-layer-airflow">
        <line x1="${ox + 100}" y1="${oy + 52}" x2="${ox + 100}" y2="${oy + 290}" stroke="#88C5DA" stroke-width="1.6" marker-end="url(#l04-arrow)"/>
        <text x="${ox + 92}" y="${oy + 175}" text-anchor="end" class="bp-micro" fill="#88C5DA">SLOPE 6°</text>
        <rect x="${ox}" y="${oy + rh - 10}" width="${rw}" height="10" fill="rgba(136,197,218,0.28)"/>
        <text x="${ox + rw - 16}" y="${oy + rh - 16}" text-anchor="end" class="bp-micro" fill="#88C5DA">HIDDEN GUTTER → 5,000L CISTERN</text>
      </g>

      <g class="bp-layer-dimensions">
        ${dimH(ox, ox + rw, oy + rh + 38, fmtLen(17.3, useImp), oy + rh)}
        ${dimV(oy, oy + rh, ox - 42, fmtLen(12.0, useImp), ox)}
      </g>

      ${northArrow(858, 62)}
      ${scaleBar(750, 540, useImp)}
    </svg>`;
}

/* =====================================================================
 * SHEET A-101.5 — CROSS SECTION A-A (CUTAWAY HEIGHTS, STRUCTURE, AIRFLOW)
 * ===================================================================== */
function svgSection(useImp) {
  const groundY = 398;
  return `
    <svg class="bp-svg" viewBox="0 0 920 590" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Sheet A-101.5 Cross Section A-A">
      ${defsBlock("sec")}
      <rect x="12" y="12" width="896" height="566" fill="url(#sec-grid-s)" stroke="rgba(201,153,104,0.34)" stroke-width="1.2"/>
      <rect x="18" y="18" width="884" height="554" fill="none" stroke="rgba(246,241,232,0.12)" stroke-width="0.8"/>

      <text x="34" y="42" class="bp-sheet-heading">SHEET A-101.5 · TRANSVERSE CROSS SECTION A-A</text>
      <text x="34" y="57" class="bp-sheet-sub">SCALE 1:75 · SHOWING FOOTINGS, STEEL CANTILEVER, 5.80m DOUBLE-HEIGHT ATRIUM &amp; STACK VENTILATION</text>

      <!-- Ground / Bedrock Profile -->
      <path d="M26 ${groundY} H165 L260 ${groundY + 54} H710 L820 ${groundY + 95} H894 V555 H26 Z" fill="url(#sec-earth)" stroke="#CFC6B8" stroke-width="1.4"/>

      <!-- Height Datum Lines -->
      <g class="bp-layer-dimensions" opacity="0.72">
        <line x1="40" y1="126" x2="860" y2="126" class="bp-axis"/>
        <text x="46" y="121" class="bp-micro">EL +7.60m · ROOF APEX</text>
        <line x1="40" y1="184" x2="860" y2="184" class="bp-axis"/>
        <text x="46" y="179" class="bp-micro">EL +6.40m · UPPER CEILING</text>
        <line x1="40" y1="286" x2="860" y2="286" class="bp-axis"/>
        <text x="46" y="281" class="bp-micro">EL +3.40m · L03 FLOOR</text>
        <line x1="40" y1="${groundY}" x2="860" y2="${groundY}" class="bp-axis"/>
        <text x="46" y="${groundY - 5}" class="bp-micro">EL ±0.00m · MAIN FLOOR</text>
        <line x1="40" y1="490" x2="860" y2="490" class="bp-axis"/>
        <text x="46" y="485" class="bp-micro">EL -1.20m · FOOTING BASE</text>
      </g>

      <!-- Lower Fieldstone Foundation & Footings (clickable) -->
      <g class="bp-hotspot bp-layer-structure" data-hotspot="footing_grid" tabindex="0" role="button" aria-label="Deep Concrete Footings and Base">
        <rect x="215" y="${groundY}" width="370" height="58" fill="url(#sec-stone)" stroke="#F6F1E8" stroke-width="2"/>
        <rect x="195" y="456" width="58" height="36" fill="url(#sec-hatch)" stroke="#F6F1E8" stroke-width="1.8"/>
        <rect x="380" y="456" width="58" height="36" fill="url(#sec-hatch)" stroke="#F6F1E8" stroke-width="1.8"/>
        <rect x="546" y="456" width="58" height="36" fill="url(#sec-hatch)" stroke="#F6F1E8" stroke-width="1.8"/>
        <text x="400" y="434" text-anchor="middle" class="bp-room-sub">FIELDSTONE RIDGE BASE + RETAINING CORE</text>
      </g>

      <!-- Ground Level Living Room (clickable) -->
      <g class="bp-hotspot" data-hotspot="living" tabindex="0" role="button" aria-label="Double-Height Great Room">
        <rect x="215" y="286" width="370" height="112" fill="rgba(38,34,28,0.24)" stroke="#F6F1E8" stroke-width="2.2"/>
        <!-- Double-height Atrium Glazing Opening -->
        <rect x="440" y="184" width="145" height="214" fill="rgba(136,197,218,0.12)" stroke="#88C5DA" stroke-width="2.4"/>
        <!-- Fireplace Mass -->
        <rect x="355" y="96" width="54" height="302" fill="url(#sec-stone)" stroke="#C99968" stroke-width="1.8"/>
        <rect x="364" y="346" width="36" height="44" fill="rgba(201,153,104,0.22)" stroke="#C99968" stroke-width="1.2"/>
        <text x="382" y="242" text-anchor="middle" class="bp-micro" fill="#C99968" transform="rotate(-90 382 242)">STONE CHIMNEY</text>
        <!-- Sofa Silhouette -->
        <rect x="466" y="370" width="76" height="28" rx="2" fill="rgba(246,241,232,0.18)" stroke="#F6F1E8" stroke-width="1.1"/>
        <!-- Human Scale Figure (1.75m) -->
        <g transform="translate(556 340)">
          <circle cx="0" cy="0" r="6" fill="none" stroke="#C99968" stroke-width="1.2"/>
          <path d="M0 6 V34 M-7 16 H7 M0 34 L-6 58 M0 34 L6 58" stroke="#C99968" stroke-width="1.2"/>
        </g>
        <text x="292" y="352" text-anchor="middle" class="bp-room-sub">L02 LIVING / ENTRY</text>
      </g>

      <!-- Upper Level + Steel Cantilever (clickable) -->
      <g class="bp-hotspot" data-hotspot="cantilever" tabindex="0" role="button" aria-label="Steel Cantilever Frame">
        <rect x="215" y="184" width="490" height="102" fill="rgba(38,34,28,0.3)" stroke="#F6F1E8" stroke-width="2.2"/>
        <!-- Wide Flange Steel I-Beam at L03 Floor -->
        <rect x="215" y="278" width="510" height="14" fill="rgba(201,153,104,0.34)" stroke="#C99968" stroke-width="1.6"/>
        <text x="645" y="310" text-anchor="middle" class="bp-micro" fill="#C99968">W310×79 STEEL CANTILEVER</text>
        <!-- Glass Balcony Railing -->
        <rect x="585" y="246" width="120" height="32" fill="rgba(136,197,218,0.14)" stroke="#88C5DA" stroke-width="1.4"/>
        <text x="488" y="242" text-anchor="middle" class="bp-room-sub">L03 SUITE &amp; ATRIUM</text>
        <!-- Bed Silhouette -->
        <rect x="242" y="256" width="84" height="22" fill="rgba(246,241,232,0.18)" stroke="#F6F1E8" stroke-width="1"/>
        <!-- Human Scale Figure Upper -->
        <g transform="translate(640 220)">
          <circle cx="0" cy="0" r="6" fill="none" stroke="#C99968" stroke-width="1.2"/>
          <path d="M0 6 V34 M-7 16 H7 M0 34 L-6 58 M0 34 L6 58" stroke="#C99968" stroke-width="1.2"/>
        </g>
      </g>

      <!-- Standing-Seam Sloped Roof + Skylight + Solar -->
      <g class="bp-hotspot" data-hotspot="solar_roof" tabindex="0" role="button" aria-label="Roof Canopy and Solar Panels">
        <path d="M168 186 L748 134 L748 148 L168 198 Z" fill="rgba(246,241,232,0.16)" stroke="#F6F1E8" stroke-width="2"/>
        <line x1="255" y1="168" x2="390" y2="156" stroke="#8AD1A4" stroke-width="5"/>
        <text x="320" y="148" text-anchor="middle" class="bp-micro" fill="#8AD1A4">8.4 kW SOLAR (FLUSH)</text>
        <line x1="468" y1="154" x2="564" y2="146" stroke="#88C5DA" stroke-width="6"/>
        <text x="518" y="138" text-anchor="middle" class="bp-micro" fill="#88C5DA">SKYLIGHT</text>
        <text x="720" y="176" text-anchor="end" class="bp-micro" fill="#C99968">1.4m OVERHANG</text>
      </g>

      <!-- Infinity Pool Cutaway -->
      <g class="bp-hotspot" data-hotspot="deck_pool" tabindex="0" role="button" aria-label="Infinity Pool Basin">
        <rect x="650" y="388" width="128" height="44" fill="rgba(136,197,218,0.28)" stroke="#88C5DA" stroke-width="2"/>
        <text x="714" y="414" text-anchor="middle" class="bp-micro" fill="#F6F1E8">INFINITY BASIN</text>
      </g>

      <!-- Natural Stack Ventilation Airflow Arrows -->
      <g class="bp-layer-airflow">
        <path d="M700 356 Q620 350 560 326 Q485 270 508 164" fill="none" stroke="#8AD1A4" stroke-width="2.2" stroke-dasharray="6 4" marker-end="url(#sec-arrow)"/>
        <text x="646" y="340" class="bp-micro" fill="#8AD1A4">COOL AIR IN</text>
        <text x="526" y="198" class="bp-micro" fill="#8AD1A4">HEAT EXHAUST</text>
      </g>

      <g class="bp-layer-dimensions">
        ${dimV(184, 286, 825, fmtLen(3.0, useImp), 705)}
        ${dimV(286, groundY, 825, fmtLen(3.4, useImp), 705)}
        ${dimH(215, 585, 522, fmtLen(11.3, useImp), 456)}
        ${dimH(585, 705, 522, fmtLen(3.2, useImp), 286)}
      </g>

      ${scaleBar(750, 540, useImp)}
    </svg>`;
}

/* =====================================================================
 * SHEET A-101.6 — WEST / LAKEFRONT EXTERIOR ELEVATION (MATCHES 01-exterior.webp!)
 * ===================================================================== */
function svgElevation(useImp) {
  return `
    <svg class="bp-svg" viewBox="0 0 920 590" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Sheet A-101.6 West Lakefront Elevation">
      ${defsBlock("elv")}
      <rect x="12" y="12" width="896" height="566" fill="url(#elv-grid-s)" stroke="rgba(201,153,104,0.34)" stroke-width="1.2"/>
      <rect x="18" y="18" width="884" height="554" fill="none" stroke="rgba(246,241,232,0.12)" stroke-width="0.8"/>

      <text x="34" y="42" class="bp-sheet-heading">SHEET A-101.6 · WEST / LAKEFRONT EXTERIOR ELEVATION</text>
      <text x="34" y="57" class="bp-sheet-sub">SCALE 1:100 · MATCHES EXTERIOR RENDER · CHARRED CEDAR + FIELDSTONE + CANTILEVERED GLASS</text>

      <!-- Pine Tree Silhouettes (Background Reference) -->
      <g opacity="0.28" stroke="#8AD1A4" fill="none" stroke-width="1">
        <path d="M98 440 L98 240 M76 340 L98 270 L120 340 M70 390 L98 300 L126 390"/>
        <path d="M810 420 L810 210 M785 320 L810 245 L835 320 M780 375 L810 285 L840 375"/>
      </g>

      <!-- Rocky Ridge Slope Line -->
      <path d="M24 468 Q195 450 320 400 L690 400 Q790 405 894 452 V540 H24 Z" fill="url(#elv-earth)" stroke="#CFC6B8" stroke-width="1.4"/>

      <!-- Lower Fieldstone Base -->
      <g class="bp-hotspot" data-hotspot="footing_grid" tabindex="0" role="button" aria-label="Lower Fieldstone Foundation Base">
        <rect x="290" y="310" width="380" height="90" fill="url(#elv-stone)" stroke="#F6F1E8" stroke-width="2"/>
        <rect x="335" y="334" width="60" height="44" fill="rgba(136,197,218,0.18)" stroke="#F6F1E8" stroke-width="1.2"/>
        <rect x="440" y="334" width="30" height="44" fill="rgba(136,197,218,0.18)" stroke="#F6F1E8" stroke-width="1.2"/>
        <text x="565" y="360" text-anchor="middle" class="bp-micro" fill="#C99968">HAND-LAID FIELDSTONE</text>
      </g>

      <!-- Dramatic Cantilevered Glass & Black-Steel Living Volume -->
      <g class="bp-hotspot" data-hotspot="living" tabindex="0" role="button" aria-label="Cantilevered Glass Great Room">
        <!-- Floor Slab & Cedar Soffit -->
        <rect x="195" y="294" width="485" height="16" fill="rgba(201,153,104,0.28)" stroke="#F6F1E8" stroke-width="2"/>
        <!-- Curtain Wall Glazing -->
        <rect x="285" y="182" width="218" height="112" fill="rgba(136,197,218,0.2)" stroke="#F6F1E8" stroke-width="2.2"/>
        <line x1="340" y1="182" x2="340" y2="294" stroke="#F6F1E8" stroke-width="1.6"/>
        <line x1="394" y1="182" x2="394" y2="294" stroke="#F6F1E8" stroke-width="1.6"/>
        <line x1="448" y1="182" x2="448" y2="294" stroke="#F6F1E8" stroke-width="1.6"/>
        <line x1="285" y1="238" x2="503" y2="238" stroke="#F6F1E8" stroke-width="1.2"/>
        <!-- Left Frameless Glass Balcony -->
        <rect x="195" y="260" width="90" height="34" fill="rgba(136,197,218,0.1)" stroke="#88C5DA" stroke-width="1.4"/>
        <!-- Charred Cedar Vertical Side Cladding -->
        <rect x="503" y="182" width="177" height="112" fill="rgba(28,25,21,0.46)" stroke="#F6F1E8" stroke-width="2"/>
        ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => `<line x1="${518 + i * 15}" y1="182" x2="${518 + i * 15}" y2="294" stroke="rgba(246,241,232,0.18)" stroke-width="0.8"/>`).join("")}
        <text x="592" y="242" text-anchor="middle" class="bp-micro" fill="#F6F1E8">CHARRED CEDAR</text>
      </g>

      <!-- Upper Shifted Primary Suite Volume -->
      <g class="bp-hotspot" data-hotspot="primary_suite" tabindex="0" role="button" aria-label="Upper Primary Suite Volume">
        <rect x="415" y="114" width="290" height="68" fill="rgba(28,25,21,0.52)" stroke="#F6F1E8" stroke-width="2"/>
        ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17].map((i) => `<line x1="${428 + i * 15}" y1="114" x2="${428 + i * 15}" y2="182" stroke="rgba(246,241,232,0.18)" stroke-width="0.8"/>`).join("")}
        <rect x="442" y="128" width="76" height="54" fill="rgba(136,197,218,0.24)" stroke="#F6F1E8" stroke-width="1.4"/>
        <rect x="572" y="128" width="38" height="44" fill="rgba(136,197,218,0.24)" stroke="#F6F1E8" stroke-width="1.4"/>
        <rect x="636" y="128" width="38" height="44" fill="rgba(136,197,218,0.24)" stroke="#F6F1E8" stroke-width="1.4"/>
      </g>

      <!-- Towering Fieldstone Chimney -->
      <rect x="415" y="88" width="60" height="94" fill="url(#elv-stone)" stroke="#C99968" stroke-width="2"/>

      <!-- Crisp Low-Slope Standing-Seam Roof Overhangs -->
      <rect x="172" y="168" width="352" height="14" fill="rgba(246,241,232,0.18)" stroke="#F6F1E8" stroke-width="2"/>
      <rect x="394" y="102" width="338" height="12" fill="rgba(246,241,232,0.18)" stroke="#F6F1E8" stroke-width="2"/>

      <!-- Height Datum Markers -->
      <g class="bp-layer-dimensions">
        <line x1="740" y1="88" x2="778" y2="88" stroke="#C99968" stroke-width="1"/>
        <text x="784" y="92" class="bp-micro" fill="#C99968">EL +8.10m CHIMNEY</text>
        <line x1="740" y1="102" x2="778" y2="102" stroke="#88C5DA" stroke-width="1"/>
        <text x="784" y="106" class="bp-micro" fill="#88C5DA">EL +7.60m ROOF</text>
        <line x1="740" y1="182" x2="778" y2="182" stroke="#88C5DA" stroke-width="1"/>
        <text x="784" y="186" class="bp-micro" fill="#88C5DA">EL +3.40m L03</text>
        <line x1="740" y1="310" x2="778" y2="310" stroke="#88C5DA" stroke-width="1"/>
        <text x="784" y="314" class="bp-micro" fill="#88C5DA">EL ±0.00m FFL</text>
        <line x1="740" y1="400" x2="778" y2="400" stroke="#CFC6B8" stroke-width="1"/>
        <text x="784" y="404" class="bp-micro">EL -2.40m RIDGE</text>
        ${dimH(195, 290, 488, fmtLen(3.2, useImp), 310)}
        ${dimH(290, 670, 488, fmtLen(14.5, useImp), 400)}
      </g>

      ${scaleBar(750, 540, useImp)}
    </svg>`;
}

export function renderBlueprintSvg(sheetId, { useImperial = false } = {}) {
  switch (sheetId) {
    case "l01":
      return svgL01(useImperial);
    case "l02":
      return svgL02(useImperial);
    case "l03":
      return svgL03(useImperial);
    case "l04":
      return svgL04(useImperial);
    case "section":
      return svgSection(useImperial);
    case "elevation":
      return svgElevation(useImperial);
    default:
      return svgL02(useImperial);
  }
}
