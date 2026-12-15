import { API_PAM_CLI_DEVICE_PREVIEW } from '@config/route';
import { PamCliController } from '@server/controllers/PamCliController';
import { NextApiServer } from '@server/NextApiServer';
import type { NextRequest } from 'next/server';

/**
 * GET /api/pam/cli/device/preview?user_code= — 授权页核对这次 CLI 登录。
 */
export function GET(req: NextRequest) {
  return new NextApiServer(API_PAM_CLI_DEVICE_PREVIEW, req).runWithJson(
    async ({ parameters: { IOC } }) => {
      return IOC(PamCliController).previewDevice(req);
    }
  );
}
