import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { DEFAULT_EVENT_SETTINGS } from '@/config/eventConfig';
import { subscribeEventSettings } from '@/services/settingsService';
import type { EventSettings } from '@/types';

interface EventSettingsContextValue {
  settings: EventSettings;
  loading: boolean;
  error: string | null;
}

const EventSettingsContext = createContext<EventSettingsContextValue>({
  settings: DEFAULT_EVENT_SETTINGS,
  loading: false,
  error: null,
});

export function EventSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<EventSettings>(DEFAULT_EVENT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeEventSettings(
      (nextSettings) => {
        setSettings(nextSettings);
        setLoading(false);
        setError(null);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      }
    );
    return unsubscribe;
  }, []);

  return (
    <EventSettingsContext.Provider value={{ settings, loading, error }}>
      {children}
    </EventSettingsContext.Provider>
  );
}

export function useEventSettings(): EventSettingsContextValue {
  return useContext(EventSettingsContext);
}

