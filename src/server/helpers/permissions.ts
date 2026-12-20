import type { TContext } from '../types';

// on top of Share Screen, so admins can allow screen sharing in the browser
// but keep streaming apps, which skip its encoding limits, to some roles
const STREAM_PERMISSION = 'stream';

const registerPermissions = (ctx: TContext) => {
  ctx.permissions.register([
    {
      key: STREAM_PERMISSION,
      name: 'Stream from streaming software',
      description:
        'Stream from OBS or any other WHIP app. Also needs the Share Screen permission.',
      defaultAccess: 'everyone'
    }
  ]);
};

export { registerPermissions, STREAM_PERMISSION };
