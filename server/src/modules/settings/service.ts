import { SettingsModel } from './model.js';

export const getSettings = async () => {
  let settings = await SettingsModel.findOne({ key: 'default' });
  if (!settings) {
    settings = await SettingsModel.create({ key: 'default' });
  }
  return settings;
};

export const updateSettings = async (data: Record<string, unknown>) => {
  const settings = await getSettings();

  for (const [key, value] of Object.entries(data)) {
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      const current = (settings.get(key) as Record<string, unknown>) ?? {};
      const merged = typeof (current as { toObject?: () => unknown }).toObject === 'function'
        ? { ...(current as { toObject: () => Record<string, unknown> }).toObject(), ...(value as Record<string, unknown>) }
        : { ...current, ...(value as Record<string, unknown>) };
      settings.set(key, merged);
    } else if (value !== undefined) {
      settings.set(key, value);
    }
  }

  await settings.save();
  return settings;
};
