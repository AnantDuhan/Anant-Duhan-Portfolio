// Positions measured from the 3D model, as fractions of the full picture.

export type Box = [left: number, top: number, right: number, bottom: number]
export type Room = 'study' | 'clock' | 'sorting' | 'kitchen' | 'maison' | 'lobby'
/** Everything with its own lights: the six rooms, the roof terrace and the street in front. */
export type Zone = Room | 'roof' | 'street'

export const ROOMS: Record<Room, Box> = {
  study: [0.18169, 0.23932, 0.49155, 0.42148],
  clock: [0.50845, 0.23932, 0.81831, 0.42148],
  sorting: [0.18169, 0.44158, 0.49155, 0.62374],
  kitchen: [0.50845, 0.44158, 0.81831, 0.62374],
  maison: [0.18169, 0.64384, 0.49155, 0.826],
  lobby: [0.50845, 0.64384, 0.81831, 0.826],
}
export const ROOM_NAMES = Object.keys(ROOMS) as Room[]
export const ZONES: Zone[] = [...ROOM_NAMES, 'roof', 'street']

export const FULL_PICTURE: Box = [0, 0, 1, 1]
export const WHOLE_HOUSE: Box = [0.025, 0, 0.975, 1]
export const ROOF_TERRACE: Box = [0.13, -0.0227, 0.87, 0.2393]
/** Everything above this line belongs to the roof. */
export const ROOF_LINE = 0.2192
/** The part of the house that the sharper close-up pictures cover. */
export const CLOSE_UP: Box = [0.176, 0.232, 0.824, 0.832]
