"use client";

import { useMemo, useState } from "react";
import { Layers3, RefreshCw } from "lucide-react";
import { Badge } from "@/Components/ui/badge";
import { Button } from "@/Components/ui/button";
import { Checkbox } from "@/Components/ui/checkbox";
import { Switch } from "@/Components/ui/switch";
import {
  ApexTenantMetricTile,
  ApexTenantTabShell,
} from "@/Components/apex/tenant/ApexTenantTabShell";
import { APEX_SUBSCRIPTION_MODULES } from "@/constants/subscriptionModules";
import type { TenantDetail } from "@/lib/apex/actions";
import { CafeOrderModeBadge } from "@/Components/apex/CafeOrderModeBadge";
import { cafeModuleSelected } from "@/lib/cafeOrderMode";
import { cn } from "@/lib/utils";

function formatEtb(n: number) {
  return `${n.toLocaleString("en-US")} ETB`;
}

type Props = {
  tenant: TenantDetail;
  busy: boolean;
  onSaveModules: (modules: string[], recalcFees: boolean) => void;
  onSyncStaff: () => void;
  onSetWaiterOrderingEnabled: (enabled: boolean) => void;
  onSetHrSoloManagerEnabled: (enabled: boolean) => void;
  onSetHrBiometricsEnabled: (enabled: boolean) => void;
};

export function ApexTenantModulesEditor({
  tenant,
  busy,
  onSaveModules,
  onSyncStaff,
  onSetWaiterOrderingEnabled,
  onSetHrSoloManagerEnabled,
  onSetHrBiometricsEnabled,
}: Props) {
  const initial = useMemo(
    () => new Set((tenant.modules as string[]) ?? []),
    [tenant.modules, tenant.tinNumber],
  );
  const [selected, setSelected] = useState<Set<string>>(initial);
  const [recalcOnSave, setRecalcOnSave] = useState(!tenant.feesManuallySet);
  const cafeSelected =
    selected.has("Cafe and Restaurant") || cafeModuleSelected(tenant.modules);
  const hrSelected = selected.has("HR Module");
  const isCafeBusiness =
    String(tenant.businessType || "").trim() === "Cafe and Restaurant";

  const toggle = (mod: string, checked: boolean) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (checked) next.add(mod);
      else next.delete(mod);
      return next;
    });
  };

  return (
    <ApexTenantTabShell
      title="Modules"
      description="Toggle product modules for this property. Catalog fees follow the selected mix."
      icon={Layers3}
      tone="teal"
      actions={
        <Badge variant="outline">
          {selected.size} selected
        </Badge>
      }
    >
      <div className="space-y-6">
        <div className="grid gap-3 sm:grid-cols-2">
          <ApexTenantMetricTile
            label="Catalog setup"
            value={formatEtb(tenant.suggestedSetupFeeETB)}
            sub="For current module mix"
          />
          <ApexTenantMetricTile
            label="Catalog quarterly"
            value={formatEtb(tenant.suggestedQuarterlyFeeETB)}
            sub={
              tenant.feesManuallySet
                ? "Custom fees locked until recalc"
                : "Auto-sync on save"
            }
          />
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
          {APEX_SUBSCRIPTION_MODULES.map((mod) => {
            const checked = selected.has(mod);
            return (
              <label
                key={mod}
                htmlFor={`mod-${mod}`}
                className={cn(
                  "flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-3 transition-colors",
                  checked
                    ? "border-[oklch(0.62_0.1_195/0.35)] bg-[oklch(0.45_0.05_195/0.12)]"
                    : "border-white/8 bg-white/3 hover:border-white/14 hover:bg-white/5",
                )}
              >
                <Checkbox
                  id={`mod-${mod}`}
                  checked={checked}
                  onCheckedChange={(v) => toggle(mod, Boolean(v))}
                />
                <span className="text-sm font-medium">{mod}</span>
              </label>
            );
          })}
        </div>

        {cafeModuleSelected(tenant.modules) ? (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-white/8 bg-white/3 px-3.5 py-3">
            <p className="text-sm text-muted-foreground">Current cafe order mode</p>
            <CafeOrderModeBadge mode={tenant.cafeOrderMode} />
          </div>
        ) : null}

        {cafeSelected ? (
          <label
            htmlFor="waiter-ordering-enabled"
            className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-white/8 bg-white/3 px-4 py-3"
          >
            <div>
              <p className="text-sm font-medium">Waiter ordering</p>
              <p className="text-xs text-muted-foreground">
                Permit HostPilot Waiter portal login and ordering for this property
              </p>
            </div>
            <Switch
              id="waiter-ordering-enabled"
              checked={Boolean(tenant.waiterOrderingEnabled)}
              disabled={busy || !cafeModuleSelected(tenant.modules)}
              onCheckedChange={(v) => onSetWaiterOrderingEnabled(Boolean(v))}
            />
          </label>
        ) : null}

        {hrSelected ? (
          <>
            {isCafeBusiness ? (
              <label
                htmlFor="hr-solo-manager-enabled"
                className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-white/8 bg-white/3 px-4 py-3"
              >
                <div>
                  <p className="text-sm font-medium">Solo HR Manager (café)</p>
                  <p className="text-xs text-muted-foreground">
                    When on, café HR ops use the HR Manager role instead of Admin
                    hosting
                  </p>
                </div>
                <Switch
                  id="hr-solo-manager-enabled"
                  checked={Boolean(tenant.hrSoloManagerEnabled)}
                  disabled={busy || !hrSelected}
                  onCheckedChange={(v) =>
                    onSetHrSoloManagerEnabled(Boolean(v))
                  }
                />
              </label>
            ) : null}
            <label
              htmlFor="hr-biometrics-enabled"
              className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-white/8 bg-white/3 px-4 py-3"
            >
              <div>
                <p className="text-sm font-medium">HR biometrics</p>
                <p className="text-xs text-muted-foreground">
                  Enable biometric device sync for attendance; off keeps manual
                  clock only
                </p>
              </div>
              <Switch
                id="hr-biometrics-enabled"
                checked={Boolean(tenant.hrBiometricsEnabled)}
                disabled={busy || !hrSelected}
                onCheckedChange={(v) => onSetHrBiometricsEnabled(Boolean(v))}
              />
            </label>
          </>
        ) : null}

        {tenant.feesManuallySet ? (
          <label
            htmlFor="recalc-fees"
            className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-white/8 bg-white/3 px-4 py-3"
          >
            <div>
              <p className="text-sm font-medium">Recalculate fees on save</p>
              <p className="text-xs text-muted-foreground">
                Update setup & quarterly from catalog when modules change
              </p>
            </div>
            <Switch
              id="recalc-fees"
              checked={recalcOnSave}
              onCheckedChange={setRecalcOnSave}
            />
          </label>
        ) : (
          <Badge variant="outline">Fees auto-sync with catalog on save</Badge>
        )}

        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="apex"
            className="cursor-pointer"
            disabled={busy}
            onClick={() => onSaveModules([...selected], recalcOnSave)}
          >
            Save modules
            {recalcOnSave ? " & recalc fees" : ""}
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="apex-row-action cursor-pointer gap-1.5"
            disabled={busy}
            onClick={onSyncStaff}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Sync staff modules from owner
          </Button>
        </div>
      </div>
    </ApexTenantTabShell>
  );
}
