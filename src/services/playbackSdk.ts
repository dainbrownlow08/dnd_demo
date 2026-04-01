export function initializePlayer(
  getToken: () => Promise<string>
): Promise<{ player: Spotify.Player; deviceId: string }> {
  return new Promise((resolve, reject) => {
    const init = () => {
      const player = new window.Spotify.Player({
        name: 'Soundboard',
        getOAuthToken: (cb) => {
          getToken().then(cb);
        },
        volume: 0.8,
      });

      player.addListener('ready', ({ device_id }) => {
        resolve({ player, deviceId: device_id });
      });

      player.addListener('initialization_error', ({ message }) => reject(new Error(message)));
      player.addListener('authentication_error', ({ message }) => reject(new Error(message)));
      player.addListener('account_error', ({ message }) => reject(new Error(message)));

      player.connect();
    };

    if (window.Spotify) {
      init();
    } else {
      window.onSpotifyWebPlaybackSDKReady = init;
    }
  });
}
