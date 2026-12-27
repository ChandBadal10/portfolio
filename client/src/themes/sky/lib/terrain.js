/** Height of a terrace's top edge at u (0 left, 1 right). Each terrace bends a little differently. */
export const edge = (i, u) => Math.sin(u * 5.2 + i * 2.1) * 20 + Math.sin(u * 11 + i * 1.3) * 8
