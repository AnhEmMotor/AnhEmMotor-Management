import { MenuThemeEnum, MenuTypeEnum, SystemThemeEnum } from '@/common/enums/appEnum';
import type { SystemConfig } from '@/types/config';
import { configImages } from './assets/images';
import fastEnterConfig from './modules/fastEnter';
import { headerBarConfig } from './modules/headerBar';

const appConfig: SystemConfig = {
  systemInfo: {
    name: 'Anh Em Motor',
  },

  systemThemeStyles: {
    [SystemThemeEnum.LIGHT]: { className: '' },
    [SystemThemeEnum.DARK]: { className: SystemThemeEnum.DARK },
  },

  settingThemeList: [
    {
      name: 'Light',
      theme: SystemThemeEnum.LIGHT,
      color: ['#fff', '#fff'],
      leftLineColor: '#EDEEF0',
      rightLineColor: '#EDEEF0',
      img: configImages.themeStyles.light,
    },
    {
      name: 'Dark',
      theme: SystemThemeEnum.DARK,
      color: ['#22252A'],
      leftLineColor: '#3F4257',
      rightLineColor: '#3F4257',
      img: configImages.themeStyles.dark,
    },
    {
      name: 'System',
      theme: SystemThemeEnum.AUTO,
      color: ['#fff', '#22252A'],
      leftLineColor: '#EDEEF0',
      rightLineColor: '#3F4257',
      img: configImages.themeStyles.system,
    },
  ],

  menuLayoutList: [
    {
      name: 'Left',
      value: MenuTypeEnum.LEFT,
      img: configImages.menuLayouts.vertical,
    },
    {
      name: 'Top',
      value: MenuTypeEnum.TOP,
      img: configImages.menuLayouts.horizontal,
    },
    {
      name: 'Mixed',
      value: MenuTypeEnum.TOP_LEFT,
      img: configImages.menuLayouts.mixed,
    },
    {
      name: 'Dual Column',
      value: MenuTypeEnum.DUAL_MENU,
      img: configImages.menuLayouts.dualColumn,
    },
  ],

  themeList: [
    {
      theme: MenuThemeEnum.DESIGN,
      background: '#FFFFFF',
      systemNameColor: 'var(--art-gray-800)',
      iconColor: '#6B6B6B',
      textColor: '#29343D',
      img: configImages.menuStyles.design,
    },
    {
      theme: MenuThemeEnum.DARK,
      background: '#14283F',
      systemNameColor: '#FFFFFF',
      iconColor: '#CBD5E1',
      textColor: '#F5F7FA',
      img: configImages.menuStyles.dark,
    },
    {
      theme: MenuThemeEnum.LIGHT,
      background: '#ffffff',
      systemNameColor: 'var(--art-gray-800)',
      iconColor: '#6B6B6B',
      textColor: '#29343D',
      img: configImages.menuStyles.light,
    },
  ],

  darkMenuStyles: [
    {
      theme: MenuThemeEnum.DARK,
      background: '#161618',
      systemNameColor: '#DDDDDD',
      iconColor: '#CBD5E1',
      textColor: 'rgba(255, 255, 255, 0.7)',
    },
  ],

  systemMainColor: ['#C2410C', '#14283F', '#24496B', '#EA580C'] as const,

  fastEnter: fastEnterConfig,

  headerBar: headerBarConfig,
};

export default Object.freeze(appConfig);
