import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { setLanguage, SUPPORTED_LANGUAGES, type Language } from '@/i18n';
import { colors, fonts, radius, size } from '@/theme/tokens';

// Código visible y nombre en su propio idioma (no se traducen).
const LABELS: Record<Language, { code: string; name: string }> = {
  es: { code: 'ES', name: 'Español' },
  en: { code: 'EN', name: 'English' },
};

const SEGMENT_HEIGHT = 30;
// El segmento mide 30px; hitSlop lo lleva al mínimo táctil de 48px.
const HIT_SLOP = (size.touchMin - SEGMENT_HEIGHT) / 2;

/** Selector ES / EN, siempre visible en Inicio. Cambia toda la interfaz al instante. */
export function LanguageToggle({ style }: { style?: StyleProp<ViewStyle> }) {
  const { t, i18n } = useTranslation();

  return (
    <View style={[styles.container, style]} accessibilityRole="radiogroup" accessibilityLabel={t('common.a11y.languageToggle')}>
      {SUPPORTED_LANGUAGES.map((lang) => {
        const selected = i18n.language === lang;
        return (
          <Pressable
            key={lang}
            onPress={() => setLanguage(lang)}
            accessibilityRole="radio"
            accessibilityLabel={LABELS[lang].name}
            accessibilityState={{ checked: selected }}
            hitSlop={{ top: HIT_SLOP, bottom: HIT_SLOP }}
            style={[styles.segment, selected && styles.segmentSelected]}>
            <Text style={[styles.label, selected && styles.labelSelected]}>{LABELS[lang].code}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    padding: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.surface2,
  },
  segment: {
    minWidth: 40,
    height: SEGMENT_HEIGHT,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
  },
  segmentSelected: { backgroundColor: colors.navy900 },
  label: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 16, color: colors.inkMuted },
  labelSelected: { color: colors.onBrand },
});
