import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Loader2, Plug } from "lucide-react";
import type { AppId } from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  useWmlinkConnect,
  type WmlinkAppStatus,
} from "@/hooks/useWmlinkConnect";

/**
 * 应用页每行的「连接 wmlink」按钮。第一次点会问一次 API Key（同一台机器上后续客户端
 * 预填已存的那把），之后点就是「重新接入」：按名字找到原来那张卡原地重写并切过去。
 *
 * 状态由页面的 `useWmlinkStatus()` 一次批量读好传进来，这里不再订阅查询。
 */
export function WmlinkConnectButton({
  app,
  status,
}: {
  app: AppId;
  status?: WmlinkAppStatus;
}) {
  const { t } = useTranslation();
  const { connect, connectingApp, site, isConnectable } = useWmlinkConnect(app);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [apiKey, setApiKey] = useState("");

  if (!isConnectable) return null;

  const busy = connectingApp === app;
  const isConnected = Boolean(status?.connected);
  const knownApiKey = status?.apiKey;

  const submit = async () => {
    const key = apiKey.trim();
    if (!key) return;
    const ok = await connect(app, key);
    if (ok) {
      setDialogOpen(false);
      setApiKey("");
    }
  };

  return (
    <>
      <Button
        variant={isConnected ? "neutral" : "solid"}
        size="compact"
        disabled={busy}
        aria-busy={busy}
        onClick={() => {
          // 已经连过且手上有 Key：不再打断，直接用原来那把重写
          if (isConnected && knownApiKey) {
            void connect(app, knownApiKey);
            return;
          }
          setApiKey(knownApiKey ?? "");
          setDialogOpen(true);
        }}
      >
        {busy ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Plug className="h-3.5 w-3.5" />
        )}
        {isConnected ? t("wmlink.reconnect") : t("wmlink.connect")}
      </Button>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t("wmlink.keyTitle")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-caption text-fg-2">
              {t("wmlink.keyHint", { site: site.homepage })}
            </p>
            <input
              type="password"
              autoFocus
              value={apiKey}
              onChange={(event) => setApiKey(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") void submit();
              }}
              placeholder="sk-..."
              aria-label={t("wmlink.keyTitle")}
              className="w-full rounded-control border border-border bg-surface px-3 py-2 font-mono text-body text-fg-1 outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
          <DialogFooter>
            <Button variant="neutral" onClick={() => setDialogOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button
              disabled={!apiKey.trim() || busy}
              onClick={() => void submit()}
            >
              {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {t("wmlink.connect")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
