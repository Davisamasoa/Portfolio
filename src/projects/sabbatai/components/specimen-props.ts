import type { Shape } from "./specimens";

// Data attributes of a specimen marker (see `Specimen.tsx`). While this element
// is in the middle of the screen, the specimen takes `shape` and fills the element with id
// `frame`. Without a frame, or with opacity 0, it fades out where it is.
export function specimenProps(shape: Shape, frame?: string, opacity = 1) {
	const props: Record<string, string> = { "data-specimen": shape, "data-opacity": String(opacity) };
	if (frame) props["data-frame"] = frame;
	return props;
}
