package com.example.ui.theme

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp

private val AtmosphericColorScheme = darkColorScheme(
    primary = SkyAzure,
    onPrimary = DeepNavy,
    primaryContainer = Color(0xFF163A59),
    onPrimaryContainer = SoftIceWhite,
    secondary = SunGold,
    onSecondary = DeepNavy,
    secondaryContainer = Color(0xFF453214),
    onSecondaryContainer = Color(0xFFFDE68A),
    tertiary = MintTeal,
    onTertiary = DeepNavy,
    background = DeepNavy,
    onBackground = SoftIceWhite,
    surface = MidnightSlate,
    onSurface = SoftIceWhite,
    surfaceVariant = CardGlassDark,
    onSurfaceVariant = MutedSlateText,
    outline = CardGlassBorder,
    error = Color(0xFFF87171),
    onError = DeepNavy
)

val GoodWeatherShapes = Shapes(
    small = RoundedCornerShape(12.dp),
    medium = RoundedCornerShape(20.dp),
    large = RoundedCornerShape(28.dp),
    extraLarge = RoundedCornerShape(32.dp)
)

@Composable
fun GoodWeatherTheme(
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = AtmosphericColorScheme,
        typography = GoodWeatherTypography,
        shapes = GoodWeatherShapes,
        content = content
    )
}
