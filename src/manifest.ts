import { defineManifest } from '@crxjs/vite-plugin'
import pkg from '../package.json'

export default defineManifest(async (env) => ({
  manifest_version: 3,
  name: 'ReClip',
  // package.json is the single source of the version
  version: pkg.version,
  version_name: pkg.version,
  description: '動画を保存して後で見るためのChrome拡張機能',
  icons: {
    '16': 'img/logo-16.png',
    '32': 'img/logo-32.png',
    '48': 'img/logo-48.png',
    '128': 'img/logo-128.png',
  },
  action: {
    default_popup: 'src/popup/index.html',
    default_icon: {
      '16': 'img/logo-16.png',
      '32': 'img/logo-32.png',
      '48': 'img/logo-48.png',
      '128': 'img/logo-128.png',
    },
  },
  background: {
    service_worker: 'src/background/index.ts',
    type: 'module',
  },
  permissions: [
    'storage',
    'contextMenus',
    'notifications',
  ],
  commands: {
    'save-current-video': {
      suggested_key: { default: 'Alt+Shift+S' },
      description: 'Save the current YouTube video to ReClip',
    },
  },
  host_permissions: [
    'https://www.youtube.com/*'
  ],
}))
