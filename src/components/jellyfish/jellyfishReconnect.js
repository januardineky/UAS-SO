export function reconnectingIdsFrom(snapshot) {
  return new Set(
    (snapshot?.players || [])
      .filter((player) => player.connected === false)
      .map((player) => player.userId),
  );
}

export function reconnectingStyle(isReconnecting) {
  return { opacity: isReconnecting ? 0.45 : 1 };
}
