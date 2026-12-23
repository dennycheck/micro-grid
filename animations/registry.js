import gauge from "./gauge.js";
import pulse from "./pulse.js";
import cross from "./cross.js";

export const FAMILIES = [gauge, pulse, cross];

export function familyById(id) {
  return FAMILIES.find((family) => family.id === id) || FAMILIES[0];
}
