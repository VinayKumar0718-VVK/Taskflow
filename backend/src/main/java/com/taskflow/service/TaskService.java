package com.taskflow.service;

import com.taskflow.dto.TaskRequest;
import com.taskflow.dto.TaskResponse;
import com.taskflow.dto.TaskSummaryResponse;
import com.taskflow.entity.Task;
import com.taskflow.entity.TaskStatus;
import com.taskflow.entity.User;
import com.taskflow.exception.BadRequestException;
import com.taskflow.exception.ResourceNotFoundException;
import com.taskflow.repository.TaskRepository;
import com.taskflow.repository.UserRepository;
import com.taskflow.security.UserPrincipal;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class TaskService {

    @Autowired
    private TaskRepository taskRepository;

    @Autowired
    private UserRepository userRepository;

    public List<TaskResponse> getAllTasks() {
        return taskRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public List<TaskResponse> getTasksAssignedToUser(Long userId) {
        return taskRepository.findByAssignedTo_Id(userId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    // ✅ Updated to accept currentUser and check ownership
    public TaskResponse getTaskById(Long id, UserPrincipal currentUser) {
        Task task = findTaskOrThrow(id);

        if (currentUser.getRole().equals("USER") &&
            (task.getAssignedTo() == null ||
             !task.getAssignedTo().getId().equals(currentUser.getId()))) {
            throw new BadRequestException(
                "You don't have permission to view this task"
            );
        }

        return toResponse(task);
    }

    public TaskResponse createTask(TaskRequest request, String createdByEmail) {
        User createdBy = userRepository.findByEmail(createdByEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Creating user not found"));

        User assignedTo = null;
        if (request.getAssignedToId() != null) {
            assignedTo = userRepository.findById(request.getAssignedToId())
                    .orElseThrow(() -> new ResourceNotFoundException("Assigned user not found with id: " + request.getAssignedToId()));
        }

        Task task = Task.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .status(request.getStatus())
                .priority(request.getPriority())
                .dueDate(request.getDueDate())
                .assignedTo(assignedTo)
                .createdBy(createdBy)
                .build();

        Task saved = taskRepository.save(task);
        return toResponse(saved);
    }

    // ✅ Updated to accept currentUser and check ownership
    public TaskResponse updateTask(Long id, TaskRequest request, UserPrincipal currentUser) {
        Task task = findTaskOrThrow(id);

        boolean isOwner = task.getAssignedTo() != null &&
                task.getAssignedTo().getId().equals(currentUser.getId());

        if (currentUser.getRole().equals("USER") && !isOwner) {
            throw new BadRequestException("You can only edit tasks assigned to you");
        }

        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());
        if (request.getStatus() != null) {
            task.setStatus(request.getStatus());
        }
        if (request.getPriority() != null) {
            task.setPriority(request.getPriority());
        }
        task.setDueDate(request.getDueDate());

        // Only ADMIN can reassign a task to someone else
        if (request.getAssignedToId() != null && currentUser.getRole().equals("ADMIN")) {
            User assignedTo = userRepository.findById(request.getAssignedToId())
                    .orElseThrow(() -> new ResourceNotFoundException("Assigned user not found with id: " + request.getAssignedToId()));
            task.setAssignedTo(assignedTo);
        }

        Task updated = taskRepository.save(task);
        return toResponse(updated);
    }

    // ✅ Updated to accept currentUser and check ownership
    public TaskResponse updateTaskStatus(Long id, TaskStatus status, UserPrincipal currentUser) {
        Task task = findTaskOrThrow(id);

        boolean isOwner = task.getAssignedTo() != null &&
                task.getAssignedTo().getId().equals(currentUser.getId());

        if (currentUser.getRole().equals("USER") && !isOwner) {
            throw new BadRequestException("You can only update status of tasks assigned to you");
        }

        task.setStatus(status);
        Task updated = taskRepository.save(task);
        return toResponse(updated);
    }

    public void deleteTask(Long id) {
        Task task = findTaskOrThrow(id);
        taskRepository.delete(task);
    }

    public TaskSummaryResponse getSummary(Long userId) {
        List<Task> tasks = userId != null
                ? taskRepository.findByAssignedTo_Id(userId)
                : taskRepository.findAll();

        long total = tasks.size();
        long todo = tasks.stream().filter(t -> t.getStatus() == TaskStatus.TODO).count();
        long inProgress = tasks.stream().filter(t -> t.getStatus() == TaskStatus.IN_PROGRESS).count();
        long done = tasks.stream().filter(t -> t.getStatus() == TaskStatus.DONE).count();

        return TaskSummaryResponse.builder()
                .totalTasks(total)
                .todoCount(todo)
                .inProgressCount(inProgress)
                .doneCount(done)
                .build();
    }

    private Task findTaskOrThrow(Long id) {
        return taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + id));
    }

    private TaskResponse toResponse(Task task) {
        return TaskResponse.builder()
                .id(task.getId())
                .title(task.getTitle())
                .description(task.getDescription())
                .status(task.getStatus())
                .priority(task.getPriority())
                .dueDate(task.getDueDate())
                .assignedToId(task.getAssignedTo() != null ? task.getAssignedTo().getId() : null)
                .assignedToName(task.getAssignedTo() != null ? task.getAssignedTo().getFullName() : null)
                .createdById(task.getCreatedBy() != null ? task.getCreatedBy().getId() : null)
                .createdByName(task.getCreatedBy() != null ? task.getCreatedBy().getFullName() : null)
                .createdAt(task.getCreatedAt())
                .updatedAt(task.getUpdatedAt())
                .build();
    }
}