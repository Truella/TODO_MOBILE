// app/_layout.tsx
import React, { useEffect } from "react";
import { Stack } from "expo-router";
import {
	ThemeProvider as NavThemeProvider,
	DarkTheme,
	DefaultTheme,
} from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import {
	ThemeProvider as CustomThemeProvider,
	useTheme,
} from "@/context/ThemeContext";
import { ConvexProvider, ConvexReactClient } from "convex/react";

import * as SplashScreen from "expo-splash-screen";
import { useFonts } from "expo-font";

SplashScreen.preventAutoHideAsync(); // keep splash until fonts load

const convexUrl = process.env.EXPO_PUBLIC_CONVEX_URL ?? null;
const convex = convexUrl
	? new ConvexReactClient(convexUrl, { unsavedChangesWarning: false })
	: null;

function ThemeProviderWrapper() {
	const { isDark } = useTheme();
	return (
		<NavThemeProvider value={isDark ? DarkTheme : DefaultTheme}>
			{convex ? (
				<ConvexProvider client={convex}>
					<Stack screenOptions={{ headerShown: false }} />
				</ConvexProvider>
			) : (
				<Stack screenOptions={{ headerShown: false }} />
			)}
		</NavThemeProvider>
	);
}

export default function RootLayout() {
	const [fontsLoaded, fontError] = useFonts({
		"Josefin Sans": require("../assets/fonts/JosefinSans-Regular.ttf"),
	});

	useEffect(() => {
		if (fontsLoaded || fontError) {
			SplashScreen.hideAsync();
		}
	}, [fontsLoaded, fontError]);

	if (!fontsLoaded && !fontError) return null;

	return (
		<CustomThemeProvider>
			<SafeAreaProvider>
				<StatusBar style="auto" />
				<ThemeProviderWrapper />
			</SafeAreaProvider>
		</CustomThemeProvider>
	);
}
