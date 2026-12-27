import { browserApp } from '@desktop/wrappers';
import { BROWSER_APP_ID } from '../../lib/appIds';

export default browserApp({
  id: BROWSER_APP_ID,
  title: 'web browser',
  taskbarTooltip: 'Navegador web',
});
