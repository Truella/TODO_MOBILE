// convex/tasks.ts
import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// Update the getTasks query
export const getTasks = query({
	args: {
		filter: v.union(
			v.literal("all"),
			v.literal("active"),
			v.literal("completed")
		),
	},
	handler: async (ctx, args) => {
		let tasks = await ctx.db.query("tasks").collect();

		// Sort by order field
		tasks.sort((a, b) => a.order - b.order);

		// Apply filter
		if (args.filter === "active") {
			return tasks.filter((task) => !task.completed);
		}

		if (args.filter === "completed") {
			return tasks.filter((task) => task.completed);
		}

		return tasks;
	},
});

// Update create mutation to include order
export const create = mutation({
	args: {
		title: v.string(),
		completed: v.boolean(),
	},
	handler: async (ctx, args) => {
		// Get the highest order value
		const allTasks = await ctx.db.query("tasks").collect();
		const maxOrder =
			allTasks.length > 0 ? Math.max(...allTasks.map((t) => t.order)) : -1;

		await ctx.db.insert("tasks", {
			title: args.title,
			completed: args.completed,
			order: maxOrder + 1, // Add new task at the end
		});
	},
});

// Add reorder mutation
export const reorder = mutation({
	args: {
		updates: v.array(
			v.object({
				id: v.id("tasks"),
				order: v.number(),
			})
		),
	},
	handler: async (ctx, args) => {
		for (const update of args.updates) {
			await ctx.db.patch(update.id, { order: update.order });
		}
	},
});

//Mutation: Toggle
export const toggleTask = mutation({
	args: { id: v.id("tasks") },
	handler: async (ctx, { id }) => {
		const task = await ctx.db.get(id);
		if (!task) {
			throw new Error("Task not found");
		}

		await ctx.db.patch(id, { completed: !task.completed });
	},
});
// Mutation: Update a task
export const update = mutation({
	args: {
		id: v.id("tasks"),
		completed: v.boolean(),
		title: v.string(),
	},
	handler: async (ctx, args) => {
		const { id, ...updates } = args;

		const fieldsToUpdate = Object.fromEntries(
			Object.entries(updates).filter(([_, value]) => value !== undefined)
		);

		if (Object.keys(fieldsToUpdate).length === 0) {
			throw new Error("No fields to update");
		}

		await ctx.db.patch(id, fieldsToUpdate);
		return await ctx.db.get(id);
	},
});

// Mutation: Delete a task
export const deleteTask = mutation({
	args: {
		id: v.id("tasks"),
	},
	handler: async (ctx, args) => {
		await ctx.db.delete(args.id);
	},
});

// Mutation: Clear all completed tasks
export const clearCompleted = mutation({
	args: {},
	handler: async (ctx) => {
		const completedTasks = await ctx.db
			.query("tasks")
			.filter((q) => q.eq(q.field("completed"), true))
			.collect();

		await Promise.all(completedTasks.map((task) => ctx.db.delete(task._id)));

		return completedTasks.length;
	},
});
