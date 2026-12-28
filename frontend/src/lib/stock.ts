/** Simple order-up-to check using the user's inventory position, never a live stock estimate. */
export function checkStock(positionInput: string, reorderPoint: unknown, targetStock: unknown) {
  if (
    positionInput.trim() === '' ||
    !Number.isFinite(Number(positionInput)) ||
    typeof reorderPoint !== 'number' ||
    typeof targetStock !== 'number' ||
    !Number.isFinite(reorderPoint) ||
    !Number.isFinite(targetStock) ||
    reorderPoint < 0 ||
    targetStock < reorderPoint
  )
    return null
  const position = Number(positionInput)
  const needsOrder = position <= reorderPoint
  return { needsOrder, quantity: needsOrder ? Math.max(0, Math.ceil(targetStock - position)) : 0 }
}
