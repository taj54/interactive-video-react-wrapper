import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import { InteractiveVideo } from '@interactive-video-labs/react';

const PLAYER_CONFIG_URL =
  'https://interactive-video-labs.github.io/data/ivlabs-player-config.json';

type PlayerConfig = React.ComponentProps<typeof InteractiveVideo>;

const App = () => {
  const [config, setConfig] = useState<PlayerConfig | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetch(PLAYER_CONFIG_URL, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(
            `Unable to load player configuration (${response.status})`
          );
        }

        return (await response.json()) as PlayerConfig;
      })
      .then(setConfig)
      .catch((fetchError: unknown) => {
        if (
          fetchError instanceof DOMException &&
          fetchError.name === 'AbortError'
        ) {
          return;
        }

        setError(
          fetchError instanceof Error
            ? fetchError.message
            : 'Unable to load player configuration'
        );
      });

    return () => controller.abort();
  }, []);

  if (error) {
    return <p role="alert">{error}</p>;
  }

  if (!config) {
    return <p>Loading player configuration...</p>;
  }

  return (
    <div>
      <h1>Interactive Video React Wrapper Example</h1>
      <div style={{ width: '80%', margin: '0 auto' }}>
        <InteractiveVideo
          {...config}
          onAnalyticsEvent={(event, payload) => {
            console.log('Analytics Event:', event, payload);
          }}
        />
      </div>
    </div>
  );
};

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
