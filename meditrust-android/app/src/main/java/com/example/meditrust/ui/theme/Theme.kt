package com.example.meditrust.ui.theme

import android.os.Build
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val MediTrustColorScheme = lightColorScheme(
    primary = MedicalTeal,
    secondary = PrimaryBlue,
    tertiary = DarkNavy,
    background = BackgroundLight,
    surface = SurfaceWhite,
    onPrimary = Color.White,
    onSecondary = Color.White,
    onTertiary = Color.White,
    onBackground = SlateDark,
    onSurface = SlateDark,
    onSurfaceVariant = SlateMedium,
    outline = Color(0xFFCBD5E1),
    outlineVariant = Color(0xFFE2E8F0)
)

private val DarkColorScheme = darkColorScheme(
    primary = MedicalTeal,
    secondary = PrimaryBlue,
    tertiary = DarkNavy,
    background = BackgroundLight,
    surface = SurfaceWhite,
    onPrimary = Color.White,
    onSecondary = Color.White,
    onTertiary = Color.White,
    onBackground = SlateDark,
    onSurface = SlateDark,
    onSurfaceVariant = SlateMedium,
    outline = Color(0xFFCBD5E1),
    outlineVariant = Color(0xFFE2E8F0)
)

@Composable
fun mediTrustTextFieldColors() = OutlinedTextFieldDefaults.colors(
    focusedTextColor = SlateDark,
    unfocusedTextColor = SlateDark,
    disabledTextColor = SlateMedium,
    errorTextColor = Color(0xFFDC2626),
    focusedContainerColor = Color.White,
    unfocusedContainerColor = Color.White,
    disabledContainerColor = Color(0xFFF1F5F9),
    errorContainerColor = Color.White,
    cursorColor = MedicalTeal,
    errorCursorColor = Color(0xFFDC2626),
    selectionColors = androidx.compose.foundation.text.selection.TextSelectionColors(
        handleColor = MedicalTeal,
        backgroundColor = MedicalTealLight
    ),
    focusedBorderColor = MedicalTeal,
    unfocusedBorderColor = Color(0xFFCBD5E1),
    disabledBorderColor = Color(0xFFE2E8F0),
    errorBorderColor = Color(0xFFEF4444),
    focusedLabelColor = MedicalTeal,
    unfocusedLabelColor = SlateMedium,
    disabledLabelColor = SlateMedium.copy(alpha = 0.6f),
    errorLabelColor = Color(0xFFDC2626),
    focusedPlaceholderColor = SlateMedium.copy(alpha = 0.7f),
    unfocusedPlaceholderColor = SlateMedium.copy(alpha = 0.7f),
    disabledPlaceholderColor = SlateMedium.copy(alpha = 0.4f),
    errorPlaceholderColor = Color(0xFFFCA5A5),
    focusedLeadingIconColor = MedicalTeal,
    unfocusedLeadingIconColor = SlateMedium,
    disabledLeadingIconColor = SlateMedium.copy(alpha = 0.5f),
    errorLeadingIconColor = Color(0xFFDC2626),
    focusedTrailingIconColor = MedicalTeal,
    unfocusedTrailingIconColor = SlateMedium,
    disabledTrailingIconColor = SlateMedium.copy(alpha = 0.5f),
    errorTrailingIconColor = Color(0xFFDC2626)
)

@Composable
fun MeditrustTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    dynamicColor: Boolean = false,
    content: @Composable () -> Unit
) {
    val colorScheme = if (darkTheme) DarkColorScheme else MediTrustColorScheme

    MaterialTheme(
        colorScheme = colorScheme,
        typography = Typography,
        content = content
    )
}