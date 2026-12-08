import { ArrowPath } from "@medusajs/icons";
import { Badge, Button, Container, Heading, Input, Label, Select, Switch, Text, toast } from "@medusajs/ui";
import { useCallback, useEffect, useMemo, useState } from "react";

import { apiFetch } from "../hero-banners/validators";

export const config = {
  label: "AI images",
  nested: "marketing",
  rank: 20,
};

type Provider = { id: string; label: string; env_key: string; configured: boolean };
type Settings = { enabled: boolean; provider: string; model: string | null; resolution: string; daily_budget_usd: number };
type AiModel = { id: string; provider: string; model_id: string; name: string; est_usd_per_image: number | null; synced_at: string };
type SettingsResponse = { settings: Settings; providers: Provider[]; resolutions: string[]; spent_today_usd: number };

// One provider + one model for every AI feature (plant + pot fusion, Nabat Studio).
// API keys are server env vars; this page never sees them.
function AiImagesPage() {
  const [data, setData] = useState<SettingsResponse | null>(null);
  const [draft, setDraft] = useState<Settings | null>(null);
  const [models, setModels] = useState<AiModel[]>([]);
  const [busy, setBusy] = useState<"" | "save" | "sync">("");
  const [error, setError] = useState<string | null>(null);

  const loadModels = useCallback(async (provider: string) => {
    const r = await apiFetch<{ models: AiModel[] }>(`/admin/ai/models?provider=${encodeURIComponent(provider)}`);
    setModels(r.models || []);
  }, []);

  const load = useCallback(async () => {
    setError(null);
    try {
      const r = await apiFetch<SettingsResponse>("/admin/ai/settings");
      setData(r);
      setDraft(r.settings);
      await loadModels(r.settings.provider);
    } catch (e: any) {
      setError(e?.message || "Could not load AI settings");
    }
  }, [loadModels]);

  useEffect(() => { load(); }, [load]);

  const provider = useMemo(() => data?.providers.find((p) => p.id === draft?.provider), [data, draft?.provider]);
  const selected = models.find((m) => m.model_id === draft?.model);
  const lastSync = models.reduce<string | null>((a, m) => (!a || m.synced_at > a ? m.synced_at : a), null);

  const save = async (patch: Partial<Settings>) => {
    if (!draft) return;
    setBusy("save");
    try {
      const r = await apiFetch<{ settings: Settings }>("/admin/ai/settings", { method: "POST", body: JSON.stringify({ ...draft, ...patch }) });
      setDraft(r.settings);
      setData((d) => (d ? { ...d, settings: r.settings } : d));
      toast.success("AI settings saved");
    } catch (e: any) {
      toast.error(e?.message || "Could not save");
    } finally {
      setBusy("");
    }
  };

  const sync = async () => {
    if (!draft) return;
    setBusy("sync");
    try {
      const r = await apiFetch<{ count: number }>("/admin/ai/models/sync", { method: "POST", body: JSON.stringify({ provider: draft.provider }) });
      await loadModels(draft.provider);
      toast.success(`${r.count} image models synced`);
    } catch (e: any) {
      toast.error(e?.message || "Sync failed");
    } finally {
      setBusy("");
    }
  };

  if (error) return <Container><Text className="text-ui-fg-error">{error}</Text><Button variant="secondary" onClick={load}>Retry</Button></Container>;
  if (!data || !draft) return <Container><Text>Loading…</Text></Container>;

  return (
    <div className="flex flex-col gap-y-3">
      <Container className="flex items-start justify-between gap-4">
        <div>
          <Heading>AI images</Heading>
          <Text size="small" className="text-ui-fg-subtle">
            One provider and one model are used for every AI image: plant + pot previews and Nabat Studio.
          </Text>
        </div>
        <div className="flex items-center gap-2">
          <Label htmlFor="ai-enabled">{draft.enabled ? "Enabled" : "Disabled"}</Label>
          <Switch
            id="ai-enabled"
            checked={draft.enabled}
            disabled={busy !== "" || (!draft.enabled && (!provider?.configured || !draft.model))}
            onCheckedChange={(v) => save({ enabled: v })}
          />
        </div>
      </Container>

      <Container className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label>Provider</Label>
          <Select value={draft.provider} onValueChange={async (v) => { setDraft({ ...draft, provider: v, model: null }); await loadModels(v); }}>
            <Select.Trigger><Select.Value /></Select.Trigger>
            <Select.Content>
              {data.providers.map((p) => <Select.Item key={p.id} value={p.id}>{p.label}</Select.Item>)}
            </Select.Content>
          </Select>
          {provider && (
            <Text size="xsmall" className="text-ui-fg-subtle">
              API key ({provider.env_key}):{" "}
              <Badge size="2xsmall" color={provider.configured ? "green" : "orange"}>{provider.configured ? "set on the server" : "not set"}</Badge>
            </Text>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <Label>Model</Label>
            <Button size="small" variant="transparent" onClick={sync} isLoading={busy === "sync"}>
              <ArrowPath /> Sync models
            </Button>
          </div>
          <Select value={draft.model || ""} onValueChange={(v) => setDraft({ ...draft, model: v })} disabled={!models.length}>
            <Select.Trigger><Select.Value placeholder={models.length ? "Pick a model" : "Sync models first"} /></Select.Trigger>
            <Select.Content>
              {models.map((m) => (
                <Select.Item key={m.id} value={m.model_id}>
                  {m.name}{m.est_usd_per_image ? ` · ~$${m.est_usd_per_image.toFixed(3)}/image` : ""}
                </Select.Item>
              ))}
            </Select.Content>
          </Select>
          <Text size="xsmall" className="text-ui-fg-subtle">
            {models.length} image models{lastSync ? ` · last sync ${new Date(lastSync).toLocaleString()}` : ""}
            {selected?.est_usd_per_image ? ` · selected: ~$${selected.est_usd_per_image.toFixed(3)} per 1K image (estimate)` : ""}
          </Text>
        </div>

        <div className="flex flex-col gap-2">
          <Label>Resolution</Label>
          <Select value={draft.resolution} onValueChange={(v) => setDraft({ ...draft, resolution: v })}>
            <Select.Trigger><Select.Value /></Select.Trigger>
            <Select.Content>
              {data.resolutions.map((r) => <Select.Item key={r} value={r}>{r}</Select.Item>)}
            </Select.Content>
          </Select>
        </div>

        <div className="flex flex-col gap-2">
          <Label>Daily budget (USD)</Label>
          <Input type="number" min={0} step={0.5} value={draft.daily_budget_usd}
            onChange={(e) => setDraft({ ...draft, daily_budget_usd: Number(e.target.value) })} />
          <Text size="xsmall" className="text-ui-fg-subtle">Spent today: ${data.spent_today_usd.toFixed(2)}. Generation stops for the day at this amount.</Text>
        </div>

        <div className="md:col-span-2 flex justify-end">
          <Button onClick={() => save({})} isLoading={busy === "save"}>Save</Button>
        </div>
      </Container>
    </div>
  );
}

export default AiImagesPage;
