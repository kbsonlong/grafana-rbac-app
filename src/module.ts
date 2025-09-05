import { AppPlugin } from '@grafana/data';
import { AppRootProps } from '@grafana/data';
import { RootComponent } from './components/RootComponent';
import { AppConfig } from './types/config';

export const plugin = new AppPlugin<AppConfig>().setRootPage(RootComponent);

export { plugin as default };

// Export types for external use
export * from './types/role';
export * from './types/user';
export * from './types/permission';
export * from './types/config';