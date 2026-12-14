export function createEngineCacheKey(
	fen: string,
	moves: readonly string[],
): string {
	return `${fen}:${moves.join(",")}`;
}
