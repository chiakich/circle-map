export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export interface Point {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface Venue {
  id: string;
  name: string;
  size: Size; // Total canvas size bounding box
  outlinePoints?: Point[]; // Optional custom polygon points for the building shape
  walls?: Point[][];       // Inner walls, stands and other things nobody walks through, as closed shapes
  doors?: Door[];          // Openings in the outer wall
  obstacles: Obstacle[];
}

export interface Door {
  id: string;
  from: Point;
  to: Point;
}

export interface Obstacle {
  id: string;
  position: Point;
  size: Size;
  color?: string; // Default to a dark color or pattern
}

export interface Facility {
  id: string;
  type: 'ENTRANCE' | 'EXIT' | 'RESTROOM' | 'STAIRS' | 'ELEVATOR' | 'HQ' | 'TICKET' | 'STAGE' | 'OTHER';
  position: Point;
  size: Size;
  label: string;
  direction?: Direction; // Arrow direction for entrances/exits/stairs
  closed?: boolean;      // Stairs and lifts nobody may use during the event
}

export type NumberingDirection = 'serpentine' | 'same_direction';

export type StartCorner = 'top_left' | 'top_right' | 'bottom_left' | 'bottom_right';

export interface LayoutConfig {
  columns: number; // Single row is 1, double row back-to-back is 2
  startNumber: number;
  endNumber: number;
  numberingDirection: NumberingDirection;
  startCorner: StartCorner;
}

export interface Gap {
  after: number; // How many booths come before it, from the top or left
  width: number;
}

export interface BoothBlock {
  id: string;
  type: 'standard_row';
  prefix: string;       // e.g., "A"
  position: Point;      // Block starting top-left bound position
  size: Size;           // Total physical bounding box size
  layoutConfig: LayoutConfig;
  skips?: number[];     // Actual logical numbering to skip
  codes?: string[];     // Labels to use instead of prefix and number, from startNumber on, e.g. "特12-A"
  axis?: 'horizontal' | 'vertical'; // Where a row runs. Needed only when it is not the longer side
  front?: Direction;    // Where visitors stand, for a single row. Double rows always face outwards
  gaps?: Gap[];         // Aisles cutting across the rows. Included in size
  angle?: number;       // Degrees clockwise around the middle. Position and size are as before turning
}

export interface SpecialZone {
  id: string;
  label: string;
  points: Point[];      // Supports polygon boundaries
  backgroundColor: string;
  textColor: string;
  textAlign: 'CENTER' | 'LEFT' | 'RIGHT';
  verticalAlign: 'MIDDLE' | 'TOP' | 'BOTTOM';
  labelBox?: { position: Point; size: Size }; // Where the label goes when the middle belongs to a neighbour, as in an L shape
}

export interface MapData {
  floor?: { id: string; label: string }; // For venues with several floors, one MapData each
  venue: Venue;
  facilities: Facility[];
  boothBlocks: BoothBlock[];
  specialZones: SpecialZone[];
}
