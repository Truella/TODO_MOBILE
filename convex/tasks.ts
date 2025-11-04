import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Query: Get tasks based on filter args
export const getTasks = query({
	args: {
		filter: v.union(
			v.literal("all"),
			v.literal("active"),
			v.literal("completed")
		),
	},
	handler: async (ctx, args) => {
		const tasks = ctx.db.query("tasks");

		if (args.filter === "active") {
			return await tasks
				.filter((q) => q.eq(q.field("completed"), false))
				.collect();
		}

		if (args.filter === "completed") {
			return await tasks
				.filter((q) => q.eq(q.field("completed"), true))
				.collect();
		}
		return await tasks.collect();
	},
});

// Mutation: Create a new task
export const create = mutation({
	args: {
		title: v.string(),
		completed: v.boolean(),
	},
	handler: async (ctx, args) => {
		return await ctx.db.insert("tasks", {
			title: args.title,
			completed: args.completed ?? false,
		});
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
