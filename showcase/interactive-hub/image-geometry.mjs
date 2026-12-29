export function calculateImageGeometry(sourceWidth, sourceHeight, requestedWidth, rotation = 0, cropSquare = false) {
  if (!Number.isFinite(sourceWidth) || !Number.isFinite(sourceHeight) || sourceWidth <= 0 || sourceHeight <= 0) {
    throw new RangeError("Source image dimensions must be positive.");
  }
  const canvasWidth = Math.max(32, Math.min(4096, Math.round(Number(requestedWidth) || 1024)));
  const normalizedRotation = ((Math.round(Number(rotation) / 90) * 90) % 360 + 360) % 360;
  if (cropSquare) {
    return {
      canvasWidth,
      canvasHeight: canvasWidth,
      drawWidth: canvasWidth,
      drawHeight: canvasWidth,
      cropSide: Math.min(sourceWidth, sourceHeight)
    };
  }
  const swapsAxes = normalizedRotation === 90 || normalizedRotation === 270;
  const canvasHeight = Math.max(32, Math.round(
    canvasWidth * (swapsAxes ? sourceWidth / sourceHeight : sourceHeight / sourceWidth)
  ));
  return {
    canvasWidth,
    canvasHeight,
    drawWidth: swapsAxes ? canvasHeight : canvasWidth,
    drawHeight: swapsAxes ? canvasWidth : canvasHeight,
    cropSide: null
  };
}
