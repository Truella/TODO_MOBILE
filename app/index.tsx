// app/index.tsx
import React, { useState } from "react";
import {
	View,
	Text,
	TextInput,
	TouchableOpacity,
	FlatList,
	StyleSheet,
	ActivityIndicator,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useTheme } from "@/context/ThemeContext";
import { darkTheme, lightTheme } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import HeaderSection from "@/components/ui/HeaderSection";
import FilterTasks from "@/components/ui/TaskFilterContainer";

export default function HomeScreen() {
	const { isDark, toggleTheme } = useTheme();
	const theme = isDark ? darkTheme : lightTheme;
	const [activeFilter, setActiveFilter] = useState<"all" | "active" | "completed" > ("all");

	const getAllTasks = useQuery(api.tasks.getTasks, { filter: activeFilter });
	const isLoading = getAllTasks === undefined;
	const tasks = getAllTasks ?? [];

	const addTask = useMutation(api.tasks.create);
	const toggleTaskState = useMutation(api.tasks.toggleTask);
	const deleteTask = useMutation(api.tasks.deleteTask);
	const clearCompleted = useMutation(api.tasks.clearCompleted);
	const [title, setTitle] = useState("");

	const handleAdd = async () => {
		if (!title.trim()) return;
		await addTask({ title: title.trim(), completed: false });
		setTitle("");
	};

	const activeTasksCount = tasks.filter((task) => !task.completed).length;

	return (
		<View style={[styles.container, { backgroundColor: theme.background }]}>
			<HeaderSection
				title={title}
				setTitle={setTitle}
				handleAdd={handleAdd}
				isDark={isDark}
				toggleTheme={toggleTheme}
				theme={theme}
			/>

			{/* TASKS LIST CONTAINER - overlaps header */}
			<View style={[styles.tasksContainer, { backgroundColor: theme.card }]}>
				{isLoading ? (
					<View style={styles.loadingContainer}>
						<ActivityIndicator size="large" color={theme.accent} />
					</View>
				) : (
					<FlatList
						data={tasks}
						keyExtractor={(t) => t._id}
						style={styles.tasksList}
						renderItem={({ item }) => (
							<View
								style={[styles.todoCard, { borderBottomColor: theme.border }]}
							>
								<TouchableOpacity
									style={[
										styles.checkCircle,
										item.completed && styles.checked,
										{
											borderColor: item.completed ? theme.accent : theme.border,
										},
									]}
									onPress={() =>
										toggleTaskState({
											id: item._id,
										})
									}
								>
									{item.completed && (
										<Ionicons name="checkmark" size={16} color="#fff" />
									)}
								</TouchableOpacity>

								<Text
									style={[
										styles.todoText,
										{
											color: theme.text,
											textDecorationLine: item.completed
												? "line-through"
												: "none",
											opacity: item.completed ? 0.6 : 1,
										},
									]}
								>
									{item.title}
								</Text>

								<TouchableOpacity onPress={() => deleteTask({ id: item._id })}>
									<Ionicons
										name="close-outline"
										size={22}
										color={theme.textLight}
									/>
								</TouchableOpacity>
							</View>
						)}
						ListFooterComponent={
							<View
								style={[styles.taskFooter, { borderBottomColor: theme.border }]}
							>
								<Text style={[styles.footerText, { color: theme.textLight }]}>
									{activeTasksCount} {activeTasksCount === 1 ? "item" : "items"}{" "}
									left
								</Text>
								<TouchableOpacity onPress={() => clearCompleted()}>
									<Text style={[styles.footerText, { color: theme.textLight }]}>
										Clear Completed
									</Text>
								</TouchableOpacity>
							</View>
						}
					/>
				)}
			</View>

			{/* FILTER BUTTONS */}
			<FilterTasks
				activeFilter={activeFilter}
				setActiveFilter={setActiveFilter}
				theme={theme}
			/>

			{/* DRAG TO REORDER TEXT */}
			<Text style={[styles.dragText, { color: theme.textLight }]}>
				Drag and drop to reorder list
			</Text>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
	},
	tasksContainer: {
		marginHorizontal: 24,
		marginTop: -25,
		borderRadius: 8,
		elevation: 4,
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 2 },
		shadowOpacity: 0.1,
		shadowRadius: 4,
		overflow: "hidden",
		minHeight: 200, // Ensures container has height during loading
	},
	loadingContainer: {
		paddingVertical: 60,
		alignItems: "center",
		justifyContent: "center",
	},
	tasksList: {
		maxHeight: 400,
	},
	todoCard: {
		flexDirection: "row",
		alignItems: "center",
		paddingVertical: 16,
		paddingHorizontal: 20,
		gap: 16,
		borderBottomWidth: 1,
	},
	checkCircle: {
		width: 24,
		height: 24,
		borderWidth: 1.5,
		borderRadius: 50,
		alignItems: "center",
		justifyContent: "center",
	},
	checked: {
		backgroundColor: "#8A2BE2",
	},
	todoText: {
		flex: 1,
		fontSize: 16,
	},
	taskFooter: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		paddingVertical: 16,
		paddingHorizontal: 20,
	},
	footerText: {
		fontSize: 14,
	},
	dragText: {
		textAlign: "center",
		fontSize: 14,
		marginTop: 40,
		marginBottom: 20,
	},
});
