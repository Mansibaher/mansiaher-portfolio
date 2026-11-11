// How far the visitor has scrolled from the landing view into the 3D world:
// 0 = landing (distant cinematic camera), 1 = the interactive overview.
// Written by the scroll trigger, read every frame by the single CameraRig.
export const entrance = { progress: 0 };

/** Key set once by the boot sequence; returning visitors skip it. */
export const BOOT_SEEN_KEY = "localhost-boot-seen";
