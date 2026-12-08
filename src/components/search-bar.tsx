import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, TextInput, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, fonts, radius, shadows, size, spacing } from '@/theme/tokens';

import { Icon } from './icon/icon';

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit?: () => void;
  onFocus?: () => void;
  autoFocus?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Campo de destino que flota sobre el mapa. Con texto, muestra un botón para borrar. */
export function SearchBar({ value, onChangeText, onSubmit, onFocus, autoFocus, style }: Props) {
  const { t } = useTranslation();

  return (
    <View style={[styles.container, style]}>
      <Icon name="search" color={colors.navy900} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit}
        onFocus={onFocus}
        autoFocus={autoFocus}
        placeholder={t('home.searchPlaceholder')}
        placeholderTextColor={colors.inkMuted}
        accessibilityLabel={t('home.searchPlaceholder')}
        returnKeyType="search"
        autoCorrect={false}
        style={styles.input}
      />
      {value.length > 0 && (
        <Pressable
          onPress={() => onChangeText('')}
          accessibilityRole="button"
          accessibilityLabel={t('common.a11y.clear')}
          hitSlop={spacing.s3}
          style={styles.clear}>
          <Icon name="close" size="sm" color={colors.navy500} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s3,
    minHeight: size.buttonLg,
    paddingHorizontal: spacing.s4,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    ...shadows.float,
  },
  input: {
    flex: 1,
    minWidth: 0,
    paddingVertical: spacing.s3,
    fontFamily: fonts.semibold,
    fontSize: 17,
    color: colors.ink,
  },
  clear: {
    width: size.touchMin / 2,
    height: size.touchMin / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
