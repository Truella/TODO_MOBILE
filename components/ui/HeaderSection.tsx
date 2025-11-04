import {
	View,
	Text,
	TextInput,
	TouchableOpacity,
	Image,
	StyleSheet,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

interface HeaderSectionProps {
	title: string;
	setTitle: (text: string) => void;
	handleAdd: () => void;
	isDark: boolean;
	toggleTheme: () => void;
	theme: {
		background: string;
		card: string;
		text: string;
		placeholder: string;
	};
}

export default function HeaderSection({
	title,
	setTitle,
	handleAdd,
	isDark,
	toggleTheme,
	theme,
}: HeaderSectionProps) {
	return (
		<View style={{ backgroundColor: theme.background }}>
			{/* Base gradient layer - 100% opacity */}
			<LinearGradient
				colors={["#AC2DEB", "#5596FF"]}
				start={{ x: 0, y: 0 }}
				end={{ x: 1, y: 0 }}
				style={styles.gradientBase}
			/>

			{/* Background image on top - 25% opacity */}
			<Image
				source={
					isDark
						? require("@/assets/images/Bg_Dark.png")
						: require("@/assets/images/Bg_Light.png")
				}
				style={styles.bgImage}
				resizeMode="cover"
			/>

			{/* Header Content */}
			<View style={styles.header}>
				<View style={styles.headerContent}>
					<Text style={styles.headerTitle}>TODO</Text>
					<TouchableOpacity onPress={toggleTheme}>
						<Ionicons
							name={isDark ? "sunny-outline" : "moon-outline"}
							size={26}
							color="#fff"
						/>
					</TouchableOpacity>
				</View>

				{/* Input Card */}
				<View style={[styles.inputBox, { backgroundColor: theme.card }]}>
					<TextInput
						style={[styles.input, { color: theme.text }]}
						placeholder="Create a new todo..."
						placeholderTextColor={theme.placeholder}
						value={title}
						onChangeText={setTitle}
						onSubmitEditing={handleAdd}
						returnKeyType="done"
					/>
				</View>
			</View>
		</View>
	);
}

const styles = StyleSheet.create({
	gradientBase: {
		position: "absolute",
		top: 0,
		left: 0,
		right: 0,
		height: 200,
		width: "100%",
	},
	bgImage: {
		position: "absolute",
		top: 0,
		left: 0,
		right: 0,
		height: 200,
		width: "100%",
		opacity: 0.7,
	},
	header: {
		height: 200,
		justifyContent: "center",
		paddingHorizontal: 24,
	},
	headerContent: {
		marginTop: 40,
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
	},
	headerTitle: {
		color: "#fff",
		fontSize: 32,
		fontWeight: "bold",
		letterSpacing: 6,
	},
	inputBox: {
		marginVertical: 16,
		paddingHorizontal: 16,
		paddingVertical: 6,
		borderRadius: 8,
		elevation: 4,
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 2 },
		shadowOpacity: 0.1,
		shadowRadius: 4,
	},
	input: {
		fontSize: 16,
	},
});
