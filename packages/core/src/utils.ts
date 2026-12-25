import type { BoothBlock, Direction } from './schema';

export interface RenderedBooth {
  id: string;
  number: number;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  front: Direction; // The side visitors stand on
  angle?: number;   // Degrees clockwise around its own middle. x, y and front are as before turning
}

export function generateBoothsInBlock(block: BoothBlock): RenderedBooth[] {
  const booths: RenderedBooth[] = [];
  const { size, layoutConfig, skips = [], gaps = [], codes, angle } = block;
  const { columns, startNumber, endNumber, numberingDirection, startCorner } = layoutConfig;

  const totalBooths = endNumber - startNumber + 1;
  if (totalBooths <= 0) return booths;
  if (columns <= 0) return booths;

  const isHorizontalPrimary = block.axis ? block.axis === 'horizontal' : size.width >= size.height;

  // physical rows is calculated based on capacity and column count
  const rows = Math.ceil(totalBooths / columns);

  const aisles = gaps.reduce((sum, gap) => sum + gap.width, 0);

  let boothWidth = 0;
  let boothHeight = 0;

  if (isHorizontalPrimary) {
    boothWidth = (size.width - aisles) / rows;
    boothHeight = size.height / columns;
  } else {
    boothWidth = size.width / columns;
    boothHeight = (size.height - aisles) / rows;
  }

  const startsOnTop = startCorner === 'top_left' || startCorner === 'top_right';
  const startsOnLeft = startCorner === 'top_left' || startCorner === 'bottom_left';
  const primaryForward = isHorizontalPrimary ? startsOnLeft : startsOnTop;
  const secondaryForward = isHorizontalPrimary ? startsOnTop : startsOnLeft;

  const turn = ((angle ?? 0) * Math.PI) / 180;

  // Iterate over logical booth index (0 to totalBooths-1)
  for (let i = 0; i < totalBooths; i++) {
    const currentNumber = startNumber + i;

    // skip rendering if this logic number is meant to be a gap
    if (skips.includes(currentNumber)) {
      continue;
    }

    // Abstract primary/secondary axes first, then map to x/y grid.
    const secondaryIndex = Math.floor(i / rows);
    const offsetInPrimary = i % rows;
    const reverseInThisColumn = numberingDirection === 'serpentine' && secondaryIndex % 2 === 1;
    const primaryIndex = reverseInThisColumn ? rows - 1 - offsetInPrimary : offsetInPrimary;

    const mappedPrimary = primaryForward ? primaryIndex : rows - 1 - primaryIndex;
    const mappedSecondary = secondaryForward ? secondaryIndex : columns - 1 - secondaryIndex;

    const gridX = isHorizontalPrimary ? mappedPrimary : mappedSecondary;
    const gridY = isHorizontalPrimary ? mappedSecondary : mappedPrimary;

    const passed = gaps.reduce((sum, gap) => sum + (mappedPrimary >= gap.after ? gap.width : 0), 0);
    const x = gridX * boothWidth + (isHorizontalPrimary ? passed : 0);
    const y = gridY * boothHeight + (isHorizontalPrimary ? 0 : passed);
    // From the middle of the block to the middle of the booth.
    const dx = x + (boothWidth - size.width) / 2;
    const dy = y + (boothHeight - size.height) / 2;

    const onNearSide = mappedSecondary < columns / 2;
    const outwards: Direction = isHorizontalPrimary
      ? onNearSide ? 'UP' : 'DOWN'
      : onNearSide ? 'LEFT' : 'RIGHT';

    booths.push({
      id: `${block.id}-${currentNumber}`,
      number: currentNumber,
      label: codes?.[i] ?? `${block.prefix}${currentNumber < 10 ? '0' + currentNumber : currentNumber}`,
      x: angle ? block.position.x + (size.width - boothWidth) / 2 + dx * Math.cos(turn) - dy * Math.sin(turn) : block.position.x + x,
      y: angle ? block.position.y + (size.height - boothHeight) / 2 + dx * Math.sin(turn) + dy * Math.cos(turn) : block.position.y + y,
      width: boothWidth,
      height: boothHeight,
      front: (columns === 1 && block.front) || outwards,
      ...(angle ? { angle } : {}),
    });
  }

  return booths;
}
