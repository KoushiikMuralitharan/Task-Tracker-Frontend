import { Component, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { forkJoin, map, of } from 'rxjs';
import { Task } from '../../Modal/Task';
import { UserDto } from '../../Modal/User';
import { Activity } from '../../Modal/Activity';
import { TaskService } from '../../Services/task.service';
import { UserService } from '../../Services/user.service';
import { ActivityService } from '../../Services/activity.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {
  selectedDate: string = this.getTodayDateString();
  taskCount: number = 0;
  username: string = '';
  tasks: Task[] = [];
  activityArray: { task: Task; activities: Activity }[] = [];
  currentUserId: number = 0;

  TaskService = inject(TaskService);
  UserService = inject(UserService);
  ActivityService = inject(ActivityService);
  users: UserDto | null = this.UserService.GetLoggedUserFromSession();

  constructor(private router: Router) {}

  ngOnInit(): void {
    const user = this.UserService.GetLoggedUserFromSession();
    this.username = user?.userName ?? '';
    this.currentUserId = user?.userId ?? 0;
    this.TasksCount();
    this.loadTasksForDate(this.selectedDate);
  }

  private getTodayDateString(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  GetTasks(event: Event): void {
    const date = (event.target as HTMLInputElement).value;
    this.selectedDate = date;
    this.loadTasksForDate(date);
  }

  refreshTasks(): void {
    this.TasksCount();
    this.loadTasksForDate(this.selectedDate);
  }

  loadTasksForDate(date: string): void {
    this.TasksCount();
    this.tasks = [];
    this.activityArray = [];

    this.TaskService.GetTask(date || undefined).subscribe({
      next: (res) => {
        this.tasks = res ?? [];
        if (this.tasks.length === 0) {
          return;
        }

        const activityRequests = this.tasks.map((task) =>
          this.ActivityService.GetActivity(task.taskId).pipe(
            map((activities) =>
              (activities ?? []).map((activity) => ({
                task,
                activities: activity,
              }))
            )
          )
        );

        (activityRequests.length > 0 ? forkJoin(activityRequests) : of([])).subscribe({
          next: (grouped) => {
            this.activityArray = grouped.flat();
          },
          error: (error: HttpErrorResponse) => {
            if (error.status === 500) {
              alert('Internal server error while loading activities.');
            }
          }
        });
      },
      error: (error: HttpErrorResponse) => {
        if (error.status === 400) {
          alert('Cannot get tasks.');
        } else if (error.status === 500) {
          alert('Internal server error.');
        } else {
          alert('Unexpected error occurred.');
        }
      },
    });
  }

  DeleteTask(taskId: number): void {
    if (confirm('Are you sure you want to delete this task?')) {
      this.TaskService.DeleteTask(taskId).subscribe({
        next: () => {
          alert('Task deleted successfully.');
          this.tasks = this.tasks.filter((task) => task.taskId !== taskId);
          this.activityArray = this.activityArray.filter(
            (item) => item.task.taskId !== taskId
          );
          this.TasksCount();
        },
        error: (error: HttpErrorResponse) => {
          if (error.status === 404) {
            alert('Task cannot be deleted.');
          } else if (error.status === 500) {
            alert('Internal server error.');
          } else {
            alert('Unexpected error occurred.');
          }
        },
      });
    }
  }

  goToAddTask(): void {
    sessionStorage.setItem('editForTask', JSON.stringify(-1));
    sessionStorage.setItem('CurrentTaskId', JSON.stringify(-1));
    this.router.navigate(['/taskpage']);
  }

  AddActivity(taskId: number): void {
    sessionStorage.setItem('CurrentTaskId', JSON.stringify(taskId));
    sessionStorage.setItem('editForTask', JSON.stringify(-1));
    this.router.navigate(['/taskpage']);
  }

  EditTask(task: Task): void {
    sessionStorage.setItem('editForTask', JSON.stringify(task.taskId));
    sessionStorage.setItem('CurrentTaskId', JSON.stringify(task.taskId));
    this.router.navigate(['/taskpage']);
  }

  TasksCount(): void {
    this.TaskService.TotalTaskCount().subscribe({
      next: (res) => {
        this.taskCount = res.totalTasks;
      },
      error: (error: HttpErrorResponse) => {
        if (error.status === 404) {
          alert('Task cannot be counted.');
        } else if (error.status === 500) {
          alert('Internal server error.');
        } else {
          alert('Unexpected error occurred.');
        }
      },
    });
  }
}
