export const websiteTabs = [
  { name: 'Dashboard', subTabs: [] },
  { name: 'Structure', subTabs: ['Branch', 'Page', 'Layout', 'Route'] },
  { name: 'Administration', subTabs: ['User', 'Role', 'Permission'] },
  {
    name: 'Content',
    subTabs: [
      { name: 'Relation', children: [] },
      { name: 'Content', children: ['Item', 'Category'] },
      { name: 'Media', children: ['Photo', 'Video', 'Icon'] }
    ]
  },
  { name: 'Preference', subTabs: ['Region', 'Language', 'Theme', 'Color'] },
  { name: 'Settings', subTabs: ['Brand', 'Navigation', 'Notification'] },
  { name: 'Activity Logs', subTabs: [] }
];
