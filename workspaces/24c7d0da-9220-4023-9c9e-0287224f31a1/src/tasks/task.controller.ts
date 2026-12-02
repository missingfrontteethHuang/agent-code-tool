import { Controller, Get, Query } from '@nestjs/common'
import { TaskService } from './task.service'
import type { TaskPriority, TaskStatus } from './task.types'

@Controller('tasks')
export class TaskController {
	constructor(private readonly taskService: TaskService) {}

	@Get()
	list(
		@Query('status') status?: TaskStatus,
		@Query('priority') priority?: TaskPriority
	) {
		return this.taskService.list({ status, priority })
	}
}
