import { Material, type TypedArray } from "three";
import { createMolder } from "./gelVolume";
import {
  coder,
  forms,
  operator,
  organizer,
  question,
  star,
  writer,
  type Role,
} from "./roles";

export type PreparedMold = {
  name: Role["name"];
  depth: number;
  position: TypedArray;
  normal: TypedArray;
  index: TypedArray;
};

// Prepare the split and scroll story first. Transferring the arrays detaches
// them here, so each role must be generated exactly once.
const molder = createMolder(new Material());
const order = new Set([writer, organizer, coder, operator, question, ...forms]);
order.delete(star);
order.forEach((role) => {
  const { geometry, depth } = molder.mold(role);
  const position = geometry.getAttribute("position").array;
  const normal = geometry.getAttribute("normal").array;
  const index = geometry.getIndex()?.array;
  if (!index) throw new Error("Expected indexed jelly geometry");
  self.postMessage(
    { name: role.name, depth, position, normal, index } satisfies PreparedMold,
    { transfer: [position.buffer, normal.buffer, index.buffer] },
  );
});
self.postMessage("done");
