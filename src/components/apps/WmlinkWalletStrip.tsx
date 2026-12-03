import { useTranslation } from "react-i18next";
import { Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { settingsApi } from "@/lib/api";
import {
  WMLINK_SITES,
  defaultWmlinkRegion,
  type WmlinkRegion,
} from "@/config/wmlink";

/**
 * 首页顶部的钱包条。余额目前是占位：网关的余额接口还没确认（假 Key 下
 * `/api/v1/dashboard/billing/subscription`、`/api/user/self` 与不存在的路径返回同一个
 * 401，无法判断哪个是真的），所以这里不显示任何编造的数字，只给「未接入」和充值入口。
 * 接上真实接口后再把数字填进 `balance` 这一格。
 */
export function WmlinkWalletStrip() {
  const { t, i18n } = useTranslation();
  const region: WmlinkRegion = defaultWmlinkRegion(i18n.language);
  const site = WMLINK_SITES[region];

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-panel border border-border bg-surface px-4 py-3">
      <span className="inline-flex items-center gap-1.5 text-caption text-fg-2">
        <Wallet className="h-3.5 w-3.5" strokeWidth={1.5} />
        {t("wmlink.balanceLabel")}
      </span>
      {/* 占位：余额接口未接，宁可不显示数字 */}
      <span className="text-title tabular-nums text-fg-1">
        {t("wmlink.balancePlaceholder")}
      </span>
      <span className="ms-auto inline-flex items-center gap-2">
        <span className="text-caption text-fg-3">
          {t("wmlink.regionLabel")}
        </span>
        <span className="text-caption font-medium text-fg-1">{site.label}</span>
        <Button
          variant="neutral"
          size="compact"
          onClick={() => void settingsApi.openExternal(site.homepage)}
        >
          {t("wmlink.recharge")}
        </Button>
      </span>
    </div>
  );
}
