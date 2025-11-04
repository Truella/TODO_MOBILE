import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

interface FilterTasksProps {
	activeFilter: "all" | "active" | "completed";
	setActiveFilter: (filter: "all" | "active" | "completed") => void;
	theme: {
		card: string;
		text: string;
		textLight: string;
		accent: string;
	};
}

export default function FilterTasks({
	activeFilter,
	setActiveFilter,
	theme,
}: FilterTasksProps) {
	return (
		<View style={[styles.container, { backgroundColor: theme.card }]}>
			<TouchableOpacity
				onPress={() => setActiveFilter("all")}
				activeOpacity={0.7}
			>
				<Text
					style={[
						styles.filterText,
						activeFilter === "all"
							? { color: theme.accent }
							: { color: theme.text },
					]}
				>
					All
				</Text>
			</TouchableOpacity>

			<TouchableOpacity
				onPress={() => setActiveFilter("active")}
				activeOpacity={0.7}
			>
				<Text
					style={[
						styles.filterText,
						activeFilter === "active"
							? { color: theme.accent }
							: { color: theme.textLight },
					]}
				>
					Active
				</Text>
			</TouchableOpacity>

			<TouchableOpacity
				onPress={() => setActiveFilter("completed")}
				activeOpacity={0.7}
			>
				<Text
					style={[
						styles.filterText,
						activeFilter === "completed"
							? { color: theme.accent }
							: { color: theme.textLight },
					]}
				>
					Completed
				</Text>
			</TouchableOpacity>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flexDirection: "row",
		justifyContent: "center",
		alignItems: "center",
		gap: 24,
		paddingVertical: 16,
		paddingHorizontal: 24,
		borderRadius: 8,
		marginHorizontal: 24,
		marginTop: 16,
		marginBottom: 16,
		elevation: 2,
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 1 },
		shadowOpacity: 0.05,
		shadowRadius: 2,
	},
	filterText: {
		fontSize: 16,
		fontWeight: "600",
	},
});
