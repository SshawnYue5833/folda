import { getCurrentLocale, t } from '../../i18n/index';
import { Locale } from '../../models/index';
import { openStorage } from '../../services/navigation';

interface PrivacySection {
  key: string;
  title: string;
  body: string;
  icon: string;
}

Page({
  data: {
    locale: 'zh-CN' as Locale,
    title: '',
    intro: '',
    badge: '',
    sections: [] as PrivacySection[],
    mediaNotice: '',
    unavailable: '',
    openStorageLabel: '',
    close: '',
  },

  onLoad() {
    this.setupUi(getCurrentLocale());
  },

  onShow() {
    const locale = getCurrentLocale();
    if (locale !== this.data.locale) this.setupUi(locale);
  },

  setupUi(locale: Locale) {
    const sections: PrivacySection[] = [
      {
        key: 'local',
        title: t('privacy.localTitle'),
        body: t('privacy.localBody'),
        icon: 'storage-sage',
      },
      {
        key: 'upload',
        title: t('privacy.noUploadTitle'),
        body: t('privacy.noUploadBody'),
        icon: 'cloud-off-sage',
      },
      {
        key: 'ai',
        title: t('privacy.aiTitle'),
        body: t('privacy.aiBody'),
        icon: 'sparkles-sage',
      },
      {
        key: 'permissions',
        title: t('privacy.permissionsTitle'),
        body: t('privacy.permissionsBody'),
        icon: 'lock-sage',
      },
      {
        key: 'risk',
        title: t('privacy.riskTitle'),
        body: t('privacy.riskBody'),
        icon: 'warning-warm',
      },
      {
        key: 'delete',
        title: t('privacy.deleteTitle'),
        body: t('privacy.deleteBody'),
        icon: 'trash-sage',
      },
      {
        key: 'export',
        title: t('privacy.exportTitle'),
        body: t('privacy.exportBody'),
        icon: 'export-sage',
      },
      {
        key: 'contact',
        title: t('privacy.contactTitle'),
        body: t('privacy.contactBody'),
        icon: 'heart-sage',
      },
    ];
    this.setData({
      locale,
      title: t('privacy.title'),
      intro: t('privacy.intro'),
      badge: t('privacy.localBadge'),
      sections,
      mediaNotice: t('privacy.mediaNotice'),
      unavailable: t('privacy.unavailable'),
      openStorageLabel: t('privacy.openStorage'),
      close: t('common.close'),
    });
  },

  onOpenStorage() {
    openStorage();
  },
});
