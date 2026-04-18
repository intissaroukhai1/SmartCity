import { INavData } from '@coreui/angular';

export const navItems: INavData[] = [
  {
    name: 'Administration',
    title: true
  },
  {
    name: 'Dashboard',
    url: '/admin/dashboard',
    iconComponent: { name: 'cil-speedometer' }
  },
  {
  name: 'Profil',
  url: '/admin/profile',
  iconComponent: { name: 'cil-user' }
},
  {
    name: 'utilisateurs',
    url: '/admin/users',
    iconComponent: { name: 'cil-user' }
  },
  {
    name: 'catégories',
    url: '/admin/categories',
    iconComponent: { name: 'cil-list' }
  },
  {
    name: 'Statistiques',
    url: '/admin/stats',
    iconComponent: { name: 'cil-chart-pie' }
  },
  {
    name: 'Supervision',
    url: '/admin/supervision',
    iconComponent: { name: 'cil-map' }
  }
];