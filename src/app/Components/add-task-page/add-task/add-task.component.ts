import { CommonModule, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { TaskService } from '../../../Services/task.service';
import { ActivityService } from '../../../Services/activity.service';
import { UserService } from '../../../Services/user.service';
import { UserDto } from '../../../Modal/User';
import { Task } from '../../../Modal/Task';

@Component({
  selector: 'app-add-task',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './add-task.component.html',
  styleUrl: './add-task.component.css',
  providers: [DatePipe]
})
export class AddTaskComponent {
  readonly clientOptions = ['Claysys', 'BitCure'];
  readonly projectOptions = ['Full Stack', 'DevOps'];
  readonly supportOptions = ['Senior', 'Junior'];
  readonly priorityOptions = ['High', 'Low'];

  task: Task = new Task();
  user: UserDto | null = null;
  editTask: Task = new Task();
  TaskService = inject(TaskService);
  ActivityService = inject(ActivityService);
  UserService = inject(UserService);
  u: UserDto | null = this.UserService.GetLoggedUserFromSession();
  assignedTo: string = this.u?.userName ?? '';
  taskEdit: number = this.TaskService.GetTaskEditStatusFromSession();

  constructor(private router: Router, private d: DatePipe) {}

  ngOnInit(): void {
    this.task.assignedTo = this.assignedTo;
    const editTaskId = this.TaskService.GetTaskEditStatusFromSession();
    const currentTaskId = this.ActivityService.GetCurrentTaskIdFromSession();
    const taskIdToLoad = editTaskId !== -1 ? editTaskId : currentTaskId;

    if (taskIdToLoad !== -1) {
      this.TaskService.GetEditTask(taskIdToLoad).subscribe({
        next: (res) => {
          this.editTask = res;
          this.populateTaskForm(res);
        },
        error: (error: HttpErrorResponse) => {
          alert(this.extractErrorMessage(error, 'Failed to load task details.'));
        }
      });
    }
  }

  private populateTaskForm(res: Task): void {
    this.task.taskId = res.taskId;
    this.task.userId = res.userId;
    this.task.clientName = this.matchOption(res.clientName, this.clientOptions);
    this.task.projectName = this.matchOption(res.projectName, this.projectOptions);
    this.task.title = res.title ?? '';
    this.task.eta = res.eta ?? 0;
    this.task.taskDate = this.formatDateForInput(res.taskDate);
    this.task.assignedTo = res.assignedTo || this.assignedTo;
    this.task.assignedBy = res.assignedBy ?? '';
    this.task.supportType = this.matchOption(res.supportType, this.supportOptions);
    this.task.priorityType = this.matchOption(res.priorityType, this.priorityOptions);
    this.task.descriptionField = res.descriptionField ?? '';
  }

  private matchOption(value: string | null | undefined, options: string[]): string {
    const trimmed = (value ?? '').trim();
    const match = options.find((opt) => opt.toLowerCase() === trimmed.toLowerCase());
    return match ?? trimmed;
  }

  private formatDateForInput(dateValue: string | null | undefined): string {
    if (!dateValue) {
      return '';
    }
    const raw = dateValue.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
      return raw;
    }
    if (raw.includes('T')) {
      return raw.split('T')[0];
    }
    if (/^\d{2}-\d{2}-\d{4}/.test(raw)) {
      const [datePart] = raw.split(' ');
      const [day, month, year] = datePart.split('-');
      return `${year}-${month}-${day}`;
    }
    const parsed = new Date(raw);
    return isNaN(parsed.getTime()) ? '' : this.d.transform(parsed, 'yyyy-MM-dd') || '';
  }

  private resetTaskForm(form: NgForm): void {
    this.task = new Task();
    this.task.assignedTo = this.assignedTo;
    form.resetForm({
      assignT: this.assignedTo,
      Cname: '',
      Pname: '',
      Stype: '',
      Prior: ''
    });
  }

  onCancel(form: NgForm): void {
    sessionStorage.setItem('editForTask', JSON.stringify(-1));
    sessionStorage.setItem('CurrentTaskId', JSON.stringify(-1));
    this.taskEdit = -1;
    this.resetTaskForm(form);
    this.router.navigate(['/home']);
  }

  onSaveTask(form: NgForm): void {
    if (form.invalid) {
      alert('Please fill out all required task fields correctly.');
      return;
    }

    this.task.assignedTo = this.task.assignedTo || this.assignedTo;
    const editTaskId = this.TaskService.GetTaskEditStatusFromSession();

    if (editTaskId === -1) {
      this.user = this.UserService.GetLoggedUserFromSession();
      this.task.userId = this.user?.userId ?? 0;

      this.TaskService.AddTask(this.task).subscribe({
        next: (res) => {
          alert('Task created successfully.');
          sessionStorage.setItem('CurrentTaskId', JSON.stringify(res.taskId));
          this.resetTaskForm(form);
        },
        error: (error: HttpErrorResponse) => {
          alert(this.extractErrorMessage(error, 'Task cannot be added.'));
        }
      });
    } else {
      this.TaskService.EditTask(this.task).subscribe({
        next: () => {
          sessionStorage.setItem('editForTask', JSON.stringify(-1));
          this.taskEdit = -1;
          alert('Task updated successfully.');
          this.resetTaskForm(form);
        },
        error: (error: HttpErrorResponse) => {
          alert(this.extractErrorMessage(error, 'Task cannot be updated.'));
        }
      });
    }
  }

  private extractErrorMessage(error: HttpErrorResponse, fallback: string): string {
    if (error.status === 500) {
      return 'Internal server error.';
    }
    if (typeof error.error === 'string' && error.error.trim()) {
      return error.error;
    }
    if (error.error?.detail) {
      return error.error.detail;
    }
    if (error.error?.title) {
      return error.error.title;
    }
    return fallback;
  }
}
