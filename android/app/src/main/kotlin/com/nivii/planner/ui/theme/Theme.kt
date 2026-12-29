package com.nivii.planner.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color

@Immutable
data class NiviiColors(
  val isDark: Boolean,
  val canvas: Color,
  val surface: Color,
  val elevatedPill: Color,
  val border: Color,
  val cardBorder: Color,
  val textPrimary: Color,
  val textSecondary: Color,
  val textFaint: Color,
  val primary: Color,
  val todayBlue: Color,
  val estimateBg: Color,
  val estimateText: Color,
  val checkboxBorder: Color,
  val completeGreen: Color,
  val navActiveCircle: Color,
)

private val LightNiviiColors = NiviiColors(
  isDark = false,
  canvas = LightCanvas,
  surface = LightSurface,
  elevatedPill = Color(0xFFFFFFFF),
  border = LightBorder,
  cardBorder = LightCardBorder,
  textPrimary = LightTextPrimary,
  textSecondary = LightTextSecondary,
  textFaint = LightTextFaint,
  primary = NiviiPurpleLight,
  todayBlue = NiviiBlueTodayLight,
  estimateBg = LightEstimateBg,
  estimateText = LightEstimateText,
  checkboxBorder = LightCheckboxBorder,
  completeGreen = CompleteGreenLight,
  navActiveCircle = Color(0xFFF3F3F5),
)

private val DarkNiviiColors = NiviiColors(
  isDark = true,
  canvas = DarkCanvas,
  surface = DarkSurface,
  elevatedPill = Color(0xFF1F1F23),
  border = DarkBorder,
  cardBorder = DarkCardBorder,
  textPrimary = DarkTextPrimary,
  textSecondary = DarkTextSecondary,
  textFaint = DarkTextFaint,
  primary = NiviiPurpleDark,
  todayBlue = NiviiBlueTodayDark,
  estimateBg = DarkEstimateBg,
  estimateText = DarkEstimateText,
  checkboxBorder = DarkCheckboxBorder,
  completeGreen = CompleteGreenDark,
  navActiveCircle = Color(0xFF2D2D33),
)

val LocalNiviiColors = staticCompositionLocalOf { LightNiviiColors }

private val LightColorScheme = lightColorScheme(
  primary = NiviiPurpleLight,
  background = LightCanvas,
  surface = LightSurface,
  onPrimary = Color.White,
  onBackground = LightTextPrimary,
  onSurface = LightTextPrimary,
  outline = LightBorder,
)

private val DarkColorScheme = darkColorScheme(
  primary = NiviiPurpleDark,
  background = DarkCanvas,
  surface = DarkSurface,
  onPrimary = Color.White,
  onBackground = DarkTextPrimary,
  onSurface = DarkTextPrimary,
  outline = DarkBorder,
)

@Composable
fun NiviiTheme(
  themePreference: String = "light",
  content: @Composable () -> Unit,
) {
  val isDark = when (themePreference) {
    "dark" -> true
    "light" -> false
    else -> isSystemInDarkTheme()
  }
  val niviiColors = if (isDark) DarkNiviiColors else LightNiviiColors

  CompositionLocalProvider(LocalNiviiColors provides niviiColors) {
    MaterialTheme(
      colorScheme = if (isDark) DarkColorScheme else LightColorScheme,
      typography = Typography,
      content = content,
    )
  }
}
