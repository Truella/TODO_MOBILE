// app/index.tsx
import React, { useState } from "react";
import {
	View,
	Text,
	TextInput,
	TouchableOpacity,
	StyleSheet,
	ActivityIndicator,
	Modal,
	KeyboardAvoidingView,
	Platform,
} from "react-native";
import DraggableFlatList, {
	ScaleDecorator,
	RenderItemParams,
} from "react-native-draggable-flatlist";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useTheme } from "@/context/ThemeContext";
import { darkTheme, lightTheme } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import HeaderSection from "@/components/ui/HeaderSection";
import FilterTasks from "@/components/ui/TaskFilterContainer";
import type { Doc } from "@/convex/_generated/dataModel";

export default function HomeScreen() {
	const { isDark, toggleTheme } = useTheme();
	const theme = isDark ? darkTheme : lightTheme;
	const [activeFilter, setActiveFilter] = useState<
		"all" | "active" | "completed"
	>("all");

	const getAllTasks = useQuery(api.tasks.getTasks, { filter: activeFilter });
	const isLoading = getAllTasks === undefined;
	const tasks = getAllTasks ?? [];

	const addTask = useMutation(api.tasks.create);
	const toggleTaskState = useMutation(api.tasks.toggleTask);
	const deleteTask = useMutation(api.tasks.deleteTask);
	const clearCompleted = useMutation(api.tasks.clearCompleted);
	const reorderTasks = useMutation(api.tasks.reorder);
	const updateTask = useMutation(api.tasks.update);

	const [title, setTitle] = useState("");
	const [isEditModalVisible, setIsEditModalVisible] = useState(false);
	const [editingTask, setEditingTask] = useState<Doc<"tasks"> | null>(null);
	const [editTitle, setEditTitle] = useState("");

	const handleAdd = async () => {
		if (!title.trim()) return;
		await addTask({ title: title.trim(), completed: false });
		setTitle("");
	};

	const handleLongPress = (task: Doc<"tasks">) => {
		setEditingTask(task);
		setEditTitle(task.title);
		setIsEditModalVisible(true);
	};

	const handleUpdateTask = async () => {
		if (!editingTask || !editTitle.trim()) return;

		await updateTask({
			id: editingTask._id,
			title: editTitle.trim(),
			completed: editingTask.completed,
		});

		setIsEditModalVisible(false);
		setEditingTask(null);
		setEditTitle("");
	};

	const handleCancelEdit = () => {
		setIsEditModalVisible(false);
		setEditingTask(null);
		setEditTitle("");
	};

	const handleReorder = async ({ data }: { data: Doc<"tasks">[] }) => {
		// Create updates array with new order values
		const updates = data.map((task, index) => ({
			id: task._id,
			order: index,
		}));

		await reorderTasks({ updates });
	};

	const activeTasksCount = tasks.filter((task) => !task.completed).length;

	const [lastTap, setLastTap] = useState<number | null>(null);

	const handleDoubleTap = (task: Doc<"tasks">) => {
		const now = Date.now();
		const DOUBLE_TAP_DELAY = 300;

		if (lastTap && now - lastTap < DOUBLE_TAP_DELAY) {
			handleLongPress(task);
			setLastTap(null);
		} else {
			setLastTap(now);
		}
	};

	const renderTask = ({
		item,
		drag,
		isActive,
	}: RenderItemParams<Doc<"tasks">>) => {
		return (
			<ScaleDecorator>
				<TouchableOpacity
					onLongPress={drag}
					disabled={isActive}
					delayLongPress={200}
					onPress={() => handleDoubleTap(item)}
					style={[
						styles.todoCard,
						{
							borderBottomColor: theme.border,
							backgroundColor: isActive ? theme.border : theme.card,
						},
					]}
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
								textDecorationLine: item.completed ? "line-through" : "none",
								opacity: item.completed ? 0.6 : 1,
							},
						]}
					>
						{item.title}
					</Text>

					<TouchableOpacity onPress={() => deleteTask({ id: item._id })}>
						<Ionicons name="close-outline" size={22} color={theme.textLight} />
					</TouchableOpacity>
				</TouchableOpacity>
			</ScaleDecorator>
		);
	};

	return (
		<GestureHandlerRootView style={{ flex: 1 }}>
			<View style={[styles.container, { backgroundColor: theme.background }]}>
				<HeaderSection
					title={title}
					setTitle={setTitle}
					handleAdd={handleAdd}
					isDark={isDark}
					toggleTheme={toggleTheme}
					theme={theme}
				/>

				{/* TASKS LIST CONTAINER */}
				<View style={[styles.tasksContainer, { backgroundColor: theme.card }]}>
					{isLoading ? (
						<View style={styles.loadingContainer}>
							<ActivityIndicator size="large" color={theme.accent} />
						</View>
					) : (
						<>
							<DraggableFlatList
								data={tasks}
								onDragEnd={handleReorder}
								keyExtractor={(item) => item._id}
								renderItem={renderTask}
								containerStyle={styles.tasksList}
							/>

							{/* Footer */}
							<View
								style={[
									styles.taskFooter,
									{ borderTopWidth: 1, borderTopColor: theme.border },
								]}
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
						</>
					)}
				</View>

				{/* FILTER BUTTONS */}
				<FilterTasks
					activeFilter={activeFilter}
					setActiveFilter={setActiveFilter}
					theme={theme}
				/>

				{/* INSTRUCTIONS TEXT */}
				<View style={styles.instructionsContainer}>
					<Text style={[styles.dragText, { color: theme.textLight }]}>
						Drag and drop to reorder list
					</Text>
					<Text
						style={[styles.dragText, { color: theme.textLight, marginTop: 4 }]}
					>
						Double tap on a task to edit
					</Text>
				</View>

				{/* EDIT MODAL */}
				<Modal
					visible={isEditModalVisible}
					transparent
					animationType="fade"
					onRequestClose={handleCancelEdit}
				>
					<KeyboardAvoidingView
						behavior={Platform.OS === "ios" ? "padding" : "height"}
						style={styles.modalOverlay}
					>
						<TouchableOpacity
							style={styles.modalOverlay}
							activeOpacity={1}
							onPress={handleCancelEdit}
						>
							<TouchableOpacity
								activeOpacity={1}
								onPress={(e) => e.stopPropagation()}
								style={[styles.modalContent, { backgroundColor: theme.card }]}
							>
								<Text style={[styles.modalTitle, { color: theme.text }]}>
									Edit Task
								</Text>

								<TextInput
									style={[
										styles.modalInput,
										{
											color: theme.text,
											borderColor: theme.border,
											backgroundColor: theme.background,
										},
									]}
									value={editTitle}
									onChangeText={setEditTitle}
									placeholder="Task title"
									placeholderTextColor={theme.textLight}
									autoFocus
								/>

								<View style={styles.modalButtons}>
									<TouchableOpacity
										style={[
											styles.modalButton,
											{ backgroundColor: theme.border },
										]}
										onPress={handleCancelEdit}
									>
										<Text
											style={[styles.modalButtonText, { color: theme.text }]}
										>
											Cancel
										</Text>
									</TouchableOpacity>

									<TouchableOpacity
										style={[styles.modalButton, styles.modalButtonPrimary]}
										onPress={handleUpdateTask}
									>
										<Text style={styles.modalButtonTextPrimary}>Update</Text>
									</TouchableOpacity>
								</View>
							</TouchableOpacity>
						</TouchableOpacity>
					</KeyboardAvoidingView>
				</Modal>
			</View>
		</GestureHandlerRootView>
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
		minHeight: 200,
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
	instructionsContainer: {
		marginTop: 40,
		marginBottom: 20,
	},
	dragText: {
		textAlign: "center",
		fontSize: 14,
	},
	modalOverlay: {
		flex: 1,
		backgroundColor: "rgba(0, 0, 0, 0.5)",
		justifyContent: "center",
	},
	modalContent: {
		width: "85%",
		borderRadius: 12,
		padding: 24,
		elevation: 5,
		margin: "auto",
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 2 },
		shadowOpacity: 0.25,
		shadowRadius: 4,
	},
	modalTitle: {
		fontSize: 20,
		fontWeight: "600",
		marginBottom: 16,
	},
	modalInput: {
		borderWidth: 1,
		borderRadius: 8,
		paddingHorizontal: 16,
		paddingVertical: 12,
		fontSize: 16,
		marginBottom: 20,
	},
	modalButtons: {
		flexDirection: "row",
		gap: 12,
	},
	modalButton: {
		flex: 1,
		paddingVertical: 12,
		borderRadius: 8,
		alignItems: "center",
	},
	modalButtonPrimary: {
		backgroundColor: "#8A2BE2",
	},
	modalButtonText: {
		fontSize: 16,
		fontWeight: "600",
	},
	modalButtonTextPrimary: {
		fontSize: 16,
		fontWeight: "600",
		color: "#fff",
	},
});
