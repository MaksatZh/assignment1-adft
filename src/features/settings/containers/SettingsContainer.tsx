import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { useApi } from '@/app/ApiContext';
import { Card, useTheme } from '@/shared/ui';
import { selectSettings, setFailureRate, setLatency } from '../model/settingsSlice';
import { SettingsForm } from '../ui/SettingsForm';

export function SettingsContainer() {
  const dispatch = useAppDispatch();
  const { latencyMs, failureRate } = useAppSelector(selectSettings);
  const { theme, setTheme } = useTheme();
  const { mock } = useApi();

  return (
    <Card title="Настройки">
      <SettingsForm
        theme={theme}
        latencyMs={latencyMs}
        failureRate={failureRate}
        mockEnabled={!!mock}
        onThemeChange={setTheme}
        onLatencyChange={(ms) => dispatch(setLatency(ms))}
        onFailureRateChange={(r) => dispatch(setFailureRate(r))}
        onResetData={() => {
          mock?.reset();
          window.location.reload();
        }}
      />
    </Card>
  );
}
