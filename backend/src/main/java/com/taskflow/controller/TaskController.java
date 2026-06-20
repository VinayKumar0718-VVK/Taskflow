package com.taskflow.controller;

import com.taskflow.dto.TaskRequest;
import com.taskflow.dto.TaskResponse;
import com.taskflow.dto.TaskSummaryResponse;
import com.taskflow.entity.TaskStatus;
import com.taskflow.security.UserPrincipal;
import com.taskflow.service.TaskService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    @Autowired
    private TaskService taskService;

    // ✅ Admin sees ALL tasks by default, or only their own if assignedToMe=1
    // ✅ User always sees only tasks assigned to them
    @GetMapping
    public ResponseEntity<List<TaskResponse>> getAllTasks(
            @RequestParam(required = false) Long assignedToMe,
            @AuthenticationPrincipal UserPrincipal currentUser) {

        boolean wantsOnlyMine = assignedToMe != null && assignedToMe == 1;

        if (currentUser.getRole().equals("ADMIN") && !wantsOnlyMine) {
            return ResponseEntity.ok(taskService.getAllTasks());
        }

        return ResponseEntity.ok(
            taskService.getTasksAssignedToUser(currentUser.getId())
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<TaskResponse> getTaskById(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        return ResponseEntity.ok(
            taskService.getTaskById(id, currentUser)
        );
    }

    // ✅ Both Admin and User can create tasks
    @PostMapping
    public ResponseEntity<TaskResponse> createTask(
            @Valid @RequestBody TaskRequest request,
            Authentication authentication,
            @AuthenticationPrincipal UserPrincipal currentUser) {

        // User can only assign task to themselves
        if (currentUser.getRole().equals("USER")) {
            request.setAssignedToId(currentUser.getId());
        }

        TaskResponse created = taskService.createTask(
            request, authentication.getName()
        );
        return ResponseEntity.ok(created);
    }

    // ✅ Admin can edit any task
    // ✅ User can only edit tasks assigned to them
    @PutMapping("/{id}")
    public ResponseEntity<TaskResponse> updateTask(
            @PathVariable Long id,
            @Valid @RequestBody TaskRequest request,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        return ResponseEntity.ok(
            taskService.updateTask(id, request, currentUser)
        );
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<TaskResponse> updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        TaskStatus status = TaskStatus.valueOf(body.get("status"));
        return ResponseEntity.ok(
            taskService.updateTaskStatus(id, status, currentUser)
        );
    }

    // ✅ Only Admin can delete tasks
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> deleteTask(
            @PathVariable Long id) {
        taskService.deleteTask(id);
        return ResponseEntity.ok(
            Map.of("message", "Task deleted successfully")
        );
    }

    // ✅ Admin sees all stats by default, or just their own if myTasksOnly=1
    // ✅ User always sees only their own stats
    @GetMapping("/summary")
    public ResponseEntity<TaskSummaryResponse> getSummary(
            @RequestParam(required = false) Long myTasksOnly,
            @AuthenticationPrincipal UserPrincipal currentUser) {

        boolean wantsOnlyMine = myTasksOnly != null && myTasksOnly == 1;

        if (currentUser.getRole().equals("ADMIN") && !wantsOnlyMine) {
            return ResponseEntity.ok(taskService.getSummary(null));
        }

        return ResponseEntity.ok(taskService.getSummary(currentUser.getId()));
    }
}