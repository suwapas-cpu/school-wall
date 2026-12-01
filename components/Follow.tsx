import { config } from "@/lib/config";
export function FollowButton() {
  if (!config.lineOaUrl)
    return <span className="btn sec" aria-disabled="true">แจ้งเตือนทาง LINE เร็ว ๆ นี้</span>;
  return <a className="btn line" href={config.lineOaUrl} target="_blank" rel="noopener noreferrer">รับแจ้งเตือนทาง LINE</a>;
}
